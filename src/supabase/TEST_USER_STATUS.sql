-- ============================================================
-- TEST USER STATUS - Quick check for publisher access
-- ============================================================
-- Replace 'your@email.com' with your email to test
-- ============================================================

-- Check your current status
SELECT 
    email,
    id,
    auth_id,
    is_book_seller,
    is_product_seller,
    CASE 
        WHEN is_book_seller = true AND is_product_seller = true THEN '✅ BOTH ROLES - Should see tabbed dashboard'
        WHEN is_book_seller = true AND (is_product_seller = false OR is_product_seller IS NULL) THEN '✅ PUBLISHER ONLY - Should see BookSellerDashboard'
        WHEN (is_book_seller = false OR is_book_seller IS NULL) AND is_product_seller = true THEN '✅ SELLER ONLY - Should see SellerDashboard'
        ELSE '❌ NO ROLES - Should see AccountPage'
    END as expected_behavior
FROM users 
WHERE email = 'your@email.com'; -- ⚠️ REPLACE THIS

-- If you want to manually set yourself as publisher:
-- UPDATE users SET is_book_seller = true WHERE email = 'your@email.com';

-- If you want to manually set yourself as both:
-- UPDATE users SET is_book_seller = true, is_product_seller = true WHERE email = 'your@email.com';

-- If you want to reset:
-- UPDATE users SET is_book_seller = false, is_product_seller = false WHERE email = 'your@email.com';
