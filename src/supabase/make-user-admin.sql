-- Make a user an admin in TradePassport
-- Run this in your Supabase SQL Editor

-- ===================================
-- METHOD 1: Make admin by EMAIL
-- ===================================
-- Replace 'your-email@example.com' with your actual email address

UPDATE public.users 
SET is_admin = true
WHERE email = 'your-email@example.com';

-- ===================================
-- METHOD 2: Make admin by USER ID
-- ===================================
-- If you know your user ID, uncomment and use this:
-- UPDATE public.users 
-- SET is_admin = true
-- WHERE id = 'your-user-id-here';

-- ===================================
-- METHOD 3: Make the first user admin (if only one user exists)
-- ===================================
-- Uncomment this to make the first registered user an admin:
-- UPDATE public.users 
-- SET is_admin = true
-- WHERE id = (SELECT id FROM public.users ORDER BY created_at ASC LIMIT 1);

-- ===================================
-- VERIFY: Check admin status
-- ===================================
-- Run this to see all admin users:
SELECT 
  id,
  email,
  first_name,
  last_name,
  is_admin,
  is_product_seller,
  is_book_seller,
  created_at
FROM public.users
WHERE is_admin = true;

-- ===================================
-- DEBUG: See all users
-- ===================================
-- Uncomment to see all users and their admin status:
-- SELECT 
--   id,
--   email,
--   first_name,
--   last_name,
--   is_admin,
--   created_at
-- FROM public.users
-- ORDER BY created_at DESC;
