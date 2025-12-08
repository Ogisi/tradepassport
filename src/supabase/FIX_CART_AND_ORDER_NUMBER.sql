-- ========================================
-- FIX CART PERSISTENCE AND ORDER NUMBER ISSUES
-- ========================================

RAISE NOTICE '========================================';
RAISE NOTICE 'Starting fix for cart and order number issues...';
RAISE NOTICE '========================================';

-- PART 1: Fix order_number to auto-generate with default value
RAISE NOTICE '';
RAISE NOTICE '1. Adding order_number generation...';

-- Check if order_number column exists and is NOT NULL
DO $$
DECLARE
    has_order_number BOOLEAN;
    is_nullable VARCHAR;
BEGIN
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'orders' 
        AND column_name = 'order_number'
    ) INTO has_order_number;
    
    IF NOT has_order_number THEN
        RAISE NOTICE '  Adding order_number column...';
        ALTER TABLE public.orders 
        ADD COLUMN order_number TEXT;
    ELSE
        RAISE NOTICE '  ✅ order_number column exists';
    END IF;
    
    -- Get nullable status
    SELECT is_nullable INTO is_nullable
    FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'orders' 
    AND column_name = 'order_number';
    
    RAISE NOTICE '  Current nullable status: %', is_nullable;
END $$;

-- Create a function to generate order numbers
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TEXT AS $$
DECLARE
    new_order_number TEXT;
    date_part TEXT;
    random_part TEXT;
BEGIN
    -- Format: TP-YYYYMMDD-XXXX (e.g., TP-20241127-A3B5)
    date_part := TO_CHAR(NOW(), 'YYYYMMDD');
    
    -- Generate 4-character random alphanumeric
    random_part := UPPER(SUBSTRING(MD5(RANDOM()::TEXT || CLOCK_TIMESTAMP()::TEXT) FROM 1 FOR 4));
    
    new_order_number := 'TP-' || date_part || '-' || random_part;
    
    RETURN new_order_number;
END;
$$ LANGUAGE plpgsql;

RAISE NOTICE '  ✅ Created generate_order_number() function';

-- Set default value for order_number to auto-generate
ALTER TABLE public.orders 
ALTER COLUMN order_number SET DEFAULT generate_order_number();

RAISE NOTICE '  ✅ Set default value for order_number';

-- Update any existing NULL order_numbers
UPDATE public.orders
SET order_number = generate_order_number()
WHERE order_number IS NULL;

RAISE NOTICE '  ✅ Updated existing NULL order_numbers';

-- Now make it NOT NULL
ALTER TABLE public.orders 
ALTER COLUMN order_number SET NOT NULL;

RAISE NOTICE '  ✅ Set order_number to NOT NULL';

-- Create unique index on order_number
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_indexes 
        WHERE schemaname = 'public' 
        AND tablename = 'orders' 
        AND indexname = 'orders_order_number_unique'
    ) THEN
        CREATE UNIQUE INDEX orders_order_number_unique ON public.orders(order_number);
        RAISE NOTICE '  ✅ Created unique index on order_number';
    ELSE
        RAISE NOTICE '  ✅ Unique index already exists';
    END IF;
END $$;

-- PART 2: Verify cart_items table structure for proper cleanup
RAISE NOTICE '';
RAISE NOTICE '2. Verifying cart_items table structure...';

-- Check if cart_items has user_id or auth_id
DO $$
DECLARE
    has_user_id BOOLEAN;
    has_auth_id BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'cart_items' 
        AND column_name = 'user_id'
    ) INTO has_user_id;
    
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'cart_items' 
        AND column_name = 'auth_id'
    ) INTO has_auth_id;
    
    IF has_user_id THEN
        RAISE NOTICE '  ✅ cart_items has user_id column';
    ELSE
        RAISE NOTICE '  ⚠️  cart_items missing user_id column';
    END IF;
    
    IF has_auth_id THEN
        RAISE NOTICE '  ✅ cart_items has auth_id column';
    ELSE
        RAISE NOTICE '  ⚠️  cart_items missing auth_id column';
    END IF;
    
    IF NOT has_user_id AND NOT has_auth_id THEN
        RAISE EXCEPTION '❌ cart_items needs either user_id or auth_id to track ownership!';
    END IF;
