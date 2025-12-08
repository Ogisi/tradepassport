-- ========================================
-- FIX ORDERS TABLE COLUMN NAMES
-- ========================================

RAISE NOTICE '========================================';
RAISE NOTICE 'Fixing orders table column names...';
RAISE NOTICE '========================================';

-- PART 1: Check current orders table structure
RAISE NOTICE '';
RAISE NOTICE '1. Current orders table structure:';
RAISE NOTICE '   ========================================';

DO $$
DECLARE
    col_record RECORD;
BEGIN
    FOR col_record IN 
        SELECT 
            column_name,
            data_type,
            is_nullable,
            column_default
        FROM information_schema.columns
        WHERE table_schema = 'public' 
        AND table_name = 'orders'
        ORDER BY ordinal_position
    LOOP
        RAISE NOTICE '   % (%) - NULL: % - Default: %', 
            col_record.column_name, 
            col_record.data_type, 
            col_record.is_nullable,
            COALESCE(col_record.column_default, 'none');
    END LOOP;
END $$;

-- PART 2: Identify column name issues
RAISE NOTICE '';
RAISE NOTICE '2. Checking for column name mismatches...';

DO $$
DECLARE
    has_total BOOLEAN;
    has_total_amount BOOLEAN;
    has_subtotal BOOLEAN;
    has_shipping_fee BOOLEAN;
    has_tax_amount BOOLEAN;
    has_tax BOOLEAN;
BEGIN
    -- Check for various column names
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'total'
    ) INTO has_total;
    
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'total_amount'
    ) INTO has_total_amount;
    
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'subtotal'
    ) INTO has_subtotal;
    
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'shipping_fee'
    ) INTO has_shipping_fee;
    
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'tax_amount'
    ) INTO has_tax_amount;
    
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'tax'
    ) INTO has_tax;
    
    RAISE NOTICE '   Column existence check:';
    RAISE NOTICE '   - total: %', CASE WHEN has_total THEN '✅ EXISTS' ELSE '❌ MISSING' END;
    RAISE NOTICE '   - total_amount: %', CASE WHEN has_total_amount THEN '✅ EXISTS' ELSE '❌ MISSING' END;
    RAISE NOTICE '   - subtotal: %', CASE WHEN has_subtotal THEN '✅ EXISTS' ELSE '❌ MISSING' END;
    RAISE NOTICE '   - shipping_fee: %', CASE WHEN has_shipping_fee THEN '✅ EXISTS' ELSE '❌ MISSING' END;
    RAISE NOTICE '   - tax_amount: %', CASE WHEN has_tax_amount THEN '✅ EXISTS' ELSE '❌ MISSING' END;
    RAISE NOTICE '   - tax: %', CASE WHEN has_tax THEN '✅ EXISTS' ELSE '❌ MISSING' END;
    
    -- Determine what needs to be fixed
    RAISE NOTICE '';
    RAISE NOTICE '   Analysis:';
    IF has_total AND NOT has_total_amount THEN
        RAISE NOTICE '   ⚠️  Database has "total" but frontend expects "total_amount"';
    END IF;
    
    IF has_tax AND NOT has_tax_amount THEN
        RAISE NOTICE '   ⚠️  Database has "tax" but frontend expects "tax_amount"';
    END IF;
END $$;

-- PART 3: Add missing columns (if they don't exist)
RAISE NOTICE '';
RAISE NOTICE '3. Adding missing columns...';

-- Add total_amount if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'total_amount'
    ) THEN
        ALTER TABLE public.orders ADD COLUMN total_amount DECIMAL(10,2);
        RAISE NOTICE '   ✅ Added total_amount column';
    ELSE
        RAISE NOTICE '   ✅ total_amount column already exists';
    END IF;
END $$;

-- Add subtotal if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'subtotal'
    ) THEN
        ALTER TABLE public.orders ADD COLUMN subtotal DECIMAL(10,2);
        RAISE NOTICE '   ✅ Added subtotal column';
    ELSE
        RAISE NOTICE '   ✅ subtotal column already exists';
    END IF;
END $$;

-- Add shipping_fee if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'shipping_fee'
    ) THEN
        ALTER TABLE public.orders ADD COLUMN shipping_fee DECIMAL(10,2);
        RAISE NOTICE '   ✅ Added shipping_fee column';
    ELSE
        RAISE NOTICE '   ✅ shipping_fee column already exists';
    END IF;
END $$;

-- Add tax_amount if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'tax_amount'
    ) THEN
        ALTER TABLE public.orders ADD COLUMN tax_amount DECIMAL(10,2);
        RAISE NOTICE '   ✅ Added tax_amount column';
    ELSE
        RAISE NOTICE '   ✅ tax_amount column already exists';
    END IF;
END $$;

-- PART 4: Migrate data from old column names to new ones
RAISE NOTICE '';
RAISE NOTICE '4. Migrating data to new column names...';

-- Migrate total → total_amount
DO $$
DECLARE
    migrated_count INT;
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'total')
       AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'total_amount')
    THEN
        UPDATE public.orders 
        SET total_amount = total 
        WHERE total_amount IS NULL AND total IS NOT NULL;
        
        GET DIAGNOSTICS migrated_count = ROW_COUNT;
        RAISE NOTICE '   ✅ Migrated % rows from total → total_amount', migrated_count;
    END IF;
END $$;

-- Migrate tax → tax_amount
DO $$
DECLARE
    migrated_count INT;
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'tax')
       AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'tax_amount')
    THEN
        UPDATE public.orders 
        SET tax_amount = tax 
        WHERE tax_amount IS NULL AND tax IS NOT NULL;
        
        GET DIAGNOSTICS migrated_count = ROW_COUNT;
        RAISE NOTICE '   ✅ Migrated % rows from tax → tax_amount', migrated_count;
    END IF;
