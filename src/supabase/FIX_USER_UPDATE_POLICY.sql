-- Fix user update policy to allow users to become digital product sellers
-- This allows users to update their is_book_seller (digital products publisher) status

-- Drop the existing restrictive update policy
DROP POLICY IF EXISTS "Users can update own data" ON public.users;

-- Create a new policy that allows users to update their own profile
-- Including the ability to set is_book_seller to true
CREATE POLICY "Users can update own data" ON public.users
  FOR UPDATE 
  USING (
    auth.uid() = id OR auth.uid() = auth_id
  )
  WITH CHECK (
    auth.uid() = id OR auth.uid() = auth_id
  );

-- Note: This policy allows users to update their profile, including becoming digital product sellers
-- The is_book_seller field means "digital products publisher" (books, courses, services, subscriptions)
-- It's named confusingly but that's the schema we have

-- Verify the policy was created
SELECT tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'users' AND policyname = 'Users can update own data';
