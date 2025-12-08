-- ===================================
-- COMPREHENSIVE ADMIN DIAGNOSTICS
-- ===================================
-- This script checks all aspects of the admin approval system
-- Run this in your Supabase SQL Editor

-- ========================================
-- PART 1: CHECK ADMIN USER
-- ========================================

-- Check if admin user exists and has is_admin flag
SELECT 
    '=== ADMIN USER CHECK ===' as section,
    id,
    email,
    is_admin,
    role,
    created_at,
    CASE 
        WHEN is_admin = true THEN '✅ Admin flag is SET'
        ELSE '❌ Admin flag is NOT SET - Run SET_ADMIN_USER.sql'
    END as admin_status
FROM public.users
WHERE email = 'tradepassport1@gmail.com'
ORDER BY created_at DESC
LIMIT 1;

-- ========================================
-- PART 2: CHECK RLS POLICIES
-- ========================================

-- Check if admin update policies exist for products
SELECT 
    '=== PRODUCTS RLS POLICIES ===' as section,
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    CASE 
        WHEN policyname LIKE '%admin%' THEN '✅ Admin policy exists'
        ELSE 'Regular policy'
    END as policy_type
FROM pg_policies
WHERE tablename = 'products'
ORDER BY policyname;

-- Check if admin update policies exist for digital_products
SELECT 
    '=== DIGITAL PRODUCTS RLS POLICIES ===' as section,
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    CASE 
        WHEN policyname LIKE '%admin%' THEN '✅ Admin policy exists'
        ELSE 'Regular policy'
    END as policy_type
FROM pg_policies
WHERE tablename = 'digital_products'
ORDER BY policyname;

-- ========================================
-- PART 3: CHECK PENDING PRODUCTS
-- ========================================

-- Count pending marketplace products
SELECT 
    '=== PENDING MARKETPLACE PRODUCTS ===' as section,
    COUNT(*) as total_pending,
    CASE 
        WHEN COUNT(*) > 0 THEN '✅ Pending products found'
        ELSE '⚠️ No pending products'
    END as status
FROM public.products
WHERE status = 'pending';

-- Show pending marketplace products details
SELECT 
    '=== PENDING MARKETPLACE DETAILS ===' as section,
    id,
    name,
    status,
    seller_id,
    created_at
FROM public.products
WHERE status = 'pending'
ORDER BY created_at DESC
LIMIT 5;

-- Count pending digital products
SELECT 
    '=== PENDING DIGITAL PRODUCTS ===' as section,
    COUNT(*) as total_pending,
    CASE 
        WHEN COUNT(*) > 0 THEN '✅ Pending products found'
        ELSE '⚠️ No pending products'
    END as status
FROM public.digital_products
WHERE status = 'pending';

-- Show pending digital products details
SELECT 
    '=== PENDING DIGITAL DETAILS ===' as section,
    id,
    title,
    status,
    publisher_id,
    created_at
FROM public.digital_products
WHERE status = 'pending'
ORDER BY created_at DESC
LIMIT 5;

-- ========================================
-- PART 4: TEST ADMIN PERMISSIONS
-- ========================================

-- Simulate what auth.uid() would return (you need to know your admin user's ID)
-- Get admin user ID first
DO $$
DECLARE
    admin_user_id UUID;
    admin_email TEXT := 'tradepassport1@gmail.com';
    has_admin_flag BOOLEAN;
    admin_policy_exists BOOLEAN;
BEGIN
    -- Get admin user details
    SELECT id, is_admin INTO admin_user_id, has_admin_flag
    FROM public.users
    WHERE email = admin_email
    LIMIT 1;
    
    -- Check if admin policy exists
    SELECT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'products' 
        AND policyname LIKE '%admin%'
    ) INTO admin_policy_exists;
    
    RAISE NOTICE '========================================';
    RAISE NOTICE 'ADMIN DIAGNOSTICS SUMMARY';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Admin Email: %', admin_email;
    RAISE NOTICE 'Admin User ID: %', COALESCE(admin_user_id::TEXT, 'NOT FOUND');
    RAISE NOTICE 'Has is_admin flag: %', COALESCE(has_admin_flag::TEXT, 'FALSE');
    RAISE NOTICE 'Admin RLS policy exists: %', admin_policy_exists;
    RAISE NOTICE '========================================';
    
    IF admin_user_id IS NULL THEN
        RAISE NOTICE '❌ PROBLEM: Admin user not found in database!';
    ELSIF has_admin_flag = false OR has_admin_flag IS NULL THEN
        RAISE NOTICE '❌ PROBLEM: is_admin flag is NOT SET!';
        RAISE NOTICE '   FIX: Run SET_ADMIN_USER.sql';
    ELSIF admin_policy_exists = false THEN
        RAISE NOTICE '❌ PROBLEM: Admin RLS policy does not exist!';
        RAISE NOTICE '   FIX: Run FIX_ADMIN_APPROVAL_RLS.sql';
    ELSE
        RAISE NOTICE '✅ All checks passed! Admin should be able to approve products.';
        RAISE NOTICE '   If still not working, check that frontend is using correct auth token.';
    END IF;
    RAISE NOTICE '========================================';
END $$;

-- ========================================
-- PART 5: VERIFICATION DOCUMENTS CHECK
-- ========================================

-- Check if verification documents table exists
SELECT 
    '=== VERIFICATION DOCUMENTS TABLE ===' as section,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name = 'seller_verification_documents'
        ) THEN '✅ Table exists'
        ELSE '❌ Table does NOT exist - Run CREATE_VERIFICATION_DOCUMENTS_TABLE.sql'
    END as table_status;
