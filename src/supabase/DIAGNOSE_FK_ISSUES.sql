-- ============================================
-- DIAGNOSTIC QUERIES FOR FOREIGN KEY ISSUES
-- Run these queries FIRST to understand the problem
-- ============================================

-- 1. Check the current foreign key constraint on auth_id
SELECT
    tc.table_schema, 
    tc.constraint_name, 
    tc.table_name, 
    kcu.column_name,
    ccu.table_schema AS foreign_table_schema,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name 
FROM 
    information_schema.table_constraints AS tc 
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
      AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
    AND tc.table_name='users'
    AND kcu.column_name = 'auth_id';

-- 2. Find all rows with auth_id that DON'T reference existing users.id
-- These are the PROBLEMATIC rows
SELECT 
    u.id,
    u.auth_id,
    u.email,
    u.full_name,
    u.role,
    u.created_at,
    'auth_id references non-existent user' AS issue
FROM public.users u
WHERE u.auth_id IS NOT NULL
    AND NOT EXISTS (
        SELECT 1 FROM public.users u2 WHERE u2.id = u.auth_id
    )
ORDER BY u.created_at DESC;

-- 3. Count of problematic rows
SELECT 
    COUNT(*) as problematic_rows_count,
    COUNT(DISTINCT auth_id) as distinct_bad_auth_ids
FROM public.users u
WHERE u.auth_id IS NOT NULL
    AND NOT EXISTS (
        SELECT 1 FROM public.users u2 WHERE u2.id = u.auth_id
    );

-- 4. List all distinct problematic auth_id values
SELECT DISTINCT 
    u.auth_id,
    COUNT(*) as rows_with_this_auth_id
FROM public.users u
WHERE u.auth_id IS NOT NULL
    AND NOT EXISTS (
        SELECT 1 FROM public.users u2 WHERE u2.id = u.auth_id
    )
GROUP BY u.auth_id
ORDER BY rows_with_this_auth_id DESC;

-- 5. Check for circular references (A.auth_id = B.id AND B.auth_id = A.id)
SELECT 
    u1.id as user1_id,
    u1.email as user1_email,
    u1.auth_id as user1_auth_id,
    u2.id as user2_id,
    u2.email as user2_email,
    u2.auth_id as user2_auth_id,
    'CIRCULAR REFERENCE' as issue
FROM public.users u1
JOIN public.users u2 ON u1.auth_id = u2.id AND u2.auth_id = u1.id
WHERE u1.id < u2.id; -- Avoid duplicates

-- 6. Check auth.users for orphaned records (auth.users with no matching public.users)
SELECT 
    au.id,
    au.email,
    au.created_at,
    'orphaned in auth.users' AS issue
FROM auth.users au
WHERE NOT EXISTS (
    SELECT 1 FROM public.users pu WHERE pu.id = au.id
)
ORDER BY au.created_at DESC;

-- 7. Count total users in both tables
SELECT 
    'public.users' as table_name,
    COUNT(*) as total_rows,
    COUNT(CASE WHEN auth_id IS NOT NULL THEN 1 END) as rows_with_auth_id,
    COUNT(CASE WHEN auth_id IS NULL THEN 1 END) as rows_without_auth_id
FROM public.users
UNION ALL
SELECT 
    'auth.users' as table_name,
    COUNT(*) as total_rows,
    NULL as rows_with_auth_id,
    NULL as rows_without_auth_id
FROM auth.users;

-- 8. Check for any triggers on public.users table
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement,
    action_timing
FROM information_schema.triggers
WHERE event_object_table = 'users'
    AND event_object_schema = 'public'
ORDER BY trigger_name;

-- 9. Sample of good rows (auth_id properly references existing user)
SELECT 
    u.id,
    u.auth_id,
    u.email,
    u.full_name,
    u.role,
    'VALID reference' AS status
FROM public.users u
WHERE u.auth_id IS NOT NULL
    AND EXISTS (
        SELECT 1 FROM public.users u2 WHERE u2.id = u.auth_id
    )
LIMIT 10;

-- 10. Check if there are any rows where auth_id = id (self-referencing)
SELECT 
    id,
    auth_id,
    email,
    'SELF-REFERENCING (auth_id = id)' AS issue
FROM public.users
WHERE auth_id = id;

-- ============================================
-- ANALYSIS SUMMARY
-- Run this last to get a comprehensive overview
-- ============================================
SELECT 
    'TOTAL USERS' as metric,
    COUNT(*)::text as value
FROM public.users
UNION ALL
SELECT 
    'Users with auth_id set' as metric,
    COUNT(*)::text as value
FROM public.users
WHERE auth_id IS NOT NULL
UNION ALL
SELECT 
    'Users with VALID auth_id' as metric,
    COUNT(*)::text as value
FROM public.users u
WHERE u.auth_id IS NOT NULL
    AND EXISTS (SELECT 1 FROM public.users u2 WHERE u2.id = u.auth_id)
UNION ALL
SELECT 
    'Users with INVALID auth_id (FK VIOLATIONS)' as metric,
    COUNT(*)::text as value
FROM public.users u
WHERE u.auth_id IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM public.users u2 WHERE u2.id = u.auth_id)
UNION ALL
SELECT 
    'Orphaned auth.users records' as metric,
    COUNT(*)::text as value
FROM auth.users au
WHERE NOT EXISTS (SELECT 1 FROM public.users pu WHERE pu.id = au.id);
