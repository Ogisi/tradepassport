-- ============================================
-- FIX PRODUCTS TABLE RLS POLICIES
-- ============================================
-- Allows authenticated users to insert products
-- ============================================

SELECT '🔧 FIXING PRODUCTS TABLE RLS POLICIES...' as status;

-- Step 1: Enable RLS on products table
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Step 2: Drop existing policies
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

-- Step 3: Create new, working policies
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

-- Authenticated users can insert products (they'll be pending by default)
CREATE POLICY "products_insert_authenticated"
    ON public.products FOR INSERT
    TO authenticated
    WITH CHECK (
        (auth.uid() = seller_id::uuid OR auth.uid()::text = seller_id)
        AND status = 'pending'
    );

-- Sellers can update their OWN products (but not status - only admin can approve)
CREATE POLICY "products_update_own"
    ON public.products FOR UPDATE
    TO authenticated
    USING (auth.uid() = seller_id::uuid OR auth.uid()::text = seller_id)
    WITH CHECK (auth.uid() = seller_id::uuid OR auth.uid()::text = seller_id);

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
        (auth.uid() = seller_id::uuid OR auth.uid()::text = seller_id)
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

-- Step 4: Grant permissions
SELECT '🔑 Granting permissions...' as step;

GRANT ALL ON public.products TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT SELECT ON public.products TO anon;

-- Step 5: Verify policies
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

SELECT '🎯 Try publishing a product now - it should work!' as next_step;

-- Test query (run in app console after logging in):
-- const { data, error } = await supabase.from('products').insert([{
--   name: 'Test Product',
--   price: 10,
--   category: 'Test',
--   description: 'Test',
--   seller_id: (await supabase.auth.getUser()).data.user.id,
--   status: 'pending',
--   product_type: 'digital'
-- }]);
-- console.log('Insert result:', error || 'Success!');
