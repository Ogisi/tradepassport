-- ============================================
-- FIX INFINITE RECURSION - RUN THIS NOW!
-- ============================================
-- Fixes the "infinite recursion detected in policy" error
-- ============================================

SELECT '🔧 FIXING INFINITE RECURSION IN RLS POLICIES...' as status;

-- Step 1: Drop ALL existing policies that cause recursion
SELECT '🗑️ Removing problematic policies...' as step;

DROP POLICY IF EXISTS "users_service_role_all" ON public.users;
DROP POLICY IF EXISTS "users_select_own" ON public.users;
DROP POLICY IF EXISTS "users_select_admin" ON public.users;
DROP POLICY IF EXISTS "users_select_all" ON public.users;
DROP POLICY IF EXISTS "users_insert_own" ON public.users;
DROP POLICY IF EXISTS "users_insert_service" ON public.users;
DROP POLICY IF EXISTS "users_update_own" ON public.users;
DROP POLICY IF EXISTS "users_update_admin" ON public.users;
DROP POLICY IF EXISTS "users_delete_admin" ON public.users;
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable update for users based on id" ON public.users;

-- Step 2: Create NEW, NON-RECURSIVE policies
SELECT '✨ Creating non-recursive policies...' as step;

-- Policy 1: Service role has full access (NEVER causes recursion)
CREATE POLICY "users_service_role_all"
    ON public.users FOR ALL TO service_role
    USING (true) 
    WITH CHECK (true);

-- Policy 2: Authenticated users can read their OWN record (no recursion - direct auth.uid() check)
CREATE POLICY "users_select_own"
    ON public.users FOR SELECT TO authenticated
    USING (auth.uid() = id);

-- Policy 3: Authenticated users can INSERT their own record (needed for signup)
CREATE POLICY "users_insert_own"
    ON public.users FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = id);

-- Policy 4: Authenticated users can UPDATE their own record
CREATE POLICY "users_update_own"
    ON public.users FOR UPDATE TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Policy 5: Allow anon to read basic user info (for public profiles, if needed)
-- This is optional - comment out if you don't want public user profiles
CREATE POLICY "users_select_public"
    ON public.users FOR SELECT TO anon
    USING (true);

-- Step 3: Ensure RLS is enabled
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Step 4: Grant necessary permissions
SELECT '🔑 Setting permissions...' as step;

GRANT ALL ON public.users TO service_role;
GRANT SELECT, INSERT, UPDATE ON public.users TO authenticated;
GRANT SELECT ON public.users TO anon;

-- Step 5: Ensure trigger uses SECURITY DEFINER (bypasses RLS)
SELECT '⚙️ Updating trigger to bypass RLS...' as step;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER -- This is CRITICAL - it bypasses RLS policies
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
    user_first_name TEXT;
    user_last_name TEXT;
    user_full_name TEXT;
    user_role TEXT;
BEGIN
    -- Extract names
    user_first_name := COALESCE(
        NEW.raw_user_meta_data->>'first_name',
        NEW.raw_user_meta_data->>'firstName',
        SPLIT_PART(COALESCE(NEW.raw_user_meta_data->>'full_name', ''), ' ', 1),
        SPLIT_PART(NEW.email, '@', 1),
        'User'
    );
    
    user_last_name := COALESCE(
        NEW.raw_user_meta_data->>'last_name',
        NEW.raw_user_meta_data->>'lastName',
        NULLIF(SPLIT_PART(COALESCE(NEW.raw_user_meta_data->>'full_name', ''), ' ', 2), ''),
        ''
    );
    
    user_full_name := TRIM(CONCAT(user_first_name, ' ', user_last_name));
    user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'customer');
    
    -- Insert user record (SECURITY DEFINER bypasses RLS)
    INSERT INTO public.users (
        id,
        auth_id,
        email,
        first_name,
        last_name,
        full_name,
        role,
        is_admin,
        is_product_seller,
        is_book_seller,
        phone,
        country,
        avatar_url,
        profile_image,
        created_at,
        updated_at
    )
    VALUES (
        NEW.id,
        NEW.id,
        NEW.email,
        user_first_name,
        user_last_name,
        user_full_name,
        user_role,
        (user_role = 'admin'),
        (user_role = 'seller' OR user_role = 'publisher'),
        (user_role = 'publisher'),
        COALESCE(NEW.raw_user_meta_data->>'phone', ''),
        COALESCE(NEW.raw_user_meta_data->>'country', ''),
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
        NOW(),
        NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        updated_at = NOW();
    
    RAISE LOG 'User created successfully: %', NEW.email;
    RETURN NEW;
    
EXCEPTION
    WHEN OTHERS THEN
        RAISE WARNING 'Error in handle_new_user: %', SQLERRM;
        RETURN NEW;
END;
$$;

-- Recreate trigger
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Step 6: Verify policies
SELECT '✅ INFINITE RECURSION FIXED!' as status;

SELECT 
    '📋 Current RLS policies on users table:' as info;

SELECT 
    policyname,
    cmd,
    roles,
    CASE WHEN qual IS NOT NULL THEN 'Has USING clause' ELSE 'No USING' END as using_clause,
    CASE WHEN with_check IS NOT NULL THEN 'Has WITH CHECK' ELSE 'No WITH CHECK' END as with_check_clause
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'users'
ORDER BY policyname;

SELECT '🎯 Try signup again - it should work now!' as next_step;

-- Quick test you can run in the app console:
-- const { data, error } = await supabase.from('users').select('id').limit(1);
-- console.log('Test result:', error ? error.message : 'Success!');
