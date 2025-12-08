-- ========================================
-- DIAGNOSE DIGITAL PRODUCTS ISSUE
-- Comprehensive diagnostic to find why digital products aren't showing
-- ========================================

-- Step 1: Check if digital_products table exists
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'digital_products'
    ) THEN
        RAISE NOTICE '✅ digital_products table exists';
    ELSE
        RAISE EXCEPTION '❌ digital_products table does NOT exist! You need to create it first.';
    END IF;
END $$;

-- Step 2: Check table structure
RAISE NOTICE '';
RAISE NOTICE '========================================';
RAISE NOTICE 'TABLE STRUCTURE:';
RAISE NOTICE '========================================';

SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'digital_products'
ORDER BY ordinal_position;

-- Step 3: Check for publisher_id vs seller_id
DO $$
DECLARE
    has_publisher_id BOOLEAN;
    has_seller_id BOOLEAN;
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'FOREIGN KEY CHECK:';
    RAISE NOTICE '========================================';
    
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'digital_products' 
        AND column_name = 'publisher_id'
    ) INTO has_publisher_id;
    
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'digital_products' 
        AND column_name = 'seller_id'
    ) INTO has_seller_id;
    
    IF has_publisher_id THEN
        RAISE NOTICE '✅ publisher_id column EXISTS';
    ELSE
        RAISE NOTICE '❌ publisher_id column MISSING';
    END IF;
    
    IF has_seller_id THEN
        RAISE NOTICE '⚠️  seller_id column still exists (should be renamed to publisher_id)';
        RAISE NOTICE 'ACTION: Run COMPREHENSIVE_CRITICAL_FIX.sql to rename it';
    ELSE
        RAISE NOTICE '✅ seller_id column does not exist (correct)';
    END IF;
END $$;

-- Step 4: Check RLS policies
RAISE NOTICE '';
RAISE NOTICE '========================================';
RAISE NOTICE 'RLS POLICIES:';
RAISE NOTICE '========================================';

SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies
WHERE schemaname = 'public' 
AND tablename = 'digital_products';

-- Step 5: Count digital products by status
DO $$
DECLARE
    total_count INT;
    approved_count INT;
    pending_count INT;
    rejected_count INT;
    published_count INT;
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'DATA COUNTS:';
    RAISE NOTICE '========================================';
    
    SELECT COUNT(*) INTO total_count FROM public.digital_products;
    SELECT COUNT(*) INTO approved_count FROM public.digital_products WHERE status = 'approved';
    SELECT COUNT(*) INTO pending_count FROM public.digital_products WHERE status = 'pending';
    SELECT COUNT(*) INTO rejected_count FROM public.digital_products WHERE status = 'rejected';
    SELECT COUNT(*) INTO published_count FROM public.digital_products WHERE status = 'published';
    
    RAISE NOTICE 'Total Digital Products: %', total_count;
    RAISE NOTICE 'Status = approved: %', approved_count;
    RAISE NOTICE 'Status = pending: %', pending_count;
    RAISE NOTICE 'Status = rejected: %', rejected_count;
    RAISE NOTICE 'Status = published: % (should be 0, use approved instead)', published_count;
    
    IF total_count = 0 THEN
        RAISE NOTICE '';
        RAISE NOTICE '⚠️  NO DIGITAL PRODUCTS IN DATABASE';
        RAISE NOTICE 'Create some digital products first via the Publisher Dashboard';
    ELSIF approved_count = 0 THEN
        RAISE NOTICE '';
        RAISE NOTICE '⚠️  NO APPROVED DIGITAL PRODUCTS';
        RAISE NOTICE 'Run APPROVE_ALL_DIGITAL_PRODUCTS.sql to approve pending products';
    ELSE
        RAISE NOTICE '';
        RAISE NOTICE '✅ % approved products ready to display', approved_count;
    END IF;
END $$;

