-- ============================================================
-- COMPLETE FIX FOR DIGITAL PRODUCTS PUBLISHER FUNCTIONALITY
-- ============================================================
-- This fixes the "Become a Digital Products Publisher" button
-- so it properly saves to database and allows dashboard access
-- ============================================================

-- Step 1: Ensure the users table has all required columns
DO $$ 
BEGIN
    -- Add is_book_seller if missing
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'is_book_seller'
    ) THEN
        ALTER TABLE public.users ADD COLUMN is_book_seller BOOLEAN DEFAULT FALSE;
        RAISE NOTICE '✅ Added is_book_seller column';
    END IF;

    -- Add auth_id if missing
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'auth_id'
    ) THEN
        ALTER TABLE public.users ADD COLUMN auth_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
        -- Sync auth_id with id for existing users
        UPDATE public.users SET auth_id = id WHERE auth_id IS NULL;
        RAISE NOTICE '✅ Added auth_id column';
    ELSE
        -- Make sure auth_id is synced for all users
        UPDATE public.users SET auth_id = id WHERE auth_id IS NULL;
        RAISE NOTICE '✅ Synced auth_id for existing users';
    END IF;
END $$;

-- Step 2: Drop all existing RLS policies for users table
DROP POLICY IF EXISTS "Users can insert own data" ON public.users;
DROP POLICY IF EXISTS "Users can read own data" ON public.users;
DROP POLICY IF EXISTS "Users can update own data" ON public.users;
DROP POLICY IF EXISTS "Users can delete own data" ON public.users;
DROP POLICY IF EXISTS "Admins can read all users" ON public.users;
DROP POLICY IF EXISTS "Admins can manage all users" ON public.users;

-- Step 3: Create comprehensive RLS policies that work with both id and auth_id
-- INSERT: Allow during signup (both id and auth_id must match auth.uid())
CREATE POLICY "Users can insert own data" ON public.users
  FOR INSERT 
  WITH CHECK (
    auth.uid() = id 
    OR auth.uid() = auth_id
  );

-- SELECT: Users can read their own data
CREATE POLICY "Users can read own data" ON public.users
  FOR SELECT 
  USING (
    auth.uid() = id 
    OR auth.uid() = auth_id
  );

-- UPDATE: Users can update their own data
-- This is CRITICAL for the "Become a Publisher" button to work
CREATE POLICY "Users can update own data" ON public.users
  FOR UPDATE 
  USING (
    auth.uid() = id 
    OR auth.uid() = auth_id
  )
  WITH CHECK (
    auth.uid() = id 
    OR auth.uid() = auth_id
  );

-- DELETE: Users can delete their own data
CREATE POLICY "Users can delete own data" ON public.users
  FOR DELETE 
  USING (
    auth.uid() = id 
    OR auth.uid() = auth_id
  );

-- ADMIN: Admins can do everything
CREATE POLICY "Admins can manage all users" ON public.users
  FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE (auth.uid() = id OR auth.uid() = auth_id) 
      AND is_admin = true
    )
  );

-- Step 4: Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_auth_id ON public.users(auth_id);
CREATE INDEX IF NOT EXISTS idx_users_id ON public.users(id);
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_is_book_seller ON public.users(is_book_seller) WHERE is_book_seller = true;
CREATE INDEX IF NOT EXISTS idx_users_is_product_seller ON public.users(is_product_seller) WHERE is_product_seller = true;
CREATE INDEX IF NOT EXISTS idx_users_is_admin ON public.users(is_admin) WHERE is_admin = true;

-- Step 5: Update products RLS policies to use auth_id
DROP POLICY IF EXISTS "Anyone can read published products" ON public.products;
DROP POLICY IF EXISTS "Sellers can create products" ON public.products;
DROP POLICY IF EXISTS "Sellers can update own products" ON public.products;
DROP POLICY IF EXISTS "Admins can manage all products" ON public.products;

-- Anyone can read published products
CREATE POLICY "Anyone can read published products" ON public.products
  FOR SELECT 
  USING (
    status = 'published' 
    OR seller_id IN (
      SELECT id FROM public.users 
      WHERE auth.uid() = id OR auth.uid() = auth_id
    )
  );

-- Sellers can create products (both marketplace and digital)
CREATE POLICY "Sellers can create products" ON public.products
  FOR INSERT 
  WITH CHECK (
    seller_id IN (
      SELECT id FROM public.users 
      WHERE (auth.uid() = id OR auth.uid() = auth_id)
      AND (is_product_seller = true OR is_book_seller = true)
    )
  );

-- Sellers can update their own products
CREATE POLICY "Sellers can update own products" ON public.products
  FOR UPDATE 
  USING (
    seller_id IN (
      SELECT id FROM public.users 
      WHERE auth.uid() = id OR auth.uid() = auth_id
    )
  );

-- Admins can do anything with products
CREATE POLICY "Admins can manage all products" ON public.products
  FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE (auth.uid() = id OR auth.uid() = auth_id) 
      AND is_admin = true
    )
  );

-- Step 6: Verify the setup
DO $$ 
DECLARE
    user_count INTEGER;
    policy_count INTEGER;
BEGIN
    -- Count users
    SELECT COUNT(*) INTO user_count FROM public.users;
    
    -- Count policies
    SELECT COUNT(*) INTO policy_count FROM pg_policies WHERE tablename = 'users';
    
    RAISE NOTICE '============================================';
    RAISE NOTICE '✅ PUBLISHER FIX COMPLETED SUCCESSFULLY!';
    RAISE NOTICE '============================================';
    RAISE NOTICE 'Database Status:';
    RAISE NOTICE '  • Users in database: %', user_count;
    RAISE NOTICE '  • RLS policies on users table: %', policy_count;
    RAISE NOTICE '';
    RAISE NOTICE 'What was fixed:';
    RAISE NOTICE '  ✓ is_book_seller column verified/created';
    RAISE NOTICE '  ✓ auth_id column verified/synced';
    RAISE NOTICE '  ✓ RLS policies recreated with dual auth check';
    RAISE NOTICE '  ✓ UPDATE policy now allows publisher status changes';
    RAISE NOTICE '  ✓ Products policies updated for digital products';
    RAISE NOTICE '  ✓ Performance indexes created';
    RAISE NOTICE '';
    RAISE NOTICE 'Next Steps:';
    RAISE NOTICE '  1. Clear browser cache and refresh the app';
    RAISE NOTICE '  2. Log out and log back in';
    RAISE NOTICE '  3. Click "Become a Digital Products Publisher"';
    RAISE NOTICE '  4. You should now see the dashboard link';
    RAISE NOTICE '============================================';
END $$;

-- Step 7: Display current users table structure
SELECT 
    column_name, 
    data_type, 
    column_default,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'users' 
ORDER BY ordinal_position;
