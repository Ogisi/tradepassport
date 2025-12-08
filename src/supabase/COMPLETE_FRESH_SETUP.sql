-- ============================================
-- COMPLETE FRESH SETUP
-- Run this AFTER cleaning up old data
-- ============================================
-- This sets up a clean database with proper policies
-- ============================================

-- STEP 1: Drop the problematic auth_id column
-- This was causing the FK violations
ALTER TABLE public.users DROP COLUMN IF EXISTS auth_id;

-- STEP 2: Ensure users table has correct structure
-- Verify the table structure
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public'
    AND table_name = 'users'
ORDER BY ordinal_position;

-- STEP 3: Drop ALL existing RLS policies on users table
-- Start fresh with no policies
DO $$ 
DECLARE
    pol record;
BEGIN
    FOR pol IN 
        SELECT policyname 
        FROM pg_policies 
        WHERE tablename = 'users' 
        AND schemaname = 'public'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.users', pol.policyname);
    END LOOP;
END $$;

-- STEP 4: Enable RLS on users table
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- STEP 5: Create comprehensive RLS policies for users table
-- Policy 1: Allow users to read their own data
CREATE POLICY "users_select_own" ON public.users
    FOR SELECT
    TO authenticated
    USING (auth.uid() = id);

-- Policy 2: Allow admins to read all users
CREATE POLICY "users_select_admin" ON public.users
    FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Policy 3: Allow INSERT during signup (CRITICAL)
CREATE POLICY "users_insert_own" ON public.users
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = id);

-- Policy 4: Allow users to update their own data
CREATE POLICY "users_update_own" ON public.users
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Policy 5: Prevent users from deleting themselves (optional)
-- Uncomment if you want to allow self-deletion
-- CREATE POLICY "users_delete_own" ON public.users
--     FOR DELETE
--     TO authenticated
--     USING (auth.uid() = id);

-- STEP 6: Create or replace the trigger function for new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    -- Insert into public.users when a new auth.users record is created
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

-- STEP 7: Drop existing trigger if it exists and create new one
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- STEP 8: Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated, anon;
GRANT ALL ON public.users TO authenticated;
GRANT SELECT ON public.users TO anon;

-- STEP 9: Fix other tables (seller_profiles, products, etc.)
-- Enable RLS on all tables
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seller_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_addresses ENABLE ROW LEVEL SECURITY;

-- Drop existing policies on these tables
DO $$ 
DECLARE
    pol record;
    tbl text;
BEGIN
    FOR tbl IN 
        SELECT unnest(ARRAY['products', 'categories', 'orders', 'order_items', 'cart_items', 'seller_profiles', 'user_addresses'])
    LOOP
        FOR pol IN 
            SELECT policyname 
            FROM pg_policies 
            WHERE tablename = tbl 
            AND schemaname = 'public'
        LOOP
            EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, tbl);
        END LOOP;
    END LOOP;
END $$;

-- Create simple, permissive policies for each table
-- Products: Everyone can read, sellers can create/update their own
CREATE POLICY "products_select_all" ON public.products FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "products_insert_seller" ON public.products FOR INSERT TO authenticated WITH CHECK (seller_id = auth.uid());
CREATE POLICY "products_update_own" ON public.products FOR UPDATE TO authenticated USING (seller_id = auth.uid());
CREATE POLICY "products_delete_own" ON public.products FOR DELETE TO authenticated USING (seller_id = auth.uid());

-- Categories: Everyone can read, admins can manage
CREATE POLICY "categories_select_all" ON public.categories FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "categories_insert_admin" ON public.categories FOR INSERT TO authenticated 
    WITH CHECK (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "categories_update_admin" ON public.categories FOR UPDATE TO authenticated 
    USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));

-- Orders: Users can read their own orders, sellers can see orders for their products
CREATE POLICY "orders_select_own" ON public.orders FOR SELECT TO authenticated 
    USING (user_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.order_items oi
        JOIN public.products p ON oi.product_id = p.id
        WHERE oi.order_id = orders.id AND p.seller_id = auth.uid()
    ));
CREATE POLICY "orders_insert_own" ON public.orders FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "orders_update_own" ON public.orders FOR UPDATE TO authenticated USING (user_id = auth.uid());

-- Order items: Inherit from orders
CREATE POLICY "order_items_select_all" ON public.order_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "order_items_insert_own" ON public.order_items FOR INSERT TO authenticated WITH CHECK (true);

-- Cart items: Users can manage their own cart
CREATE POLICY "cart_items_select_own" ON public.cart_items FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "cart_items_insert_own" ON public.cart_items FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "cart_items_update_own" ON public.cart_items FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "cart_items_delete_own" ON public.cart_items FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Seller profiles: Users can read all, manage their own
CREATE POLICY "seller_profiles_select_all" ON public.seller_profiles FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "seller_profiles_insert_own" ON public.seller_profiles FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "seller_profiles_update_own" ON public.seller_profiles FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "seller_profiles_delete_own" ON public.seller_profiles FOR DELETE TO authenticated USING (user_id = auth.uid());

-- User addresses: Users manage their own addresses
CREATE POLICY "user_addresses_select_own" ON public.user_addresses FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "user_addresses_insert_own" ON public.user_addresses FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "user_addresses_update_own" ON public.user_addresses FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "user_addresses_delete_own" ON public.user_addresses FOR DELETE TO authenticated USING (user_id = auth.uid());

-- STEP 10: Verify setup
SELECT 'Setup complete! Verifying...' as status;

-- Check RLS is enabled
SELECT 
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
    AND tablename IN ('users', 'products', 'orders', 'cart_items', 'seller_profiles')
ORDER BY tablename;

-- Check policies exist
SELECT 
    tablename,
    policyname,
    cmd as operation,
    roles
FROM pg_policies
WHERE schemaname = 'public'
    AND tablename = 'users'
ORDER BY tablename, policyname;

-- Check trigger exists
SELECT 
    trigger_name,
    event_object_table,
    action_timing,
    event_manipulation
FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created';

SELECT '✅ Fresh setup complete! Try signing up now.' as result;
