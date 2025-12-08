-- ============================================
-- COMPREHENSIVE DATABASE DIAGNOSTIC
-- ============================================
-- Run this to see the exact current state of your database
-- ============================================

SELECT '📊 DATABASE DIAGNOSTIC REPORT' as report_title;

-- ============================================
-- 1. ALL TABLES IN PUBLIC SCHEMA
-- ============================================

SELECT '1️⃣ ALL TABLES' as section;

SELECT 
    table_name,
    CASE 
        WHEN table_name IN (
            'users', 'categories', 'products', 'digital_products',
            'seller_profiles', 'user_addresses', 'orders', 'order_items',
            'cart_items', 'reviews', 'wishlists', 'hero_sliders', 'promotions'
        ) THEN '✅ EXPECTED'
        ELSE '❌ EXTRA/UNEXPECTED'
    END as status
FROM information_schema.tables
WHERE table_schema = 'public' 
    AND table_type = 'BASE TABLE'
ORDER BY status DESC, table_name;

-- ============================================
-- 2. TABLE ROW COUNTS
-- ============================================

SELECT '2️⃣ TABLE ROW COUNTS' as section;

SELECT 
    'users' as table_name,
    COUNT(*) as row_count
FROM public.users
UNION ALL
SELECT 'categories', COUNT(*) FROM public.categories
UNION ALL
SELECT 'products', COUNT(*) FROM public.products
UNION ALL
SELECT 'digital_products', COUNT(*) FROM public.digital_products
UNION ALL
SELECT 'seller_profiles', COUNT(*) FROM public.seller_profiles
UNION ALL
SELECT 'user_addresses', COUNT(*) FROM public.user_addresses
UNION ALL
SELECT 'orders', COUNT(*) FROM public.orders
UNION ALL
SELECT 'order_items', COUNT(*) FROM public.order_items
UNION ALL
SELECT 'cart_items', COUNT(*) FROM public.cart_items
UNION ALL
SELECT 'reviews', COUNT(*) FROM public.reviews
UNION ALL
SELECT 'wishlists', COUNT(*) FROM public.wishlists
UNION ALL
SELECT 'hero_sliders', COUNT(*) FROM public.hero_sliders
UNION ALL
SELECT 'promotions', COUNT(*) FROM public.promotions
ORDER BY row_count DESC, table_name;

-- ============================================
-- 3. RLS (ROW LEVEL SECURITY) STATUS
-- ============================================

SELECT '3️⃣ RLS STATUS' as section;

SELECT 
    tablename as table_name,
    rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- ============================================
-- 4. POLICIES COUNT PER TABLE
-- ============================================

SELECT '4️⃣ POLICIES PER TABLE' as section;

SELECT 
    tablename as table_name,
    COUNT(*) as policy_count
FROM pg_policies
WHERE schemaname = 'public'
GROUP BY tablename
ORDER BY policy_count DESC, tablename;

-- ============================================
-- 5. TRIGGERS
-- ============================================

SELECT '5️⃣ TRIGGERS' as section;

SELECT 
    trigger_name,
    event_object_table as table_name,
    action_timing,
    event_manipulation as event
FROM information_schema.triggers
WHERE trigger_schema = 'public'
ORDER BY event_object_table, trigger_name;

-- ============================================
-- 6. FUNCTIONS
-- ============================================

SELECT '6️⃣ FUNCTIONS' as section;

SELECT 
    routine_name as function_name,
    routine_type as type
FROM information_schema.routines
WHERE routine_schema = 'public'
ORDER BY routine_name;

-- ============================================
-- 7. FOREIGN KEY RELATIONSHIPS
-- ============================================

SELECT '7️⃣ FOREIGN KEY RELATIONSHIPS' as section;

SELECT
    tc.table_name as from_table,
    kcu.column_name as from_column,
    ccu.table_name as to_table,
    ccu.column_name as to_column
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
    AND tc.table_schema = 'public'
ORDER BY tc.table_name, kcu.column_name;

-- ============================================
-- 8. INDEXES
-- ============================================

SELECT '8️⃣ INDEXES' as section;

SELECT
    tablename as table_name,
    indexname as index_name,
    indexdef as definition
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;

-- ============================================
-- 9. CATEGORIES DATA
-- ============================================

SELECT '9️⃣ CATEGORIES DATA' as section;

SELECT 
    name,
    slug,
    description
FROM public.categories
ORDER BY name;

-- ============================================
-- 10. AUTH.USERS COUNT
-- ============================================

SELECT '🔟 AUTH USERS COUNT' as section;

SELECT 
    COUNT(*) as total_auth_users,
    COUNT(CASE WHEN email_confirmed_at IS NOT NULL THEN 1 END) as confirmed_users,
    COUNT(CASE WHEN email_confirmed_at IS NULL THEN 1 END) as unconfirmed_users
FROM auth.users;

-- ============================================
-- SUMMARY
-- ============================================

SELECT '📊 DIAGNOSTIC SUMMARY' as summary;

SELECT 
    'Total Public Tables' as metric,
    COUNT(*)::text as value
FROM information_schema.tables 
WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
UNION ALL
SELECT 
    'Expected Tables Present',
    COUNT(*)::text
FROM information_schema.tables 
WHERE table_schema = 'public' 
    AND table_type = 'BASE TABLE'
    AND table_name IN (
        'users', 'categories', 'products', 'digital_products',
        'seller_profiles', 'user_addresses', 'orders', 'order_items',
        'cart_items', 'reviews', 'wishlists', 'hero_sliders', 'promotions'
    )
UNION ALL
SELECT 
    'Total Triggers',
    COUNT(*)::text
FROM information_schema.triggers
WHERE trigger_schema = 'public'
UNION ALL
SELECT 
    'Total Policies',
    COUNT(*)::text
FROM pg_policies
WHERE schemaname = 'public'
UNION ALL
SELECT 
    'Total Functions',
    COUNT(*)::text
FROM information_schema.routines
WHERE routine_schema = 'public'
UNION ALL
SELECT 
    'Categories Created',
    COUNT(*)::text
FROM public.categories;

SELECT '✅ DIAGNOSTIC COMPLETE' as status;
