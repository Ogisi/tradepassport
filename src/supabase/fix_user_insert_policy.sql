-- FIX: Add missing INSERT policy for users table
-- This allows authenticated users to create their own user record during signup/first login

-- Drop existing policies (if any) to recreate them properly
DROP POLICY IF EXISTS "Users can read own data" ON public.users;
DROP POLICY IF EXISTS "Users can update own data" ON public.users;
DROP POLICY IF EXISTS "Users can insert own data" ON public.users;

-- Allow users to read their own data (using auth_id OR id matching auth.uid())
CREATE POLICY "Users can read own data" ON public.users
  FOR SELECT USING (
    auth.uid() = auth_id OR auth.uid() = id
  );

-- Allow users to update their own data
CREATE POLICY "Users can update own data" ON public.users
  FOR UPDATE USING (
    auth.uid() = auth_id OR auth.uid() = id
  );

-- CRITICAL FIX: Allow users to insert their own record during signup
CREATE POLICY "Users can insert own data" ON public.users
  FOR INSERT WITH CHECK (
    auth.uid() = auth_id OR auth.uid() = id
  );

-- Also allow admins to manage all users
DROP POLICY IF EXISTS "Admins can manage users" ON public.users;
CREATE POLICY "Admins can manage users" ON public.users
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.users WHERE (auth_id = auth.uid() OR id = auth.uid()) AND is_admin = true
  ));
