-- ============================================
-- DIAGNOSE SIGNUP ERROR
-- ============================================
-- This will help us understand why signup is failing
-- ============================================

-- CHECK 1: Does the users table exist?
SELECT 
    'USERS TABLE CHECK' as check_name,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.tables 
            WHERE table_schema = 'public' AND table_name = 'users'
        ) THEN '✅ Table exists'
        ELSE '❌ Table MISSING - This is the problem!'
    END as status;

-- CHECK 2: What columns does the users table have?
SELECT 
    'USERS TABLE COLUMNS' as check_name,
    string_agg(column_name || ' (' || data_type || ')', ', ' ORDER BY ordinal_position) as columns
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'users';

-- CHECK 3: Does the trigger function exist?
SELECT 
    'TRIGGER FUNCTION CHECK' as check_name,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM pg_proc p
            JOIN pg_namespace n ON p.pronamespace = n.oid
            WHERE n.nspname = 'public' AND p.proname = 'handle_new_user'
        ) THEN '✅ Function exists'
        ELSE '❌ Function MISSING'
    END as status;

-- CHECK 4: Does the trigger exist on auth.users?
SELECT 
    'TRIGGER CHECK' as check_name,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.triggers
            WHERE trigger_name = 'on_auth_user_created'
            AND event_object_table = 'users'
            AND event_object_schema = 'auth'
        ) THEN '✅ Trigger exists'
        ELSE '❌ Trigger MISSING'
    END as status;

-- CHECK 5: What RLS policies exist on users?
SELECT 
    'RLS POLICIES ON USERS' as check_name,
    COUNT(*) as policy_count,
    string_agg(policyname, ', ') as policies
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'users';

-- CHECK 6: Is RLS enabled on users table?
SELECT 
    'RLS STATUS' as check_name,
    CASE 
        WHEN relrowsecurity THEN '✅ RLS is enabled'
        ELSE '⚠️ RLS is disabled'
    END as status
FROM pg_class
JOIN pg_namespace ON pg_class.relnamespace = pg_namespace.oid
WHERE pg_namespace.nspname = 'public' 
AND pg_class.relname = 'users';

-- CHECK 7: Show the actual trigger function code
SELECT 
    'TRIGGER FUNCTION CODE' as check_name,
    pg_get_functiondef(p.oid) as function_definition
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public' AND p.proname = 'handle_new_user';

-- CHECK 8: Are there any users in auth.users?
SELECT 
    'AUTH USERS COUNT' as check_name,
    COUNT(*) as user_count
FROM auth.users;

-- CHECK 9: Are there any users in public.users?
SELECT 
    'PUBLIC USERS COUNT' as check_name,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'users')
        THEN (SELECT COUNT(*)::text FROM public.users)
        ELSE 'Table does not exist'
    END as user_count;

-- SUMMARY
SELECT 
    '===== SUMMARY =====' as summary,
    'Run this entire script and share the output' as instruction;
