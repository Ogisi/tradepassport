-- ========================================
-- COMPREHENSIVE CRITICAL FIX
-- Fixes: product images, cart/orders, digital products foreign key
-- ========================================

-- PART 1: Fix digital_products table - rename seller_id to publisher_id
-- This will fix the 400 error when querying digital products with publisher info

DO $$
BEGIN
    -- Check if seller_id column exists and publisher_id doesn't
    IF EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'digital_products' 
        AND column_name = 'seller_id'
    ) AND NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'digital_products' 
        AND column_name = 'publisher_id'
    ) THEN
        RAISE NOTICE 'Renaming seller_id to publisher_id in digital_products table...';
        
        -- Drop existing policies first
        DROP POLICY IF EXISTS "Anyone can read published digital products" ON public.digital_products;
        DROP POLICY IF EXISTS "Sellers can create digital products" ON public.digital_products;
        DROP POLICY IF EXISTS "Sellers can update own digital products" ON public.digital_products;
        DROP POLICY IF EXISTS "Sellers can delete own digital products" ON public.digital_products;
        DROP POLICY IF EXISTS "Admins can manage all digital products" ON public.digital_products;
        DROP POLICY IF EXISTS "digital_products_select_all" ON public.digital_products;
        DROP POLICY IF EXISTS "digital_products_insert_own" ON public.digital_products;
        DROP POLICY IF EXISTS "digital_products_update_own" ON public.digital_products;
        DROP POLICY IF EXISTS "digital_products_delete_own" ON public.digital_products;
        
        -- Drop indexes on seller_id
        DROP INDEX IF EXISTS idx_digital_products_seller;
        DROP INDEX IF EXISTS idx_digital_products_seller_id;
        
        -- Rename the column
        ALTER TABLE public.digital_products RENAME COLUMN seller_id TO publisher_id;
        
        -- Create new index on publisher_id
        CREATE INDEX idx_digital_products_publisher_id ON public.digital_products(publisher_id);
        
        -- Recreate RLS policies with publisher_id
        CREATE POLICY "digital_products_select_approved" ON public.digital_products
            FOR SELECT 
            USING (
                status = 'approved' 
                OR publisher_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid())
                OR EXISTS (SELECT 1 FROM public.users WHERE auth_id = auth.uid() AND is_admin = true)
            );
        
        CREATE POLICY "digital_products_insert_own" ON public.digital_products
            FOR INSERT 
            WITH CHECK (
                publisher_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid())
            );
        
        CREATE POLICY "digital_products_update_own" ON public.digital_products
            FOR UPDATE 
            USING (
                publisher_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid())
                OR EXISTS (SELECT 1 FROM public.users WHERE auth_id = auth.uid() AND is_admin = true)
            );
        
        CREATE POLICY "digital_products_delete_own" ON public.digital_products
            FOR DELETE 
            USING (
                publisher_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid())
                OR EXISTS (SELECT 1 FROM public.users WHERE auth_id = auth.uid() AND is_admin = true)
            );
        
        RAISE NOTICE '✅ Successfully renamed seller_id to publisher_id';
    ELSIF EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'digital_products' 
        AND column_name = 'publisher_id'
    ) THEN
        RAISE NOTICE 'ℹ️  publisher_id column already exists, skipping rename';
    ELSE
        RAISE NOTICE '⚠️  digital_products table not found or has neither seller_id nor publisher_id';
    END IF;
END $$;

-- PART 2: Ensure products table has both 'image' and 'images' columns

DO $$
BEGIN
    -- Add 'image' column if it doesn't exist (for backward compatibility)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'products' 
        AND column_name = 'image'
    ) THEN
        ALTER TABLE public.products ADD COLUMN image TEXT;
        RAISE NOTICE '✅ Added image column to products table';
    END IF;
    
    -- Add 'images' column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'products' 
        AND column_name = 'images'
    ) THEN
        ALTER TABLE public.products ADD COLUMN images TEXT[];
        RAISE NOTICE '✅ Added images column to products table';
    END IF;
END $$;

-- PART 3: Migrate existing image data
-- If 'images' array has data but 'image' is null, set image to first array element
-- If 'image' has data but 'images' is null/empty, create array from image

UPDATE public.products
SET image = images[1]
WHERE images IS NOT NULL 
  AND array_length(images, 1) > 0 
  AND (image IS NULL OR image = '');

UPDATE public.products
SET images = ARRAY[image]
WHERE image IS NOT NULL 
  AND image != '' 
  AND (images IS NULL OR array_length(images, 1) = 0);

-- PART 4: Fix cart_items table policies (remove authentication requirement for reads)

