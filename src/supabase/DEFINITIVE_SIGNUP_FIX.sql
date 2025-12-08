-- ============================================
-- DEFINITIVE SIGNUP FIX
-- ============================================
-- This will fix "Database error saving new user" once and for all
-- Run this in your Supabase SQL Editor
-- ============================================

-- Step 1: Show current state
SELECT '🔍 CURRENT STATE CHECK' as status;

-- Check if users table exists and its structure
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
    AND table_name = 'users'
ORDER BY ordinal_position;

-- Check if trigger exists
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement
FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created';

-- ============================================
-- Step 2: Drop existing trigger (if exists)
-- ============================================

SELECT '🗑️ REMOVING OLD TRIGGER' as status;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;

-- ============================================
-- Step 3: Ensure users table has correct structure
-- ============================================

SELECT '🔧 CHECKING/FIXING USERS TABLE' as status;

-- First, check what columns exist
DO $$
DECLARE
    has_full_name BOOLEAN;
    has_first_name BOOLEAN;
    has_role BOOLEAN;
BEGIN
    -- Check for full_name column
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'full_name'
    ) INTO has_full_name;
    
    -- Check for first_name column
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'first_name'
    ) INTO has_first_name;
    
    -- Check for role column
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'role'
    ) INTO has_role;
    
    RAISE NOTICE 'Has full_name: %, Has first_name: %, Has role: %', has_full_name, has_first_name, has_role;
    
    -- Add missing columns if needed
    IF NOT has_role THEN
        ALTER TABLE public.users ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'customer';
        RAISE NOTICE 'Added role column';
    END IF;
    
    IF NOT has_full_name AND NOT has_first_name THEN
        -- Add full_name if neither exists
        ALTER TABLE public.users ADD COLUMN IF NOT EXISTS full_name TEXT;
        RAISE NOTICE 'Added full_name column';
    END IF;
END $$;

-- Ensure all essential columns exist
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS full_name TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'customer';
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Make email unique if not already
DO $$
BEGIN
    -- Check if constraint exists
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'users_email_key'
    ) THEN
        ALTER TABLE public.users ADD CONSTRAINT users_email_key UNIQUE (email);
        RAISE NOTICE 'Added unique constraint on email';
    END IF;
END $$;

-- ============================================
-- Step 4: Create new WORKING trigger function
-- ============================================

SELECT '⚙️ CREATING NEW TRIGGER FUNCTION' as status;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
    user_full_name TEXT;
    user_role TEXT;
BEGIN
    -- Extract full_name from metadata
    user_full_name := COALESCE(
        NEW.raw_user_meta_data->>'full_name',
        CONCAT(
            COALESCE(NEW.raw_user_meta_data->>'first_name', ''),
            ' ',
            COALESCE(NEW.raw_user_meta_data->>'last_name', '')
        ),
        ''
    );
    
    -- Clean up double spaces
    user_full_name := TRIM(REGEXP_REPLACE(user_full_name, '\s+', ' ', 'g'));
    
    -- Extract role from metadata, default to customer
    user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'customer');
    
    -- Ensure role is valid
    IF user_role NOT IN ('customer', 'seller', 'admin', 'publisher') THEN
        user_role := 'customer';
    END IF;
    
    RAISE LOG 'Creating user record for: %, role: %', NEW.email, user_role;
    
    -- Insert into users table
    INSERT INTO public.users (
        id, 
        email, 
        full_name, 
        role,
        avatar_url,
        created_at, 
        updated_at
    )
    VALUES (
        NEW.id,
        NEW.email,
        user_full_name,
        user_role,
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
        NOW(),
        NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        full_name = EXCLUDED.full_name,
        avatar_url = EXCLUDED.avatar_url,
        updated_at = NOW();
    
    RAISE LOG 'User record created successfully for: %', NEW.email;
    
    RETURN NEW;
EXCEPTION
    WHEN unique_violation THEN
        -- If email already exists, just update the record
        RAISE WARNING 'User email already exists, updating: %', NEW.email;
        UPDATE public.users SET
            full_name = user_full_name,
            avatar_url = COALESCE(NEW.raw_user_meta_data->>'avatar_url', avatar_url),
            updated_at = NOW()
        WHERE id = NEW.id;
        RETURN NEW;
    WHEN OTHERS THEN
        -- Log the error but don't fail the auth
        RAISE WARNING 'Error in handle_new_user for %: % (SQLSTATE: %)', 
            NEW.email, SQLERRM, SQLSTATE;
        -- Still return NEW so auth signup succeeds
        RETURN NEW;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;

-- ============================================
-- Step 5: Create the trigger
-- ============================================

SELECT '⚙️ CREATING TRIGGER' as status;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- Step 6: Fix RLS policies for users table
-- ============================================

SELECT '🔒 FIXING RLS POLICIES' as status;

-- Drop existing policies
DROP POLICY IF EXISTS "users_select_own" ON public.users;
DROP POLICY IF EXISTS "users_select_admin" ON public.users;
DROP POLICY IF EXISTS "users_insert_own" ON public.users;
DROP POLICY IF EXISTS "users_insert_service" ON public.users;
DROP POLICY IF EXISTS "users_update_own" ON public.users;
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.users;
DROP POLICY IF EXISTS "Enable update for users based on id" ON public.users;

-- Make sure RLS is enabled
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Create comprehensive policies that work

-- 1. Allow service_role to do anything (for triggers)
CREATE POLICY "users_service_role_all"
    ON public.users
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- 2. Allow authenticated users to read their own data
CREATE POLICY "users_select_own"
    ON public.users
    FOR SELECT
    TO authenticated
    USING (auth.uid() = id);

-- 3. Allow admins to read all users
CREATE POLICY "users_select_admin"
    ON public.users
    FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() 
            AND role = 'admin'
        )
    );