-- Step 6: Check publisher_id foreign key validity
DO $$
DECLARE
    invalid_refs INT;
    null_refs INT;
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'FOREIGN KEY INTEGRITY:';
    RAISE NOTICE '========================================';
    
    -- Check for NULL publisher_ids
    SELECT COUNT(*) INTO null_refs
    FROM public.digital_products
    WHERE publisher_id IS NULL;
    
    -- Check for invalid publisher_ids (don't reference existing users)
    SELECT COUNT(*) INTO invalid_refs
    FROM public.digital_products dp
    WHERE dp.publisher_id IS NOT NULL
    AND NOT EXISTS (
        SELECT 1 FROM public.users u WHERE u.id = dp.publisher_id
    );
    
    IF null_refs > 0 THEN
        RAISE NOTICE '⚠️  % digital products have NULL publisher_id', null_refs;
    ELSE
        RAISE NOTICE '✅ No NULL publisher_ids';
    END IF;
    
    IF invalid_refs > 0 THEN
        RAISE NOTICE '❌ % digital products have invalid publisher_id (user does not exist)', invalid_refs;
        RAISE NOTICE 'This will prevent the join with users table from working!';
    ELSE
        RAISE NOTICE '✅ All publisher_ids reference valid users';
    END IF;
END $$;

-- Step 7: Show sample products with publisher info (simulating frontend query)
RAISE NOTICE '';
RAISE NOTICE '========================================';
RAISE NOTICE 'SAMPLE QUERY (simulating frontend):';
RAISE NOTICE '========================================';

DO $$
DECLARE
    product RECORD;
    counter INT := 0;
BEGIN
    FOR product IN 
        SELECT 
            dp.id,
            dp.title,
            dp.product_type,
            dp.price,
            dp.status,
            dp.publisher_id,
            u.id as user_id,
            u.email as publisher_email,
            u.first_name,
            u.last_name
        FROM public.digital_products dp
        LEFT JOIN public.users u ON dp.publisher_id = u.id
        WHERE dp.status = 'approved'
        ORDER BY dp.created_at DESC
        LIMIT 5
    LOOP
        counter := counter + 1;
        RAISE NOTICE '%. "%"', counter, product.title;
        RAISE NOTICE '   Type: % | Price: $% | Status: %', 
            product.product_type, product.price, product.status;
        RAISE NOTICE '   Publisher ID: % | User ID: %', 
            product.publisher_id, product.user_id;
        RAISE NOTICE '   Publisher: % % (%)', 
            product.first_name, product.last_name, product.publisher_email;
        RAISE NOTICE '';
    END LOOP;
    
    IF counter = 0 THEN
        RAISE NOTICE '❌ No products returned by query';
        RAISE NOTICE '';
        RAISE NOTICE 'Possible reasons:';
        RAISE NOTICE '1. No approved products (check DATA COUNTS above)';
        RAISE NOTICE '2. RLS policy blocking SELECT (check RLS POLICIES above)';
        RAISE NOTICE '3. Invalid publisher_id references (check FOREIGN KEY INTEGRITY above)';
    ELSE
        RAISE NOTICE '✅ Query returned % products successfully', counter;
    END IF;
END $$;

-- Step 8: Test RLS as anonymous user
RAISE NOTICE '';
RAISE NOTICE '========================================';
RAISE NOTICE 'TESTING RLS (anonymous user):';
RAISE NOTICE '========================================';

SET ROLE anon;

DO $$
DECLARE
    visible_count INT;
BEGIN
    SELECT COUNT(*) INTO visible_count
    FROM public.digital_products
    WHERE status = 'approved';
    
    RAISE NOTICE 'Anonymous user can see % approved products', visible_count;
    
    IF visible_count = 0 THEN
        RAISE NOTICE '❌ RLS policy is blocking anonymous access to approved products!';
        RAISE NOTICE 'Run FIX_INFINITE_RECURSION_AND_DIGITAL_PRODUCTS.sql to fix policies';
    ELSE
        RAISE NOTICE '✅ RLS policy allows anonymous users to view approved products';
    END IF;
END $$;

RESET ROLE;

-- Final Summary
RAISE NOTICE '';
RAISE NOTICE '========================================';
RAISE NOTICE 'DIAGNOSTIC COMPLETE';
RAISE NOTICE '========================================';
RAISE NOTICE '';
RAISE NOTICE 'Next steps based on findings:';
RAISE NOTICE '1. If publisher_id is missing: Run COMPREHENSIVE_CRITICAL_FIX.sql';
RAISE NOTICE '2. If no approved products: Run APPROVE_ALL_DIGITAL_PRODUCTS.sql';
RAISE NOTICE '3. If RLS blocking access: Run FIX_INFINITE_RECURSION_AND_DIGITAL_PRODUCTS.sql';
RAISE NOTICE '4. If invalid publisher_ids: Fix the data or recreate products';
RAISE NOTICE '';
