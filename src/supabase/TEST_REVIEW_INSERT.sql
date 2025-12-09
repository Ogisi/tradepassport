-- =====================================================
-- TEST REVIEW INSERTION
-- =====================================================
-- This script tests if we can insert a review manually
-- to verify the table structure and policies work

-- First, let's get a valid user_id and product_id for testing
-- (Replace these with actual IDs from your database)

-- Get a sample user
SELECT id, email, first_name, last_name 
FROM public.users 
LIMIT 1;

-- Get a sample product
SELECT id, name, seller_id, status
FROM public.products
WHERE status = 'approved'
LIMIT 1;

-- IMPORTANT: Replace the UUIDs below with actual values from the queries above
-- Then run this insert to test

-- Test insert (uncomment and replace UUIDs after running queries above)
/*
INSERT INTO public.reviews (
    user_id,
    product_id,
    rating,
    comment,
    created_at,
    updated_at
) VALUES (
    'YOUR_USER_ID_HERE'::uuid,
    'YOUR_PRODUCT_ID_HERE'::uuid,
    5,
    'This is a test review to verify the reviews table is working correctly.',
    NOW(),
    NOW()
);
*/

-- After inserting, verify the review was created
SELECT 
    r.id,
    r.user_id,
    r.product_id,
    r.rating,
    r.comment,
    r.created_at,
    u.email as user_email,
    u.first_name,
    u.last_name,
    p.name as product_name
FROM public.reviews r
LEFT JOIN public.users u ON r.user_id = u.id
LEFT JOIN public.products p ON r.product_id = p.id
ORDER BY r.created_at DESC
LIMIT 1;

-- Clean up test review if needed (uncomment to delete)
/*
DELETE FROM public.reviews 
WHERE comment LIKE '%test review to verify%';
*/
