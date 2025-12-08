-- ========================================
-- APPROVE ALL PENDING DIGITAL PRODUCTS
-- Use this to quickly approve all digital products for testing
-- ========================================

-- Show current status
DO $$
DECLARE
    approved_count INT;
    pending_count INT;
    rejected_count INT;
    total_count INT;
BEGIN
    SELECT COUNT(*) INTO total_count FROM public.digital_products;
    SELECT COUNT(*) INTO approved_count FROM public.digital_products WHERE status = 'approved';
    SELECT COUNT(*) INTO pending_count FROM public.digital_products WHERE status = 'pending';
    SELECT COUNT(*) INTO rejected_count FROM public.digital_products WHERE status = 'rejected';
    
    RAISE NOTICE '========================================';
    RAISE NOTICE 'BEFORE APPROVAL:';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Total Digital Products: %', total_count;
    RAISE NOTICE 'Approved: %', approved_count;
    RAISE NOTICE 'Pending: %', pending_count;
    RAISE NOTICE 'Rejected: %', rejected_count;
    RAISE NOTICE '========================================';
END $$;

-- Approve all pending digital products
UPDATE public.digital_products
SET 
    status = 'approved',
    approved_at = NOW(),
    updated_at = NOW()
WHERE status = 'pending';

-- Also approve any that might have 'published' status (old data)
UPDATE public.digital_products
SET 
    status = 'approved',
    approved_at = NOW(),
    updated_at = NOW()
WHERE status = 'published';

-- Show results
DO $$
DECLARE
    approved_count INT;
    pending_count INT;
    total_count INT;
    rows_updated INT;
BEGIN
    GET DIAGNOSTICS rows_updated = ROW_COUNT;
    
    SELECT COUNT(*) INTO total_count FROM public.digital_products;
    SELECT COUNT(*) INTO approved_count FROM public.digital_products WHERE status = 'approved';
    SELECT COUNT(*) INTO pending_count FROM public.digital_products WHERE status = 'pending';
    
    RAISE NOTICE '';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'AFTER APPROVAL:';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Total Digital Products: %', total_count;
    RAISE NOTICE 'Approved: %', approved_count;
    RAISE NOTICE 'Pending: %', pending_count;
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ Successfully approved % digital products', rows_updated;
    RAISE NOTICE '========================================';
    
    IF approved_count > 0 THEN
        RAISE NOTICE '';
        RAISE NOTICE '🎉 Digital products are now visible in the marketplace!';
        RAISE NOTICE '';
    END IF;
END $$;

-- List all approved digital products
DO $$
DECLARE
    product RECORD;
    counter INT := 0;
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'APPROVED DIGITAL PRODUCTS:';
    RAISE NOTICE '========================================';
    
    FOR product IN 
        SELECT 
            dp.id,
            dp.title,
            dp.product_type,
            dp.price,
            dp.status,
            u.email as publisher_email,
            CONCAT(u.first_name, ' ', u.last_name) as publisher_name
        FROM public.digital_products dp
        LEFT JOIN public.users u ON dp.publisher_id = u.id
        WHERE dp.status = 'approved'
        ORDER BY dp.created_at DESC
    LOOP
        counter := counter + 1;
        RAISE NOTICE '%. % - % ($%) - Publisher: % (%)',
            counter,
            product.title,
            product.product_type,
            product.price,
            product.publisher_name,
            product.publisher_email;
    END LOOP;
    
    IF counter = 0 THEN
        RAISE NOTICE '⚠️  No approved digital products found';
        RAISE NOTICE 'This might mean:';
        RAISE NOTICE '1. No digital products exist in the database';
        RAISE NOTICE '2. The publisher_id references are invalid';
    END IF;
    
    RAISE NOTICE '========================================';
END $$;
