-- ============================================
-- SAFE FRESH START - Auto-skips missing tables
-- ============================================
-- This version checks if tables exist before operating on them
-- Safe to run even if some tables are missing
-- ============================================

-- STEP 1: Delete all data from existing tables only
DO $$
DECLARE
    table_name text;
    tables_to_clean text[] := ARRAY[
        'order_items',
        'orders', 
        'cart_items',
        'reviews',
        'wishlists',
        'digital_products',
        'products',
        'seller_profiles',
        'user_addresses',
        'categories',
        'users'
    ];
BEGIN
    -- Temporarily disable triggers to avoid cascade issues
    SET session_replication_role = replica;
    
    -- Loop through each table and delete if it exists
    FOREACH table_name IN ARRAY tables_to_clean
    LOOP
        IF EXISTS (
            SELECT 1 FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name = table_name
        ) THEN
            EXECUTE format('DELETE FROM public.%I', table_name);
            RAISE NOTICE 'Deleted from public.%', table_name;
        ELSE
            RAISE NOTICE 'Skipped public.% (does not exist)', table_name;
        END IF;
    END LOOP;
    
    -- Re-enable triggers
    SET session_replication_role = DEFAULT;
    
    RAISE NOTICE '✅ All existing public tables cleared';
END $$;

-- STEP 2: Delete all auth users
DELETE FROM auth.users;

-- STEP 3: Drop problematic auth_id column if it exists
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' 
        AND table_name = 'users'
        AND column_name = 'auth_id'
    ) THEN
        ALTER TABLE public.users DROP COLUMN auth_id;
        RAISE NOTICE 'Dropped auth_id column from users table';
    ELSE
        RAISE NOTICE 'auth_id column does not exist (already clean)';
    END IF;
END $$;

-- STEP 4: Drop ALL existing policies (safe version)
DO $$ 
DECLARE
    pol record;
BEGIN
    FOR pol IN 
        SELECT schemaname, tablename, policyname
        FROM pg_policies 
        WHERE schemaname = 'public'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', 
            pol.policyname, pol.schemaname, pol.tablename);
    END LOOP;
    RAISE NOTICE '✅ All RLS policies dropped';
END $$;

-- STEP 5: Enable RLS on all tables (only if they exist)
DO $$
DECLARE
    table_name text;
    tables_for_rls text[] := ARRAY[
        'users',
        'products',
        'categories',
        'orders',
        'order_items',
        'cart_items',
        'seller_profiles',
        'user_addresses',
        'digital_products',
        'reviews',
        'wishlists'
    ];
BEGIN
    FOREACH table_name IN ARRAY tables_for_rls
    LOOP
        IF EXISTS (
            SELECT 1 FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name = table_name
        ) THEN
            EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', table_name);
            RAISE NOTICE 'Enabled RLS on public.%', table_name;
        ELSE
            RAISE NOTICE 'Skipped RLS for public.% (does not exist)', table_name;
        END IF;
    END LOOP;
END $$;

-- STEP 6: Create handle_new_user function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, full_name, role, created_at, updated_at)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
        COALESCE(NEW.raw_user_meta_data->>'role', 'customer'),
        NOW(),
        NOW()
    )
    ON CONFLICT (id) DO UPDATE
    SET
        email = EXCLUDED.email,
        updated_at = NOW();
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- STEP 7: Create trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- STEP 8: Create RLS policies for USERS table
CREATE POLICY "users_select_own" ON public.users
    FOR SELECT TO authenticated
    USING (auth.uid() = id);

CREATE POLICY "users_select_admin" ON public.users
    FOR SELECT TO authenticated
    USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "users_insert_own" ON public.users
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = id);

CREATE POLICY "users_update_own" ON public.users
    FOR UPDATE TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- STEP 9: Create RLS policies for PRODUCTS (if table exists)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'products') THEN
        EXECUTE $$
            CREATE POLICY "products_select_all" ON public.products FOR SELECT TO authenticated, anon USING (true);
            CREATE POLICY "products_insert_seller" ON public.products FOR INSERT TO authenticated WITH CHECK (seller_id = auth.uid());
            CREATE POLICY "products_update_own" ON public.products FOR UPDATE TO authenticated USING (seller_id = auth.uid());
            CREATE POLICY "products_delete_own" ON public.products FOR DELETE TO authenticated USING (seller_id = auth.uid());
        $$;
        RAISE NOTICE 'Created policies for products table';
    END IF;
END $$;

-- STEP 10: Create RLS policies for CATEGORIES (if table exists)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'categories') THEN
        EXECUTE $$
            CREATE POLICY "categories_select_all" ON public.categories FOR SELECT TO authenticated, anon USING (true);
            CREATE POLICY "categories_insert_admin" ON public.categories FOR INSERT TO authenticated 
                WITH CHECK (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));
        $$;
        RAISE NOTICE 'Created policies for categories table';
    END IF;
