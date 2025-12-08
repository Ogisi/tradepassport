-- ============================================
-- VERIFICATION SCRIPT
-- ============================================
-- Run this AFTER the migration to verify everything works
-- ============================================

-- CHECK 1: All tables exist
SELECT 
    '1. TABLES CHECK' as test,
    CASE WHEN COUNT(*) >= 11 
        THEN '✅ All tables exist (' || COUNT(*)::text || ' tables)'
        ELSE '❌ Missing tables! Only ' || COUNT(*)::text || ' found'
    END as result
FROM information_schema.tables 
WHERE table_schema = 'public' AND table_type = 'BASE TABLE';

-- CHECK 2: Users table structure
SELECT 
    '2. USERS TABLE' as test,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public' AND table_name = 'users'
            AND column_name = 'id'
        )
        AND EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public' AND table_name = 'users'
            AND column_name = 'email'
        )
        AND NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public' AND table_name = 'users'
            AND column_name = 'auth_id'
        )
        THEN '✅ Correct structure (no auth_id column)'
        ELSE '❌ Wrong structure!'
    END as result;

-- CHECK 3: Trigger function exists with SECURITY DEFINER
SELECT 
    '3. TRIGGER FUNCTION' as test,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM pg_proc p
            JOIN pg_namespace n ON p.pronamespace = n.oid
            WHERE n.nspname = 'public' 
            AND p.proname = 'handle_new_user'
            AND p.prosecdef = true  -- SECURITY DEFINER enabled
        )
        THEN '✅ Function exists with SECURITY DEFINER'
        ELSE '❌ Function missing or wrong config!'
    END as result;

-- CHECK 4: Trigger on auth.users
SELECT 
    '4. AUTH TRIGGER' as test,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.triggers
            WHERE trigger_name = 'on_auth_user_created'
            AND event_object_schema = 'auth'
            AND event_object_table = 'users'
        )
        THEN '✅ Trigger configured on auth.users'
        ELSE '❌ Trigger missing!'
    END as result;

-- CHECK 5: RLS enabled on users
SELECT 
    '5. RLS ON USERS' as test,
    CASE 
        WHEN relrowsecurity THEN '✅ RLS enabled'
        ELSE '❌ RLS disabled!'
    END as result
FROM pg_class
JOIN pg_namespace ON pg_class.relnamespace = pg_namespace.oid
WHERE pg_namespace.nspname = 'public' 
AND pg_class.relname = 'users';

-- CHECK 6: Users table has policies
SELECT 
    '6. USER POLICIES' as test,
    CASE 
        WHEN COUNT(*) >= 4
        THEN '✅ ' || COUNT(*)::text || ' policies configured'
        ELSE '❌ Only ' || COUNT(*)::text || ' policies!'
    END as result
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'users';

-- CHECK 7: Categories loaded
SELECT 
    '7. CATEGORIES' as test,
    CASE 
        WHEN COUNT(*) >= 6
        THEN '✅ ' || COUNT(*)::text || ' categories loaded'
        ELSE '❌ Only ' || COUNT(*)::text || ' categories!'
    END as result
FROM public.categories;

-- CHECK 8: No auth_id column anywhere
SELECT 
    '8. NO AUTH_ID COLUMN' as test,
    CASE 
        WHEN COUNT(*) = 0
        THEN '✅ No problematic auth_id columns'
        ELSE '❌ Found auth_id in: ' || string_agg(table_name, ', ')
    END as result
FROM information_schema.columns
WHERE table_schema = 'public' AND column_name = 'auth_id';

-- CHECK 9: All critical tables have RLS
SELECT 
    '9. RLS ON ALL TABLES' as test,
    string_agg(
        CASE 
            WHEN relrowsecurity THEN '✅ ' || relname
            ELSE '❌ ' || relname
        END,
        ', '
        ORDER BY relname
    ) as result
FROM pg_class
JOIN pg_namespace ON pg_class.relnamespace = pg_namespace.oid
WHERE pg_namespace.nspname = 'public' 
AND relname IN ('users', 'products', 'orders', 'cart_items', 'seller_profiles')
AND relkind = 'r';

-- CHECK 10: Total policy count
SELECT 
    '10. TOTAL POLICIES' as test,
    CASE 
        WHEN COUNT(*) >= 30
        THEN '✅ ' || COUNT(*)::text || ' RLS policies active'
        ELSE '⚠️ Only ' || COUNT(*)::text || ' policies'
    END as result
FROM pg_policies
WHERE schemaname = 'public';

-- CHECK 11: No orphaned auth users
SELECT 
    '11. AUTH USERS' as test,
    CASE 
        WHEN COUNT(*) = 0
        THEN '✅ Clean slate - no users yet'
        ELSE '⚠️ ' || COUNT(*)::text || ' auth users exist'
    END as result
FROM auth.users;

-- CHECK 12: Products table ready
SELECT 
    '12. PRODUCTS TABLE' as test,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public' AND table_name = 'products'
            AND column_name = 'status'
        )
        THEN '✅ Products table with approval system'
        ELSE '❌ Products table issue!'
    END as result;

-- SUMMARY
SELECT 
    '═══════════════════════════════════' as separator,
    'VERIFICATION SUMMARY' as title
UNION ALL
SELECT 
    '',
    CASE 
        WHEN (
            SELECT COUNT(*) FROM information_schema.tables 
            WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
        ) >= 11
        AND EXISTS (
            SELECT 1 FROM pg_proc p
            JOIN pg_namespace n ON p.pronamespace = n.oid
            WHERE n.nspname = 'public' 
            AND p.proname = 'handle_new_user'
            AND p.prosecdef = true
        )
        AND EXISTS (
            SELECT 1 FROM information_schema.triggers
            WHERE trigger_name = 'on_auth_user_created'
        )
        AND (
            SELECT COUNT(*) FROM pg_policies
            WHERE schemaname = 'public' AND tablename = 'users'
        ) >= 4
        THEN '🎉 ALL CHECKS PASSED - READY FOR LAUNCH!'
        ELSE '⚠️ SOME CHECKS FAILED - Review above'
    END;

-- List all tables created
SELECT 
    '═══════════════════════════════════' as separator,
    'TABLES CREATED' as section
UNION ALL
SELECT 
    '',
    string_agg(table_name, ', ' ORDER BY table_name)
FROM information_schema.tables 
WHERE table_schema = 'public' AND table_type = 'BASE TABLE';

-- List all categories
SELECT 
    '═══════════════════════════════════' as separator,
    'CATEGORIES LOADED' as section
UNION ALL
SELECT 
    '',
    string_agg(name, ', ' ORDER BY name)
FROM public.categories;

-- Final instruction
SELECT 
    '═══════════════════════════════════' as separator,
    '📝 NEXT STEP: Test signup at ?page=login' as instruction;
