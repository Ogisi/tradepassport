-- =====================================================
-- DIAGNOSE REVIEWS SUBMISSION ISSUE
-- =====================================================
-- Run this to understand why reviews aren't saving

-- 1. Check if reviews table exists
SELECT 
    table_name,
    table_type
FROM information_schema.tables
WHERE table_schema = 'public' 
AND table_name LIKE '%review%';

-- 2. Check reviews table structure
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'reviews'
ORDER BY ordinal_position;

-- 3. Check RLS is enabled
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables
WHERE schemaname = 'public' 
AND tablename = 'reviews';

-- 4. Check existing RLS policies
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
AND tablename = 'reviews';

-- 5. Check foreign key constraints
SELECT
    tc.constraint_name,
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
AND tc.table_name = 'reviews';

-- 6. Check if there are any reviews
SELECT COUNT(*) as total_reviews FROM public.reviews;

-- 7. Check recent reviews with user info
SELECT 
    r.id,
    r.user_id,
    r.product_id,
    r.digital_product_id,
    r.rating,
    LEFT(r.comment, 50) as comment_preview,
    r.created_at,
    u.email as user_email,
    u.first_name,
    u.last_name,
    COALESCE(p.name, dp.title) as product_name
FROM public.reviews r
LEFT JOIN public.users u ON r.user_id = u.id
LEFT JOIN public.products p ON r.product_id = p.id
LEFT JOIN public.digital_products dp ON r.digital_product_id = dp.id
ORDER BY r.created_at DESC
LIMIT 10;

-- 8. Check if users table has required columns
SELECT 
    column_name, 
    data_type
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'users'
AND column_name IN ('id', 'email', 'first_name', 'last_name')
ORDER BY ordinal_position;

-- 9. Test if we can select from reviews (should work)
-- This simulates what the frontend does
SELECT 
    r.*,
    u.first_name,
    u.last_name,
    u.email
FROM public.reviews r
LEFT JOIN public.users u ON r.user_id = u.id
LIMIT 1;

-- 10. Check products table for testing
SELECT 
    id,
    name,
    seller_id,
    status
FROM public.products
WHERE status = 'approved'
LIMIT 5;
