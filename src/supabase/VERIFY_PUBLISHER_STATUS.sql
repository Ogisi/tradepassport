-- ============================================================
-- VERIFY PUBLISHER STATUS - Safe verification query
-- ============================================================
-- Replace 'your@email.com' with your actual email
-- ============================================================

-- Simple check - just shows what columns exist for your user
SELECT * 
FROM users 
WHERE email = 'your@email.com'; -- ⚠️ REPLACE THIS WITH YOUR EMAIL

-- If you want to check all users (for admins)
-- SELECT id, email, 
--        COALESCE(is_book_seller, false) as is_publisher,
--        COALESCE(is_product_seller, false) as is_marketplace_seller
-- FROM users 
-- ORDER BY email;