DO $$
BEGIN
    -- Drop existing cart_items policies
    DROP POLICY IF EXISTS "cart_items_select_own" ON public.cart_items;
    DROP POLICY IF EXISTS "Users can view own cart items" ON public.cart_items;
    DROP POLICY IF EXISTS "cart_items_insert_own" ON public.cart_items;
    DROP POLICY IF EXISTS "Users can insert own cart items" ON public.cart_items;
    DROP POLICY IF EXISTS "cart_items_update_own" ON public.cart_items;
    DROP POLICY IF EXISTS "Users can update own cart items" ON public.cart_items;
    DROP POLICY IF EXISTS "cart_items_delete_own" ON public.cart_items;
    DROP POLICY IF EXISTS "Users can delete own cart items" ON public.cart_items;
    
    -- Create new cart_items policies
    CREATE POLICY "cart_items_select_own" ON public.cart_items
        FOR SELECT
        USING (user_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid()));
    
    CREATE POLICY "cart_items_insert_own" ON public.cart_items
        FOR INSERT
        WITH CHECK (user_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid()));
    
    CREATE POLICY "cart_items_update_own" ON public.cart_items
        FOR UPDATE
        USING (user_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid()));
    
    CREATE POLICY "cart_items_delete_own" ON public.cart_items
        FOR DELETE
        USING (user_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid()));
    
    RAISE NOTICE '✅ Cart_items policies fixed';
END $$;

-- PART 5: Fix orders table policies (use user_id consistently)

DO $$
BEGIN
    -- Drop existing orders policies
    DROP POLICY IF EXISTS "orders_select_own" ON public.orders;
    DROP POLICY IF EXISTS "Users can view own orders" ON public.orders;
    DROP POLICY IF EXISTS "orders_insert_own" ON public.orders;
    DROP POLICY IF EXISTS "Users can insert own orders" ON public.orders;
    DROP POLICY IF EXISTS "orders_update_own" ON public.orders;
    DROP POLICY IF EXISTS "Users can update own orders" ON public.orders;
    DROP POLICY IF EXISTS "Sellers can view orders with their products" ON public.orders;
    DROP POLICY IF EXISTS "orders_seller_view" ON public.orders;
    
    -- Create new orders policies
    CREATE POLICY "orders_select_own" ON public.orders
        FOR SELECT
        USING (
            user_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid())
            OR EXISTS (
                SELECT 1 FROM public.order_items oi
                WHERE oi.order_id = orders.id
                AND oi.seller_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid())
            )
            OR EXISTS (SELECT 1 FROM public.users WHERE auth_id = auth.uid() AND is_admin = true)
        );
    
    CREATE POLICY "orders_insert_own" ON public.orders
        FOR INSERT
        WITH CHECK (user_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid()));
    
    CREATE POLICY "orders_update_own" ON public.orders
        FOR UPDATE
        USING (
            user_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid())
            OR EXISTS (
                SELECT 1 FROM public.order_items oi
                WHERE oi.order_id = orders.id
                AND oi.seller_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid())
            )
            OR EXISTS (SELECT 1 FROM public.users WHERE auth_id = auth.uid() AND is_admin = true)
        );
    
    RAISE NOTICE '✅ Orders policies fixed';
END $$;

-- PART 6: Fix order_items table policies

DO $$
BEGIN
    -- Drop existing order_items policies
    DROP POLICY IF EXISTS "order_items_select" ON public.order_items;
    DROP POLICY IF EXISTS "Users can view own order items" ON public.order_items;
    DROP POLICY IF EXISTS "order_items_insert" ON public.order_items;
    DROP POLICY IF EXISTS "Users can insert order items" ON public.order_items;
    DROP POLICY IF EXISTS "Sellers can view order items for their products" ON public.order_items;
    
    -- Create new order_items policies
    CREATE POLICY "order_items_select" ON public.order_items
        FOR SELECT
        USING (
            EXISTS (
                SELECT 1 FROM public.orders o
                WHERE o.id = order_items.order_id
                AND o.user_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid())
            )
            OR seller_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid())
            OR EXISTS (SELECT 1 FROM public.users WHERE auth_id = auth.uid() AND is_admin = true)
        );
    
    CREATE POLICY "order_items_insert" ON public.order_items
        FOR INSERT
        WITH CHECK (
            EXISTS (
                SELECT 1 FROM public.orders o
                WHERE o.id = order_items.order_id
                AND o.user_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid())
            )
        );
    
    RAISE NOTICE '✅ Order_items policies fixed';
END $$;

-- PART 7: Update digital_products status values from 'published' to 'approved' for consistency

UPDATE public.digital_products
SET status = 'approved'
WHERE status = 'published';

RAISE NOTICE '✅ Updated digital_products status from published to approved';

-- PART 8: Verify and report

DO $$
DECLARE
    products_count INT;
    digital_products_count INT;
    cart_items_count INT;
    orders_count INT;
BEGIN
    SELECT COUNT(*) INTO products_count FROM public.products;
    SELECT COUNT(*) INTO digital_products_count FROM public.digital_products;
    SELECT COUNT(*) INTO cart_items_count FROM public.cart_items;
    SELECT COUNT(*) INTO orders_count FROM public.orders;
    
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ COMPREHENSIVE CRITICAL FIX COMPLETED';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Products: % records', products_count;
    RAISE NOTICE 'Digital Products: % records', digital_products_count;
    RAISE NOTICE 'Cart Items: % records', cart_items_count;
    RAISE NOTICE 'Orders: % records', orders_count;
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Next steps:';
    RAISE NOTICE '1. Test adding products to cart';
    RAISE NOTICE '2. Test placing orders';
    RAISE NOTICE '3. Verify product images are showing';
    RAISE NOTICE '4. Verify digital products display correctly';
    RAISE NOTICE '========================================';
END $$;
