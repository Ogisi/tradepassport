-- ===================================
-- FIX CART RLS POLICIES
-- ===================================
-- This script ensures users can add items to their cart

-- Step 1: Check existing cart_items policies
SELECT 
    '=== EXISTING CART POLICIES ===' as section,
    policyname,
    permissive,
    roles,
    cmd,
    qual as "using_expression",
    with_check
FROM pg_policies
WHERE tablename = 'cart_items'
ORDER BY policyname;

-- Step 2: Drop existing restrictive policies if they exist
DROP POLICY IF EXISTS cart_items_insert_own ON public.cart_items;
DROP POLICY IF EXISTS cart_items_select_own ON public.cart_items;
DROP POLICY IF EXISTS cart_items_update_own ON public.cart_items;
DROP POLICY IF EXISTS cart_items_delete_own ON public.cart_items;

-- Step 3: Create permissive policies for cart operations

-- Allow users to INSERT their own cart items
CREATE POLICY cart_items_insert_own ON public.cart_items
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Allow users to SELECT their own cart items
CREATE POLICY cart_items_select_own ON public.cart_items
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Allow users to UPDATE their own cart items
CREATE POLICY cart_items_update_own ON public.cart_items
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Allow users to DELETE their own cart items
CREATE POLICY cart_items_delete_own ON public.cart_items
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Step 4: Verify policies were created
SELECT 
    '=== NEW CART POLICIES ===' as section,
    policyname,
    permissive,
    roles,
    cmd,
    CASE 
        WHEN cmd = 'INSERT' THEN '✅ Users can add to cart'
        WHEN cmd = 'SELECT' THEN '✅ Users can view cart'
        WHEN cmd = 'UPDATE' THEN '✅ Users can update cart'
        WHEN cmd = 'DELETE' THEN '✅ Users can remove from cart'
    END as description
FROM pg_policies
WHERE tablename = 'cart_items'
ORDER BY cmd;

-- Success message
DO $$
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ Cart RLS policies configured!';
    RAISE NOTICE 'Users can now:';
    RAISE NOTICE '  - Add items to their cart';
    RAISE NOTICE '  - View their cart items';
    RAISE NOTICE '  - Update cart quantities';
    RAISE NOTICE '  - Remove items from cart';
    RAISE NOTICE '========================================';
END $$;