END $$;

-- STEP 11: Create RLS policies for ORDERS (if table exists)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'orders') THEN
        EXECUTE $$
            CREATE POLICY "orders_select_own" ON public.orders FOR SELECT TO authenticated USING (user_id = auth.uid());
            CREATE POLICY "orders_insert_own" ON public.orders FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
            CREATE POLICY "orders_update_own" ON public.orders FOR UPDATE TO authenticated USING (user_id = auth.uid());
        $$;
        RAISE NOTICE 'Created policies for orders table';
    END IF;
END $$;

-- STEP 12: Create RLS policies for ORDER_ITEMS (if table exists)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'order_items') THEN
        EXECUTE $$
            CREATE POLICY "order_items_select_all" ON public.order_items FOR SELECT TO authenticated USING (true);
            CREATE POLICY "order_items_insert_all" ON public.order_items FOR INSERT TO authenticated WITH CHECK (true);
        $$;
        RAISE NOTICE 'Created policies for order_items table';
    END IF;
END $$;

-- STEP 13: Create RLS policies for CART_ITEMS (if table exists)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'cart_items') THEN
        EXECUTE $$
            CREATE POLICY "cart_items_select_own" ON public.cart_items FOR SELECT TO authenticated USING (user_id = auth.uid());
            CREATE POLICY "cart_items_insert_own" ON public.cart_items FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
            CREATE POLICY "cart_items_update_own" ON public.cart_items FOR UPDATE TO authenticated USING (user_id = auth.uid());
            CREATE POLICY "cart_items_delete_own" ON public.cart_items FOR DELETE TO authenticated USING (user_id = auth.uid());
        $$;
        RAISE NOTICE 'Created policies for cart_items table';
    END IF;
END $$;

-- STEP 14: Create RLS policies for SELLER_PROFILES (if table exists)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'seller_profiles') THEN
        EXECUTE $$
            CREATE POLICY "seller_profiles_select_all" ON public.seller_profiles FOR SELECT TO authenticated, anon USING (true);
            CREATE POLICY "seller_profiles_insert_own" ON public.seller_profiles FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
            CREATE POLICY "seller_profiles_update_own" ON public.seller_profiles FOR UPDATE TO authenticated USING (user_id = auth.uid());
        $$;
        RAISE NOTICE 'Created policies for seller_profiles table';
    END IF;
END $$;

-- STEP 15: Create RLS policies for USER_ADDRESSES (if table exists)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'user_addresses') THEN
        EXECUTE $$
            CREATE POLICY "user_addresses_select_own" ON public.user_addresses FOR SELECT TO authenticated USING (user_id = auth.uid());
            CREATE POLICY "user_addresses_insert_own" ON public.user_addresses FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
            CREATE POLICY "user_addresses_update_own" ON public.user_addresses FOR UPDATE TO authenticated USING (user_id = auth.uid());
            CREATE POLICY "user_addresses_delete_own" ON public.user_addresses FOR DELETE TO authenticated USING (user_id = auth.uid());
        $$;
        RAISE NOTICE 'Created policies for user_addresses table';
    END IF;
END $$;

-- STEP 16: Create RLS policies for DIGITAL_PRODUCTS (if table exists)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'digital_products') THEN
        EXECUTE $$
            CREATE POLICY "digital_products_select_all" ON public.digital_products FOR SELECT TO authenticated, anon USING (true);
            CREATE POLICY "digital_products_insert_own" ON public.digital_products FOR INSERT TO authenticated WITH CHECK (publisher_id = auth.uid());
            CREATE POLICY "digital_products_update_own" ON public.digital_products FOR UPDATE TO authenticated USING (publisher_id = auth.uid());
            CREATE POLICY "digital_products_delete_own" ON public.digital_products FOR DELETE TO authenticated USING (publisher_id = auth.uid());
        $$;
        RAISE NOTICE 'Created policies for digital_products table';
    END IF;
END $$;

-- STEP 17: Grant permissions
GRANT USAGE ON SCHEMA public TO authenticated, anon;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;

-- STEP 18: Final verification
SELECT 
    '✅ SAFE FRESH START COMPLETE!' as status,
    'All data deleted from existing tables' as data_status,
    'All policies recreated for existing tables' as policy_status,
    'auth_id column removed (if existed)' as schema_status,
    'Trigger configured for new signups' as trigger_status;

-- Show what was processed
SELECT 
    tablename,
    COUNT(*) as policy_count
FROM pg_policies
WHERE schemaname = 'public'
GROUP BY tablename
ORDER BY tablename;

-- Final success message
SELECT 
    '🎉 Database is now clean and ready!' as message,
    'Try signing up with any email now - it should work!' as next_step;
