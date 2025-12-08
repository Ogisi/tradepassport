-- ============================================
-- SAFE FIX FOR FOREIGN KEY VIOLATIONS
-- Conservative approach: Set invalid auth_id to NULL
-- ============================================
-- IMPORTANT: Run DIAGNOSE_FK_ISSUES.sql FIRST to understand the scope
-- BACKUP YOUR DATABASE before running this fix!
-- ============================================

-- Step 1: Show what will be fixed (DRY RUN - just showing the data)
SELECT 
    'STEP 1: These rows will have auth_id set to NULL' as action_description;

SELECT 
    id,
    auth_id,
    email,
    full_name,
    role,
    created_at,
    'Will set auth_id to NULL' AS planned_action
FROM public.users u
WHERE u.auth_id IS NOT NULL
    AND NOT EXISTS (
        SELECT 1 FROM public.users u2 WHERE u2.id = u.auth_id
    )
ORDER BY u.created_at DESC;

-- Step 2: Count how many rows will be affected
SELECT 
    'STEP 2: Summary of changes' as action_description;

SELECT 
    COUNT(*) as rows_to_be_updated,
    'auth_id will be set to NULL' as action
FROM public.users u
WHERE u.auth_id IS NOT NULL
    AND NOT EXISTS (
        SELECT 1 FROM public.users u2 WHERE u2.id = u.auth_id
    );

-- ============================================
-- ACTUAL FIX STARTS HERE
-- Uncomment the sections below ONE AT A TIME after reviewing
-- ============================================

-- Step 3: Set invalid auth_id values to NULL
-- This resolves the foreign key violation safely
-- UNCOMMENT TO RUN:
/*
UPDATE public.users
SET auth_id = NULL
WHERE auth_id IS NOT NULL
    AND NOT EXISTS (
        SELECT 1 FROM public.users u2 WHERE u2.id = auth_id
    );
*/

-- Step 4: Verify the fix
-- UNCOMMENT TO RUN AFTER STEP 3:
/*
SELECT 
    'VERIFICATION: Remaining FK violations' as check_description;

SELECT 
    COUNT(*) as remaining_violations
FROM public.users u
WHERE u.auth_id IS NOT NULL
    AND NOT EXISTS (
        SELECT 1 FROM public.users u2 WHERE u2.id = u.auth_id
    );

-- Should return 0 if successful
*/

-- ============================================
-- OPTIONAL: Clean up orphaned auth.users records
-- Only run this if you want to remove auth users that have no public.users record
-- ============================================

-- Step 5: Show orphaned auth.users records (DRY RUN)
-- UNCOMMENT TO VIEW:
/*
SELECT 
    'STEP 5: Orphaned auth.users that can be deleted' as action_description;

SELECT 
    au.id,
    au.email,
    au.created_at,
    'Can be deleted - no matching public.users record' AS status
FROM auth.users au
WHERE NOT EXISTS (
    SELECT 1 FROM public.users pu WHERE pu.id = au.id
)
ORDER BY au.created_at DESC;
*/

-- Step 6: Delete orphaned auth.users records
-- ONLY RUN THIS IF YOU'RE SURE YOU WANT TO REMOVE THESE AUTH RECORDS
-- UNCOMMENT TO RUN:
/*
DELETE FROM auth.users
WHERE id IN (
    SELECT au.id
    FROM auth.users au
    WHERE NOT EXISTS (
        SELECT 1 FROM public.users pu WHERE pu.id = au.id
    )
);
*/

-- ============================================
-- FINAL VERIFICATION AND HEALTH CHECK
-- ============================================

-- Step 7: Final integrity check
-- UNCOMMENT TO RUN:
/*
SELECT 
    '=== FINAL INTEGRITY CHECK ===' as section;

-- Check 1: No FK violations remain
SELECT 
    'FK Violations Check' as check_name,
    CASE 
        WHEN COUNT(*) = 0 THEN '✓ PASSED - No violations'
        ELSE '✗ FAILED - ' || COUNT(*) || ' violations remain'
    END as result
FROM public.users u
WHERE u.auth_id IS NOT NULL
    AND NOT EXISTS (
        SELECT 1 FROM public.users u2 WHERE u2.id = u.auth_id
    );

-- Check 2: Count users with valid auth_id
SELECT 
    'Valid References Check' as check_name,
    COUNT(*) || ' users have valid auth_id references' as result
FROM public.users u
WHERE u.auth_id IS NOT NULL
    AND EXISTS (
        SELECT 1 FROM public.users u2 WHERE u2.id = u.auth_id
    );

-- Check 3: Count users without auth_id
SELECT 
    'NULL auth_id Check' as check_name,
    COUNT(*) || ' users have NULL auth_id (normal)' as result
FROM public.users
WHERE auth_id IS NULL;

-- Check 4: Total user counts
SELECT 
    'User Counts' as check_name,
    'public.users: ' || (SELECT COUNT(*) FROM public.users) || 
    ' | auth.users: ' || (SELECT COUNT(*) FROM auth.users) as result;
*/

-- ============================================
-- UNDERSTANDING auth_id COLUMN
-- ============================================
/*
The auth_id column in public.users is a self-referential foreign key.
It's meant to link a user record to another user record in the same table.

NORMAL USAGE:
- Most users will have auth_id = NULL (this is fine)
- Some special cases might have auth_id pointing to another user's ID

THE PROBLEM:
- Some auth_id values point to user IDs that don't exist
- This violates the foreign key constraint
- This prevents any UPDATE/INSERT operations on these rows

THE FIX:
- Set invalid auth_id values to NULL
- This maintains referential integrity
- Your application should handle NULL auth_id gracefully

AFTER THIS FIX:
- You may need to reconsider if auth_id is actually needed
- If it's not used by your application, you might want to:
  1. Keep it as-is (with NULL values for most users)
  2. Remove the column entirely if it's not needed
  3. Redefine its purpose and populate it correctly
*/
