-- ===================================
-- CRITICAL FIX: Images & Cart Issues
-- ===================================
-- This script fixes:
-- 1. Image column mismatch (images array vs image string)
-- 2. Cart RLS policies
-- 3. Ensures images display correctly

-- ====================================
-- PART 1: FIX PRODUCT IMAGES COLUMN
-- ====================================

-- Step 1: Check current products table structure
SELECT 
    '=== CURRENT PRODUCTS COLUMNS ===' as section,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'products'
AND column_name LIKE '%image%'
ORDER BY ordinal_position;

-- Step 2: Add 'image' column if it doesn't exist (for backward compatibility)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'products' 
        AND column_name = 'image'
    ) THEN
        ALTER TABLE public.products ADD COLUMN image text;
        RAISE NOTICE '✅ Added image column';
    ELSE
        RAISE NOTICE '⚠️  image column already exists';
    END IF;
END $$;

-- Step 3: For existing products, copy first image from images array to image column
UPDATE public.products
SET image = images[1]
WHERE image IS NULL 
AND images IS NOT NULL 
AND array_length(images, 1) > 0;

-- Step 4: Verify the update
SELECT 
    '=== IMAGE MIGRATION STATUS ===' as section,
    COUNT(*) as total_products,
    COUNT(image) as products_with_image,
    COUNT(images) as products_with_images_array,
    COUNT(*) FILTER (WHERE image IS NULL AND images IS NOT NULL) as need_migration
FROM public.products;

-- ====================================
-- PART 2: FIX CART RLS POLICIES
-- ====================================

-- Step 5: Drop existing cart_items policies
DO $$
DECLARE
    pol record;
BEGIN
    FOR pol IN 
        SELECT policyname 
        FROM pg_policies 
        WHERE tablename = 'cart_items'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.cart_items', pol.policyname);
        RAISE NOTICE 'Dropped policy: %', pol.policyname;
    END LOOP;
END $$;

-- Step 6: Create comprehensive cart policies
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

-- ====================================
-- PART 3: FIX ORDER RLS POLICIES
-- ====================================

-- Step 7: Drop existing orders policies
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

-- Step 8: Create comprehensive order policies
-- Allow users to INSERT their own orders
CREATE POLICY orders_insert_own ON public.orders
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = customer_id);

-- Allow users to SELECT their own orders
CREATE POLICY orders_select_own ON public.orders
FOR SELECT
TO authenticated
USING (auth.uid() = customer_id);

-- Allow users to UPDATE their own orders (for status tracking)
CREATE POLICY orders_update_own ON public.orders
FOR UPDATE
TO authenticated
USING (auth.uid() = customer_id);

-- ====================================
-- PART 4: VERIFY EVERYTHING WORKS
-- ====================================

-- Step 9: Verify cart policies
SELECT 
    '=== CART POLICIES STATUS ===' as section,
    policyname,
    cmd,
    CASE 
        WHEN cmd = 'INSERT' THEN '✅ Users can add to cart'
        WHEN cmd = 'SELECT' THEN '✅ Users can view cart'
        WHEN cmd = 'UPDATE' THEN '✅ Users can update cart'
        WHEN cmd = 'DELETE' THEN '✅ Users can remove from cart'
    END as status
FROM pg_policies
WHERE tablename = 'cart_items'
ORDER BY cmd;

-- Step 10: Verify order policies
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

-- Step 11: Check products with images
SELECT 
    '=== SAMPLE PRODUCTS WITH IMAGES ===' as section,
    id,
    name,
    CASE 
        WHEN image IS NOT NULL THEN '✅ Has image'
        ELSE '❌ Missing image'
    END as image_status,
    CASE 
        WHEN images IS NOT NULL THEN '✅ Has images array'
        ELSE '❌ Missing images'
    END as images_array_status,
    status,
    created_at
FROM public.products
ORDER BY created_at DESC
LIMIT 5;

-- Success message
DO $$
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ CRITICAL FIXES APPLIED SUCCESSFULLY!';
    RAISE NOTICE '';
    RAISE NOTICE 'FIXES COMPLETED:';
    RAISE NOTICE '1. ✅ Added image column to products table';
    RAISE NOTICE '2. ✅ Migrated images from array to string';
    RAISE NOTICE '3. ✅ Fixed cart RLS policies';
    RAISE NOTICE '4. ✅ Fixed order RLS policies';
    RAISE NOTICE '';
    RAISE NOTICE 'WHAT TO DO NEXT:';
    RAISE NOTICE '1. Test adding products to cart';
    RAISE NOTICE '2. Test placing an order';
    RAISE NOTICE '3. Verify product images display correctly';
    RAISE NOTICE '';
    RAISE NOTICE 'NOTE: New products will save to both image AND images columns';
    RAISE NOTICE '========================================';
    RAISE NOTICE '';
END $$;