END $$;

-- PART 5: Make old columns nullable or remove NOT NULL constraint
RAISE NOTICE '';
RAISE NOTICE '5. Updating column constraints...';

-- Make 'total' nullable if it exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'total') THEN
        ALTER TABLE public.orders ALTER COLUMN total DROP NOT NULL;
        RAISE NOTICE '   ✅ Made "total" column nullable (for backward compatibility)';
    END IF;
END $$;

-- Make 'tax' nullable if it exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'tax') THEN
        ALTER TABLE public.orders ALTER COLUMN tax DROP NOT NULL;
        RAISE NOTICE '   ✅ Made "tax" column nullable (for backward compatibility)';
    END IF;
END $$;

-- PART 6: Create a trigger to auto-sync total ↔ total_amount
RAISE NOTICE '';
RAISE NOTICE '6. Creating sync trigger for backward compatibility...';

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS sync_order_totals_trigger ON public.orders;
DROP FUNCTION IF EXISTS sync_order_totals();

-- Create function to sync totals
CREATE OR REPLACE FUNCTION sync_order_totals()
RETURNS TRIGGER AS $$
BEGIN
    -- If total_amount is set but total is not, sync total
    IF NEW.total_amount IS NOT NULL AND NEW.total IS NULL THEN
        NEW.total := NEW.total_amount;
    END IF;
    
    -- If total is set but total_amount is not, sync total_amount
    IF NEW.total IS NOT NULL AND NEW.total_amount IS NULL THEN
        NEW.total_amount := NEW.total;
    END IF;
    
    -- If tax_amount is set but tax is not, sync tax
    IF NEW.tax_amount IS NOT NULL AND (TG_OP = 'INSERT' OR NEW.tax IS NULL) THEN
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'tax') THEN
            NEW.tax := NEW.tax_amount;
        END IF;
    END IF;
    
    -- If tax is set but tax_amount is not, sync tax_amount
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'tax') THEN
        IF NEW.tax IS NOT NULL AND NEW.tax_amount IS NULL THEN
            NEW.tax_amount := NEW.tax;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
CREATE TRIGGER sync_order_totals_trigger
    BEFORE INSERT OR UPDATE ON public.orders
    FOR EACH ROW
    EXECUTE FUNCTION sync_order_totals();

RAISE NOTICE '   ✅ Created sync trigger for total/total_amount';

-- PART 7: Verify the fix
RAISE NOTICE '';
RAISE NOTICE '7. Verifying column structure...';

DO $$
DECLARE
    total_am_nullable VARCHAR;
    subtotal_nullable VARCHAR;
    shipping_nullable VARCHAR;
    tax_am_nullable VARCHAR;
BEGIN
    SELECT is_nullable INTO total_am_nullable
    FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'total_amount';
    
    SELECT is_nullable INTO subtotal_nullable
    FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'subtotal';
    
    SELECT is_nullable INTO shipping_nullable
    FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'shipping_fee';
    
    SELECT is_nullable INTO tax_am_nullable
    FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'tax_amount';
    
    RAISE NOTICE '   Column nullability:';
    RAISE NOTICE '   - total_amount: %', COALESCE(total_am_nullable, 'COLUMN NOT FOUND');
    RAISE NOTICE '   - subtotal: %', COALESCE(subtotal_nullable, 'COLUMN NOT FOUND');
    RAISE NOTICE '   - shipping_fee: %', COALESCE(shipping_nullable, 'COLUMN NOT FOUND');
    RAISE NOTICE '   - tax_amount: %', COALESCE(tax_am_nullable, 'COLUMN NOT FOUND');
END $$;

-- PART 8: Show updated table structure
RAISE NOTICE '';
RAISE NOTICE '8. Updated orders table structure:';
RAISE NOTICE '   ========================================';

DO $$
DECLARE
    col_record RECORD;
BEGIN
    FOR col_record IN 
        SELECT 
            column_name,
            data_type,
            is_nullable
        FROM information_schema.columns
        WHERE table_schema = 'public' 
        AND table_name = 'orders'
        AND column_name IN ('total', 'total_amount', 'subtotal', 'shipping_fee', 'tax', 'tax_amount')
        ORDER BY column_name
    LOOP
        RAISE NOTICE '   % (%) - Nullable: %', 
            col_record.column_name, 
            col_record.data_type, 
            col_record.is_nullable;
    END LOOP;
END $$;

-- PART 9: Summary
RAISE NOTICE '';
RAISE NOTICE '========================================';
RAISE NOTICE '✅ ORDERS TABLE FIX COMPLETED!';
RAISE NOTICE '========================================';
RAISE NOTICE '';
RAISE NOTICE 'Fixed:';
RAISE NOTICE '1. ✅ Added total_amount column (frontend expects this)';
RAISE NOTICE '2. ✅ Added subtotal column';
RAISE NOTICE '3. ✅ Added shipping_fee column';
RAISE NOTICE '4. ✅ Added tax_amount column';
RAISE NOTICE '5. ✅ Migrated data from old columns to new';
RAISE NOTICE '6. ✅ Made old columns nullable for compatibility';
RAISE NOTICE '7. ✅ Created auto-sync trigger between total/total_amount';
RAISE NOTICE '';
RAISE NOTICE 'Result:';
RAISE NOTICE '- Frontend can insert using total_amount, subtotal, shipping_fee, tax_amount';
RAISE NOTICE '- Old "total" column is synced automatically via trigger';
RAISE NOTICE '- No more "null value in column total" errors!';
RAISE NOTICE '';
RAISE NOTICE 'Next: Try placing an order - it should work now!';
RAISE NOTICE '========================================';
