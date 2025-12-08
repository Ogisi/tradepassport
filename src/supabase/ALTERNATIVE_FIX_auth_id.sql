-- ============================================
-- ALTERNATIVE FIX: Remove auth_id column entirely
-- Use this if auth_id is NOT needed for your application
-- ============================================
-- This is a more aggressive approach that removes the problematic column
-- Only use this if you've confirmed auth_id serves no purpose in your app
-- ============================================

-- Step 1: Understand what auth_id is currently used for
SELECT 
    '=== ANALYZING auth_id USAGE ===' as section;

-- How many users have auth_id set?
SELECT 
    'Users with auth_id set' as metric,
    COUNT(*) as count,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM public.users), 2) as percentage
FROM public.users
WHERE auth_id IS NOT NULL;

-- Are there any valid references?
SELECT 
    'Users with VALID auth_id' as metric,
    COUNT(*) as count
FROM public.users u
WHERE u.auth_id IS NOT NULL
    AND EXISTS (SELECT 1 FROM public.users u2 WHERE u2.id = u.auth_id);

-- ============================================
-- OPTION A: Drop the foreign key constraint only
-- Keep the column but remove the constraint
-- ============================================

-- Step 2A: Drop the foreign key constraint
-- UNCOMMENT TO RUN:
/*
-- First, find the exact constraint name
SELECT constraint_name 
FROM information_schema.table_constraints 
WHERE table_name = 'users' 
    AND table_schema = 'public'
    AND constraint_type = 'FOREIGN KEY'
    AND constraint_name LIKE '%auth_id%';

-- Then drop it (replace 'constraint_name' with actual name from above)
-- ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_auth_id_fkey;
*/

-- ============================================
-- OPTION B: Remove the auth_id column entirely
-- This permanently removes the column and all its data
-- ============================================

-- Step 2B: Backup the auth_id data first (just in case)
-- UNCOMMENT TO RUN:
/*
CREATE TABLE IF NOT EXISTS public.users_auth_id_backup AS
SELECT id, auth_id, email, created_at
FROM public.users
WHERE auth_id IS NOT NULL;

SELECT 
    'Backup created' as status,
    COUNT(*) || ' records backed up to users_auth_id_backup table' as message
FROM public.users_auth_id_backup;
*/

-- Step 3: Drop the auth_id column
-- UNCOMMENT TO RUN:
/*
ALTER TABLE public.users DROP COLUMN IF EXISTS auth_id;

SELECT 'auth_id column dropped successfully' as status;
*/

-- Step 4: Verify the column is gone
-- UNCOMMENT TO RUN:
/*
SELECT 
    column_name,
    data_type
FROM information_schema.columns
WHERE table_name = 'users'
    AND table_schema = 'public'
ORDER BY ordinal_position;
*/

-- ============================================
-- OPTION C: Redefine auth_id purpose properly
-- If auth_id should reference auth.users.id instead
-- ============================================

-- Step 2C: Change auth_id to reference auth.users.id instead of self-reference
-- UNCOMMENT TO RUN:
/*
-- First drop the existing foreign key
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_auth_id_fkey;

-- Set auth_id to match id (assuming each user's auth_id should be their own auth id)
UPDATE public.users
SET auth_id = id
WHERE auth_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM auth.users au WHERE au.id = auth_id
);

-- Create new foreign key to auth.users
ALTER TABLE public.users
ADD CONSTRAINT users_auth_id_fkey 
FOREIGN KEY (auth_id) 
REFERENCES auth.users(id) 
ON DELETE CASCADE;

-- Make it NOT NULL if every user should have an auth_id
-- ALTER TABLE public.users ALTER COLUMN auth_id SET NOT NULL;
*/

-- ============================================
-- RECOMMENDED APPROACH
-- ============================================
/*
Based on your application structure, I recommend:

1. IF auth_id was meant to link to auth.users:
   - Use OPTION C above
   - Set auth_id = id for all users (linking to their own auth record)
   - Add FK constraint to auth.users.id

2. IF auth_id was meant for user relationships (referrals, parent accounts):
   - Use the conservative fix in FIX_FK_VIOLATIONS.sql
   - Keep the column but set invalid references to NULL
   - Properly populate it when you add this feature

3. IF auth_id serves no purpose:
   - Use OPTION B above
   - Drop the column entirely
   - Simplify your schema

FOR YOUR TRADEPASSPORT APP:
Looking at your description, auth_id doesn't seem to be part of your core features
(authentication, shopping cart, seller dashboards, products, etc.)

My recommendation: USE OPTION B - Drop the column entirely
This is the cleanest solution if the column isn't being used.
*/

-- ============================================
-- EMERGENCY ROLLBACK
-- If you need to restore the backup
-- ============================================
/*
-- Only works if you created the backup in Step 2B
UPDATE public.users u
SET auth_id = b.auth_id
FROM public.users_auth_id_backup b
WHERE u.id = b.id;

-- Drop the backup table when no longer needed
-- DROP TABLE IF EXISTS public.users_auth_id_backup;
*/
