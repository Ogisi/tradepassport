-- ============================================
-- FRESH START: Complete User Cleanup & Reset
-- ============================================
-- WARNING: This will DELETE ALL USER DATA
-- Only use in development or if you're sure you want to start fresh
-- ============================================

-- STEP 1: Show what will be deleted (DRY RUN)
SELECT 'USERS TO BE DELETED' as info;

SELECT 
    'public.users' as table_name,
    COUNT(*) as total_users,
    array_agg(email ORDER BY created_at DESC) FILTER (WHERE email IS NOT NULL) as sample_emails
FROM public.users;

SELECT 
    'auth.users' as table_name,
    COUNT(*) as total_users,
    array_agg(email ORDER BY created_at DESC) as sample_emails
FROM auth.users;

-- STEP 2: Delete all related data first (to avoid FK constraints)
-- Uncomment to execute

/*
-- Delete seller profiles
DELETE FROM public.seller_profiles;

-- Delete user addresses
DELETE FROM public.user_addresses;

-- Delete orders (and related items will cascade)
DELETE FROM public.orders;

-- Delete cart items
DELETE FROM public.cart_items;

-- Delete digital products
DELETE FROM public.digital_products;

-- Delete products
DELETE FROM public.products;

-- Delete categories
DELETE FROM public.categories;

-- Delete any other user-related data
DELETE FROM public.reviews;
DELETE FROM public.wishlists;
*/

-- STEP 3: Delete all users from public.users
-- Uncomment to execute

/*
DELETE FROM public.users;
*/

-- STEP 4: Delete all users from auth.users
-- This is the critical step - removes auth records
-- Uncomment to execute

/*
DELETE FROM auth.users;
*/

-- STEP 5: Reset sequences (optional - gives you clean IDs starting from 1)
-- Uncomment to execute

/*
-- Note: Only reset sequences for tables that use SERIAL/BIGSERIAL
-- The users table uses UUID so no sequence to reset
*/

-- STEP 6: Verify everything is clean
-- Uncomment to run after deletion

/*
SELECT 'VERIFICATION - ALL SHOULD BE 0' as info;

SELECT 'public.users' as table_name, COUNT(*) as remaining_count FROM public.users
UNION ALL
SELECT 'auth.users' as table_name, COUNT(*) as remaining_count FROM auth.users
UNION ALL
SELECT 'public.products' as table_name, COUNT(*) as remaining_count FROM public.products
UNION ALL
SELECT 'public.orders' as table_name, COUNT(*) as remaining_count FROM public.orders
UNION ALL
SELECT 'public.cart_items' as table_name, COUNT(*) as remaining_count FROM public.cart_items
UNION ALL
SELECT 'public.seller_profiles' as table_name, COUNT(*) as remaining_count FROM public.seller_profiles;
*/

-- ============================================
-- ALTERNATIVE: SAFER APPROACH
-- Delete only orphaned/duplicate users
-- ============================================

/*
-- Find and delete users in auth.users but NOT in public.users
DELETE FROM auth.users
WHERE id IN (
    SELECT au.id
    FROM auth.users au
    WHERE NOT EXISTS (
        SELECT 1 FROM public.users pu WHERE pu.id = au.id
    )
);

-- Find and delete users in public.users but NOT in auth.users
DELETE FROM public.users
WHERE id IN (
    SELECT pu.id
    FROM public.users pu
    WHERE NOT EXISTS (
        SELECT 1 FROM auth.users au WHERE au.id = pu.id
    )
);

-- Find and delete duplicate emails (keep only the newest)
WITH duplicates AS (
    SELECT 
        email,
        id,
        ROW_NUMBER() OVER (PARTITION BY email ORDER BY created_at DESC) as rn
    FROM auth.users
)
DELETE FROM auth.users
WHERE id IN (
    SELECT id FROM duplicates WHERE rn > 1
);
*/

-- ============================================
-- INSTRUCTIONS
-- ============================================
/*
HOW TO USE THIS FILE:

1. REVIEW FIRST:
   - Run the DRY RUN section (STEP 1) to see what will be deleted
   - Make sure you're okay losing this data

2. CHOOSE YOUR APPROACH:
   
   Option A - COMPLETE WIPE (Start completely fresh):
   - Uncomment STEP 2, 3, 4
   - This deletes EVERYTHING
   - Best for development or complete reset
   
   Option B - CLEAN ORPHANS (Keep valid data):
   - Uncomment the ALTERNATIVE section
   - This only removes problematic records
   - Best if you have some good data to keep

3. EXECUTE:
   - Copy the uncommented SQL
   - Run in Supabase SQL Editor
   - One section at a time for safety

4. VERIFY:
   - Uncomment and run STEP 6
   - All counts should be 0 (for Option A)
   - Or check that duplicates are gone (for Option B)

5. TEST SIGNUP:
   - Try creating a new account
   - Should work without "email already exists" error
*/