END $$;

-- PART 3: Show cart_items structure
RAISE NOTICE '';
RAISE NOTICE '3. Cart Items Table Structure:';
RAISE NOTICE '   ========================================';

SELECT 
    '   ' || column_name || ' (' || data_type || ')' as column_info
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'cart_items'
ORDER BY ordinal_position;

-- PART 4: Check for orphaned cart items
DO $$
DECLARE
    orphaned_count INT;
    total_count INT;
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '4. Checking for orphaned cart items...';
    
    SELECT COUNT(*) INTO total_count FROM public.cart_items;
    
    -- Check if there are cart_items with NULL user references
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'cart_items' AND column_name = 'user_id') THEN
        SELECT COUNT(*) INTO orphaned_count
        FROM public.cart_items
        WHERE user_id IS NULL;
        
        RAISE NOTICE '   Total cart items: %', total_count;
        RAISE NOTICE '   Orphaned items (NULL user_id): %', orphaned_count;
        
        IF orphaned_count > 0 THEN
            RAISE NOTICE '   ⚠️  Found % orphaned cart items', orphaned_count;
            RAISE NOTICE '   Consider deleting them with: DELETE FROM cart_items WHERE user_id IS NULL;';
        END IF;
    END IF;
END $$;

-- PART 5: Create helper function to clear user's cart
CREATE OR REPLACE FUNCTION clear_user_cart(p_user_id UUID)
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM public.cart_items
    WHERE user_id = p_user_id;
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION clear_user_cart(UUID) TO authenticated;

RAISE NOTICE '';
RAISE NOTICE '5. ✅ Created clear_user_cart() function';

-- PART 6: Create helper function to clear cart by auth_id
CREATE OR REPLACE FUNCTION clear_cart_by_auth()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
    current_user_id UUID;
BEGIN
    -- Get user_id from users table using auth.uid()
    SELECT id INTO current_user_id
    FROM public.users
    WHERE auth_id = auth.uid();
    
    IF current_user_id IS NULL THEN
        RETURN 0;
    END IF;
    
    DELETE FROM public.cart_items
    WHERE user_id = current_user_id;
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION clear_cart_by_auth() TO authenticated;

RAISE NOTICE '6. ✅ Created clear_cart_by_auth() function';

-- PART 7: Update cart_items RLS policies to allow users to delete their own items
DROP POLICY IF EXISTS "cart_items_delete_own" ON public.cart_items;

CREATE POLICY "cart_items_delete_own" ON public.cart_items
    FOR DELETE
    USING (
        user_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid())
    );

RAISE NOTICE '7. ✅ Updated cart_items DELETE policy';

-- PART 8: Test order number generation
DO $$
DECLARE
    sample_number TEXT;
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '8. Testing order number generation...';
    
    sample_number := generate_order_number();
    RAISE NOTICE '   Sample order number: %', sample_number;
    
    IF sample_number LIKE 'TP-%-%' THEN
        RAISE NOTICE '   ✅ Order number format is correct';
    ELSE
        RAISE NOTICE '   ❌ Order number format is incorrect!';
    END IF;
END $$;

-- PART 9: Show summary
RAISE NOTICE '';
RAISE NOTICE '========================================';
RAISE NOTICE '✅ ALL FIXES COMPLETED!';
RAISE NOTICE '========================================';
RAISE NOTICE '';
RAISE NOTICE 'Fixed:';
RAISE NOTICE '1. ✅ Order numbers now auto-generate (format: TP-YYYYMMDD-XXXX)';
RAISE NOTICE '2. ✅ Existing NULL order_numbers updated';
RAISE NOTICE '3. ✅ order_number column set to NOT NULL with unique constraint';
RAISE NOTICE '4. ✅ Created clear_user_cart() helper function';
RAISE NOTICE '5. ✅ Created clear_cart_by_auth() helper function';
RAISE NOTICE '6. ✅ Updated cart_items RLS policies for deletion';
RAISE NOTICE '';
RAISE NOTICE 'Next Steps:';
RAISE NOTICE '1. Update frontend to clear cart on logout';
RAISE NOTICE '2. Update clearCart() to call Supabase function';
RAISE NOTICE '3. Order placement should now work without errors';
RAISE NOTICE '';
RAISE NOTICE '========================================';
