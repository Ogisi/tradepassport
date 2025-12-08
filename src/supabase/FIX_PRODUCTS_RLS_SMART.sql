-- ============================================
-- FIX PRODUCTS TABLE RLS POLICIES (SMART VERSION)
-- ============================================
-- Automatically handles UUID vs TEXT seller_id
-- ============================================

SELECT '🔧 FIXING PRODUCTS TABLE RLS POLICIES (SMART)...' as status;

-- Step 1: Check seller_id column type
DO $$
DECLARE
    seller_id_type text;
BEGIN
    SELECT data_type INTO seller_id_type
    FROM information_schema.columns
    WHERE table_schema = 'public' 
    AND table_name = 'products' 
    AND column_name = 'seller_id';
    
    RAISE NOTICE '📊 seller_id column type: %', COALESCE(seller_id_type, 'NOT FOUND');
END $$;

-- Step 2: Enable RLS on products table
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Step 3: Drop existing policies
SELECT '🗑️ Removing old policies...' as step;

DROP POLICY IF EXISTS "products_service_role_all" ON public.products;
DROP POLICY IF EXISTS "products_select_public" ON public.products;
DROP POLICY IF EXISTS "products_select_authenticated" ON public.products;
DROP POLICY IF EXISTS "products_insert_authenticated" ON public.products;
DROP POLICY IF EXISTS "products_insert_seller" ON public.products;
DROP POLICY IF EXISTS "products_update_own" ON public.products;
DROP POLICY IF EXISTS "products_update_admin" ON public.products;
DROP POLICY IF EXISTS "products_delete_own" ON public.products;
DROP POLICY IF EXISTS "products_delete_admin" ON public.products;

-- Step 4: Create helper function for seller_id comparison
CREATE OR REPLACE FUNCTION public.is_product_owner(product_seller_id text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Handle both UUID and TEXT seller_id types
    RETURN (
        auth.uid()::text = product_seller_id
        OR
        auth.uid() = product_seller_id::uuid
    );
EXCEPTION
    WHEN OTHERS THEN
        -- If conversion fails, try direct comparison
        RETURN auth.uid()::text = product_seller_id;
END;
$$;

-- Step 5: Create new, working policies using the helper function
SELECT '✨ Creating new policies...' as step;

-- Service role has full access
CREATE POLICY "products_service_role_all"
    ON public.products FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Anyone can view published products
CREATE POLICY "products_select_public"
    ON public.products FOR SELECT
    TO anon, authenticated
    USING (status = 'published' OR status = 'approved');

-- Authenticated users can view all products (for admin panel, seller dashboard)
CREATE POLICY "products_select_authenticated"
    ON public.products FOR SELECT
    TO authenticated
    USING (true);

-- Authenticated users can insert products (using helper function)
CREATE POLICY "products_insert_authenticated"
    ON public.products FOR INSERT
    TO authenticated
    WITH CHECK (
        is_product_owner(seller_id)
        AND status = 'pending'
    );

-- Sellers can update their OWN products (using helper function)
CREATE POLICY "products_update_own"
    ON public.products FOR UPDATE
    TO authenticated
    USING (is_product_owner(seller_id))
    WITH CHECK (is_product_owner(seller_id));

-- Admins can update ANY product (using JWT claims to avoid recursion)
CREATE POLICY "products_update_admin"
    ON public.products FOR UPDATE
    TO authenticated
    USING (
        (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
        OR
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    )
    WITH CHECK (
        (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
        OR
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    );

-- Sellers can delete their OWN products (only if still pending)
CREATE POLICY "products_delete_own"
    ON public.products FOR DELETE
    TO authenticated
    USING (
        is_product_owner(seller_id)
        AND status = 'pending'
    );

-- Admins can delete ANY product (using JWT claims to avoid recursion)
CREATE POLICY "products_delete_admin"
    ON public.products FOR DELETE
    TO authenticated
    USING (
        (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
        OR
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    );

-- Step 6: Grant permissions
SELECT '🔑 Granting permissions...' as step;

GRANT ALL ON public.products TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT SELECT ON public.products TO anon;

-- Step 7: Verify setup
SELECT '✅ PRODUCTS RLS POLICIES FIXED!' as status;

SELECT 
    '📋 Current RLS policies on products table:' as info;

SELECT 
    policyname,
    cmd,
    roles
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'products'
ORDER BY policyname;

-- Show seller_id column info
SELECT 
    '📊 seller_id column information:' as info;

SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'products' 
AND column_name = 'seller_id';

SELECT '🎯 Try publishing a product now - it should work!' as next_step;

-- Quick test (run in app console):
-- const { supabase } = await import('./lib/supabaseClient');
-- const user = (await supabase.auth.getUser()).data.user;
-- const { data, error } = await supabase.from('products').insert([{
--   name: 'Test',
--   description: 'Test',
--   price: 10,
--   category: 'Test',
--   image: 'https://via.placeholder.com/400',
--   seller_id: user.id,
--   status: 'pending',
--   product_type: 'digital',
--   stock: 999
-- }]).select();
-- console.log(error || 'Success!', data);
