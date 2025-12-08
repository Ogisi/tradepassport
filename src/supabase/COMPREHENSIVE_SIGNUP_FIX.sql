-- ============================================================================
-- COMPREHENSIVE SIGNUP FIX FOR TRADEPASSPORT
-- ============================================================================
-- This script fixes all signup-related issues by:
-- 1. Adding missing INSERT policy for users table
-- 2. Creating automatic user creation trigger
-- 3. Fixing any circular reference issues in RLS policies
-- 4. Ensuring proper auth_id sync
--
-- HOW TO USE:
-- 1. Go to your Supabase Dashboard
-- 2. Click on "SQL Editor" in the left sidebar
-- 3. Click "New Query"
-- 4. Copy and paste this ENTIRE file
-- 5. Click "Run" or press Cmd/Ctrl + Enter
-- 6. You should see "Success. No rows returned"
-- 7. Test signup - it should work now!
-- ============================================================================

-- Step 1: Drop all existing user policies to start fresh
DROP POLICY IF EXISTS "Users can read own data" ON public.users;
DROP POLICY IF EXISTS "Users can update own data" ON public.users;
DROP POLICY IF EXISTS "Users can insert own data" ON public.users;
DROP POLICY IF EXISTS "Users can delete own data" ON public.users;
DROP POLICY IF EXISTS "Admins can manage users" ON public.users;

-- Step 2: Create simple, non-circular RLS policies for users table
-- These policies use ONLY auth.uid() to avoid infinite recursion

-- Allow authenticated users to INSERT their own record during signup
CREATE POLICY "Users can insert own data" ON public.users
  FOR INSERT 
  WITH CHECK (
    auth.uid() = id
  );

-- Allow users to SELECT their own data
CREATE POLICY "Users can read own data" ON public.users
  FOR SELECT 
  USING (
    auth.uid() = id
  );

-- Allow users to UPDATE their own data
CREATE POLICY "Users can update own data" ON public.users
  FOR UPDATE 
  USING (
    auth.uid() = id
  );

-- Allow users to DELETE their own data
CREATE POLICY "Users can delete own data" ON public.users
  FOR DELETE 
  USING (
    auth.uid() = id
  );

-- Step 3: Create automatic user creation trigger
-- This trigger automatically creates a user record when someone signs up
-- Note: We're using a more robust approach that handles both new signups and OAuth

-- First, drop the trigger and function if they exist
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Create the function that will be called by the trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert a new row into public.users
  -- Using INSERT ... ON CONFLICT to avoid errors if user already exists
  INSERT INTO public.users (
    id,
    auth_id,
    email,
    first_name,
    last_name,
    is_product_seller,
    is_book_seller,
    is_admin,
    profile_image
  ) VALUES (
    NEW.id,
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'first_name', 
             SPLIT_PART(COALESCE(NEW.raw_user_meta_data->>'full_name', 
                                 NEW.raw_user_meta_data->>'name', 
                                 NEW.email), ' ', 1)),
    COALESCE(NEW.raw_user_meta_data->>'last_name',
             SUBSTRING(COALESCE(NEW.raw_user_meta_data->>'full_name', 
                               NEW.raw_user_meta_data->>'name', '') 
                      FROM POSITION(' ' IN COALESCE(NEW.raw_user_meta_data->>'full_name', 
                                                    NEW.raw_user_meta_data->>'name', '') || ' ') + 1)),
    false,
    false,
    false,
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', 
             NEW.raw_user_meta_data->>'picture')
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create the trigger on auth.users table
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Step 4: Fix any existing auth users that don't have user records
-- This helps if someone signed up before the trigger was created
INSERT INTO public.users (
  id,
  auth_id,
  email,
  first_name,
  last_name,
  is_product_seller,
  is_book_seller,
  is_admin
)
SELECT 
  au.id,
  au.id,
  au.email,
  COALESCE(au.raw_user_meta_data->>'first_name', SPLIT_PART(au.email, '@', 1)),
  COALESCE(au.raw_user_meta_data->>'last_name', ''),
  false,
  false,
  false
FROM auth.users au
LEFT JOIN public.users u ON u.id = au.id
WHERE u.id IS NULL
ON CONFLICT (id) DO NOTHING;

-- Step 5: Ensure auth_id is properly set for all existing users
UPDATE public.users
SET auth_id = id
WHERE auth_id IS NULL OR auth_id != id;

-- Step 6: Verify the fix
DO $$
DECLARE
  policy_count INTEGER;
  trigger_count INTEGER;
  orphan_count INTEGER;
BEGIN
  -- Count policies
  SELECT COUNT(*) INTO policy_count
  FROM pg_policies
  WHERE tablename = 'users' AND schemaname = 'public';
  
  -- Count triggers
  SELECT COUNT(*) INTO trigger_count
  FROM pg_trigger
  WHERE tgname = 'on_auth_user_created';
  
  -- Count orphaned auth users
  SELECT COUNT(*) INTO orphan_count
  FROM auth.users au
  LEFT JOIN public.users u ON u.id = au.id
  WHERE u.id IS NULL;
  
  -- Report results
  RAISE NOTICE '============================================';
  RAISE NOTICE 'SIGNUP FIX VERIFICATION';
  RAISE NOTICE '============================================';
  RAISE NOTICE 'RLS Policies on users table: %', policy_count;
  RAISE NOTICE 'Auto-create trigger installed: %', CASE WHEN trigger_count > 0 THEN 'YES' ELSE 'NO' END;
  RAISE NOTICE 'Orphaned auth users: %', orphan_count;
  RAISE NOTICE '============================================';
  
  IF policy_count >= 4 AND trigger_count > 0 AND orphan_count = 0 THEN
    RAISE NOTICE '✅ ALL CHECKS PASSED! Signup should work now.';
  ELSE
    RAISE NOTICE '⚠️  Some issues detected. Please review above.';
  END IF;
  
  RAISE NOTICE '============================================';
END $$;

-- ============================================================================
-- DONE! Your signup should now work.
-- 
-- What was fixed:
-- ✅ Added INSERT policy so new users can create their own record
-- ✅ Created automatic trigger to create user records on signup
-- ✅ Fixed circular reference issues in RLS policies
-- ✅ Synced auth_id for all existing users
-- ✅ Created user records for any orphaned auth users
--
-- Test it:
-- 1. Go to your app
-- 2. Try signing up with a new email
-- 3. It should work without errors!
-- ============================================================================
