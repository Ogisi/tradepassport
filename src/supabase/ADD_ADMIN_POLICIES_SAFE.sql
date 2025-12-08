-- ============================================
-- ADD ADMIN POLICIES (SAFE - NO RECURSION)
-- ============================================
-- Run this AFTER FIX_INFINITE_RECURSION_NOW.sql
-- Only if you need admin users to see all users
-- ============================================

SELECT '🔧 Adding safe admin policies...' as status;

-- Option 1: Use auth.jwt() to check claims (NO RECURSION!)
-- This requires setting custom claims in Supabase Auth
CREATE POLICY "users_admin_read_all"
    ON public.users FOR SELECT TO authenticated
    USING (
        (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
        OR
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    );

CREATE POLICY "users_admin_update_all"
    ON public.users FOR UPDATE TO authenticated
    USING (
        (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
        OR
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    )
    WITH CHECK (
        (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
        OR
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    );

-- Option 2: Create a separate admin check function (NO RECURSION!)
-- This is more efficient and cleaner
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Check if current user has admin role in metadata
    RETURN (
        (current_setting('request.jwt.claims', true)::jsonb -> 'user_metadata' ->> 'role') = 'admin'
        OR
        (current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'role') = 'admin'
    );
EXCEPTION
    WHEN OTHERS THEN
        RETURN FALSE;
END;
$$;

-- Use the function in policies (SAFE - function uses SECURITY DEFINER)
DROP POLICY IF EXISTS "users_admin_read_all" ON public.users;
DROP POLICY IF EXISTS "users_admin_update_all" ON public.users;

CREATE POLICY "users_admin_read_all"
    ON public.users FOR SELECT TO authenticated
    USING (is_admin());

CREATE POLICY "users_admin_update_all"
    ON public.users FOR UPDATE TO authenticated
    USING (is_admin())
    WITH CHECK (is_admin());

SELECT '✅ Admin policies added safely!' as status;

-- To make a user admin, run this (replace with actual user ID):
-- UPDATE auth.users 
-- SET raw_user_meta_data = raw_user_meta_data || '{"role": "admin"}'::jsonb
-- WHERE email = 'your-admin@email.com';

SELECT '💡 To make a user admin, update their auth metadata with role=admin' as note;
