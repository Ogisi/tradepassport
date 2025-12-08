-- FIX: Infinite Recursion in RLS Policies
-- The problem: policies on users table were querying users table (circular reference)
-- The solution: Simple policies that only use auth.uid() without self-referencing

-- Drop all existing policies on users table
DROP POLICY IF EXISTS "Users can read own data" ON public.users;
DROP POLICY IF EXISTS "Users can update own data" ON public.users;
DROP POLICY IF EXISTS "Users can insert own data" ON public.users;
DROP POLICY IF EXISTS "Admins can manage users" ON public.users;

-- Simple INSERT policy - allow authenticated users to create their own record
CREATE POLICY "Users can insert own data" ON public.users
  FOR INSERT 
  WITH CHECK (
    auth.uid() = id
  );

-- Simple SELECT policy - users can read their own data
CREATE POLICY "Users can read own data" ON public.users
  FOR SELECT 
  USING (
    auth.uid() = id
  );

-- Simple UPDATE policy - users can update their own data
CREATE POLICY "Users can update own data" ON public.users
  FOR UPDATE 
  USING (
    auth.uid() = id
  );

-- Simple DELETE policy - users can delete their own data
CREATE POLICY "Users can delete own data" ON public.users
  FOR DELETE 
  USING (
    auth.uid() = id
  );

-- Note: Admin access will be handled at the application level
-- or through Supabase service role key, not through RLS policies
