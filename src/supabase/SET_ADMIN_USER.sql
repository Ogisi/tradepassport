-- ===================================
-- SET ADMIN USER
-- ===================================
-- This script checks and sets the is_admin flag for admin users
-- Run this in your Supabase SQL Editor

-- Step 1: Check current admin status
SELECT 
    id,
    email,
    is_admin,
    role,
    created_at
FROM public.users
WHERE email = 'tradepassport1@gmail.com'
ORDER BY created_at DESC
LIMIT 1;

-- Step 2: Set is_admin = true for the admin user
UPDATE public.users
SET is_admin = true
WHERE email = 'tradepassport1@gmail.com';

-- Step 3: Verify the update
SELECT 
    id,
    email,
    is_admin,
    role,
    created_at,
    'Admin flag set successfully!' as status
FROM public.users
WHERE email = 'tradepassport1@gmail.com'
AND is_admin = true;

-- Step 4: Show all users with admin access (for verification)
SELECT 
    id,
    email,
    is_admin,
    role,
    created_at
FROM public.users
WHERE is_admin = true
ORDER BY created_at DESC;

-- Success message
DO $$
BEGIN
    RAISE NOTICE '✅ Admin user configured successfully!';
    RAISE NOTICE 'User: tradepassport1@gmail.com';
    RAISE NOTICE 'is_admin flag set to TRUE';
END $$;