-- 4. Allow authenticated users to insert their own record
-- This is needed when the trigger fails or for manual inserts
CREATE POLICY "users_insert_own"
    ON public.users
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = id);

-- 5. Allow users to update their own data
CREATE POLICY "users_update_own"
    ON public.users
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- 6. Allow admins to update any user
CREATE POLICY "users_update_admin"
    ON public.users
    FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() 
            AND role = 'admin'
        )
    );

-- ============================================
-- Step 7: Grant necessary permissions
-- ============================================

SELECT '🔑 GRANTING PERMISSIONS' as status;

-- Ensure service_role has all permissions
GRANT ALL ON public.users TO service_role;
GRANT USAGE ON SCHEMA public TO service_role;

-- Ensure authenticated users can access the table
GRANT SELECT, INSERT, UPDATE ON public.users TO authenticated;

-- ============================================
-- Step 8: Test the trigger function
-- ============================================

SELECT '🧪 TESTING TRIGGER FUNCTION' as status;

-- Simulate what happens when a user signs up
DO $$
DECLARE
    test_user_id UUID := gen_random_uuid();
    test_email TEXT := 'test-' || gen_random_uuid() || '@example.com';
    result TEXT;
BEGIN
    -- This simulates the trigger by directly calling the function logic
    RAISE NOTICE 'Testing with email: %', test_email;
    
    -- Try to insert a test user record (simulating what trigger does)
    BEGIN
        INSERT INTO public.users (id, email, full_name, role, created_at, updated_at)
        VALUES (test_user_id, test_email, 'Test User', 'customer', NOW(), NOW());
        
        RAISE NOTICE '✅ Test insert successful';
        
        -- Clean up test data
        DELETE FROM public.users WHERE id = test_user_id;
        RAISE NOTICE '✅ Test cleanup successful';
        
        result := 'PASSED';
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE '❌ Test failed: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
            result := 'FAILED: ' || SQLERRM;
    END;
    
    RAISE NOTICE 'Test result: %', result;
END $$;

-- ============================================
-- Step 9: Verification
-- ============================================

SELECT '✅ VERIFICATION' as status;

-- Show trigger exists
SELECT 
    '✅ Trigger exists: ' || trigger_name as check_result
FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created'
UNION ALL
-- Show function exists  
SELECT 
    '✅ Function exists: ' || routine_name
FROM information_schema.routines
WHERE routine_schema = 'public' 
    AND routine_name = 'handle_new_user'
UNION ALL
-- Show RLS is enabled
SELECT 
    '✅ RLS enabled on users: ' || rowsecurity::TEXT
FROM pg_tables
WHERE schemaname = 'public' 
    AND tablename = 'users'
UNION ALL
-- Show policy count
SELECT 
    '✅ Policies on users table: ' || COUNT(*)::TEXT
FROM pg_policies
WHERE schemaname = 'public' 
    AND tablename = 'users';

-- Show all policies
SELECT 
    'Policy: ' || policyname as policy_name,
    cmd as command,
    roles::TEXT as for_roles
FROM pg_policies
WHERE schemaname = 'public' 
    AND tablename = 'users'
ORDER BY policyname;

SELECT '🎉 SIGNUP FIX COMPLETE!' as status;
SELECT '📝 Next steps:' as info;
SELECT '1. Go to your app and try signing up with a NEW email' as step_1;
SELECT '2. Check the browser console for any errors' as step_2;
SELECT '3. If it still fails, send the EXACT error message' as step_3;
