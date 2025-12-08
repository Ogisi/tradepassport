-- Quick diagnostic script to check user status
-- Run this to debug dashboard access issues
-- Replace 'your@email.com' with your actual email

-- Check 1: View your user record
SELECT 
    id,
    auth_id,
    email,
    first_name,
    last_name,
    is_product_seller,
    is_book_seller,
    is_admin,
    created_at,
    updated_at
FROM public.users 
WHERE email = 'your@email.com';

-- Check 2: Verify RLS policies on users table
SELECT 
    tablename,
    policyname,
    permissive,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'users'
ORDER BY policyname;

-- Check 3: Test if you can read your own data (simulates what the app does)
-- This will show you exactly what the app sees
SET ROLE authenticated;
-- Note: You need to actually test this from the app, but this shows the policies

-- Check 4: Verify column exists
SELECT 
    column_name, 
    data_type,
    column_default,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'users' 
  AND table_schema = 'public'
  AND column_name IN ('is_book_seller', 'is_product_seller', 'auth_id')
ORDER BY column_name;

-- Check 5: Count sellers
SELECT 
    COUNT(*) FILTER (WHERE is_product_seller = true) as marketplace_sellers,
    COUNT(*) FILTER (WHERE is_book_seller = true) as digital_publishers,
    COUNT(*) FILTER (WHERE is_product_seller = true AND is_book_seller = true) as both_roles,
    COUNT(*) as total_users
FROM public.users;

-- Expected Results:
-- ================
-- Check 1: Should show your email with is_book_seller = true
-- Check 2: Should show policies for SELECT, INSERT, UPDATE, DELETE
-- Check 4: Should show all three columns exist as BOOLEAN
-- Check 5: Should show at least 1 digital publisher (you!)
