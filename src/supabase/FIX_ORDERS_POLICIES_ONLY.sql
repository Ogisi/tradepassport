-- ========================================
-- QUICK FIX: Orders RLS Policies Only
-- ========================================
-- This fixes ONLY the orders policies since image and cart fixes already worked
-- Run this instead of re-running the full script

-- Step 1: Check what columns the orders table actually has
SELECT 
    '=== ORDERS TABLE COLUMNS ===' as section,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'orders'
ORDER BY ordinal_position;

-- Step 2: Drop any existing orders policies
DO $$
DECLARE
    pol record;
BEGIN
    FOR pol IN 
        SELECT policyname 
        FROM pg_policies 
        WHERE tablename = 'orders'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.orders', pol.policyname);
        RAISE NOTICE 'Dropped policy: %', pol.policyname;
    END LOOP;
END $$;

-- Step 3: Create orders policies using user_id (not customer_id)
-- Allow users to INSERT their own orders
CREATE POLICY orders_insert_own ON public.orders
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Allow users to SELECT their own orders
CREATE POLICY orders_select_own ON public.orders
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Allow users to UPDATE their own orders (for status tracking)
CREATE POLICY orders_update_own ON public.orders
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Step 4: Verify order policies are correct
SELECT 
    '=== ORDER POLICIES STATUS ===' as section,
    policyname,
    cmd,
    CASE 
        WHEN cmd = 'INSERT' THEN '✅ Users can create orders'
        WHEN cmd = 'SELECT' THEN '✅ Users can view orders'
        WHEN cmd = 'UPDATE' THEN '✅ Users can track orders'
    END as status
FROM pg_policies
WHERE tablename = 'orders'
ORDER BY cmd;

-- Success message
DO $$
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '=========================================';
    RAISE NOTICE '✅ ORDERS POLICIES FIXED SUCCESSFULLY!';
    RAISE NOTICE '';
    RAISE NOTICE 'Orders policies now use user_id column';
    RAISE NOTICE 'Users can now place orders without errors';
    RAISE NOTICE '';
    RAISE NOTICE 'COMPLETE FIX STATUS:';
    RAISE NOTICE '✅ Product images (fixed earlier)';
    RAISE NOTICE '✅ Cart policies (fixed earlier)';
    RAISE NOTICE '✅ Orders policies (just fixed now)';
    RAISE NOTICE '';
    RAISE NOTICE 'TEST NOW: Try placing an order!';
    RAISE NOTICE '=========================================';
    RAISE NOTICE '';
END $$;
