-- ============================================
-- ONE-CLICK FRESH START
-- ============================================
-- This is the NUCLEAR OPTION - deletes everything and sets up fresh
-- Copy and paste this ENTIRE file into Supabase SQL Editor and run once
-- ============================================
-- ⚠️ WARNING: This will DELETE ALL USERS AND DATA
-- Only use in development or if you want a complete reset
-- ============================================

-- STEP 1: Delete all data from all tables
DO $$
BEGIN
    -- Disable triggers temporarily to avoid cascade issues
    SET session_replication_role = replica;
    
    -- Delete from all tables
    DELETE FROM public.order_items;
    DELETE FROM public.orders;
    DELETE FROM public.cart_items;
    DELETE FROM public.reviews;
    DELETE FROM public.wishlists;
    DELETE FROM public.digital_products;
    DELETE FROM public.products;
    DELETE FROM public.seller_profiles;
    DELETE FROM public.user_addresses;
    DELETE FROM public.categories;
    DELETE FROM public.users;
    
    -- Re-enable triggers
    SET session_replication_role = DEFAULT;
    
    RAISE NOTICE 'All public tables cleared';
END $$;

-- STEP 2: Delete all auth users
DELETE FROM auth.users;

-- STEP 3: Drop problematic auth_id column
ALTER TABLE public.users DROP COLUMN IF EXISTS auth_id;

-- STEP 4: Drop ALL existing policies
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
    RAISE NOTICE 'All RLS policies dropped';
END $$;

-- STEP 5: Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seller_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_addresses ENABLE ROW LEVEL SECURITY;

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

-- STEP 9: Create RLS policies for PRODUCTS
CREATE POLICY "products_select_all" ON public.products 
    FOR SELECT TO authenticated, anon 
    USING (true);

CREATE POLICY "products_insert_seller" ON public.products 
    FOR INSERT TO authenticated 
    WITH CHECK (seller_id = auth.uid());

CREATE POLICY "products_update_own" ON public.products 
    FOR UPDATE TO authenticated 
    USING (seller_id = auth.uid());

CREATE POLICY "products_delete_own" ON public.products 
    FOR DELETE TO authenticated 
    USING (seller_id = auth.uid());

-- STEP 10: Create RLS policies for CATEGORIES
CREATE POLICY "categories_select_all" ON public.categories 
    FOR SELECT TO authenticated, anon 
    USING (true);

CREATE POLICY "categories_insert_admin" ON public.categories 
    FOR INSERT TO authenticated 
    WITH CHECK (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));

-- STEP 11: Create RLS policies for ORDERS
CREATE POLICY "orders_select_own" ON public.orders 
    FOR SELECT TO authenticated 
    USING (user_id = auth.uid());

CREATE POLICY "orders_insert_own" ON public.orders 
    FOR INSERT TO authenticated 
    WITH CHECK (user_id = auth.uid());

CREATE POLICY "orders_update_own" ON public.orders 
    FOR UPDATE TO authenticated 
    USING (user_id = auth.uid());

-- STEP 12: Create RLS policies for ORDER_ITEMS
CREATE POLICY "order_items_select_all" ON public.order_items 
    FOR SELECT TO authenticated 
    USING (true);

CREATE POLICY "order_items_insert_all" ON public.order_items 
    FOR INSERT TO authenticated 
    WITH CHECK (true);

-- STEP 13: Create RLS policies for CART_ITEMS
CREATE POLICY "cart_items_select_own" ON public.cart_items 
    FOR SELECT TO authenticated 
    USING (user_id = auth.uid());

CREATE POLICY "cart_items_insert_own" ON public.cart_items 
    FOR INSERT TO authenticated 
    WITH CHECK (user_id = auth.uid());

CREATE POLICY "cart_items_update_own" ON public.cart_items 
    FOR UPDATE TO authenticated 
    USING (user_id = auth.uid());

CREATE POLICY "cart_items_delete_own" ON public.cart_items 
    FOR DELETE TO authenticated 
    USING (user_id = auth.uid());

-- STEP 14: Create RLS policies for SELLER_PROFILES
CREATE POLICY "seller_profiles_select_all" ON public.seller_profiles 
    FOR SELECT TO authenticated, anon 
    USING (true);

CREATE POLICY "seller_profiles_insert_own" ON public.seller_profiles 
    FOR INSERT TO authenticated 
    WITH CHECK (user_id = auth.uid());

CREATE POLICY "seller_profiles_update_own" ON public.seller_profiles 
    FOR UPDATE TO authenticated 
    USING (user_id = auth.uid());

-- STEP 15: Create RLS policies for USER_ADDRESSES
CREATE POLICY "user_addresses_select_own" ON public.user_addresses 
    FOR SELECT TO authenticated 
    USING (user_id = auth.uid());

CREATE POLICY "user_addresses_insert_own" ON public.user_addresses 
    FOR INSERT TO authenticated 
    WITH CHECK (user_id = auth.uid());

CREATE POLICY "user_addresses_update_own" ON public.user_addresses 
    FOR UPDATE TO authenticated 
    USING (user_id = auth.uid());

CREATE POLICY "user_addresses_delete_own" ON public.user_addresses 
    FOR DELETE TO authenticated 
    USING (user_id = auth.uid());

-- STEP 16: Grant permissions
GRANT USAGE ON SCHEMA public TO authenticated, anon;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;

-- STEP 17: Verification
SELECT 
    '✅ FRESH START COMPLETE!' as status,
    'All data deleted' as data_status,
    'All policies recreated' as policy_status,
    'auth_id column removed' as schema_status,
    'Trigger configured' as trigger_status;

-- Show active policies
SELECT 
    tablename,
    COUNT(*) as policy_count
FROM pg_policies
WHERE schemaname = 'public'
GROUP BY tablename
ORDER BY tablename;

-- Final message
SELECT 
    '🎉 Database is now clean and ready!' as message,
    'Try signing up with any email now - it should work!' as next_step;
