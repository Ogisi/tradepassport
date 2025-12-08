-- Fix dashboard access issue after becoming a digital products publisher
-- This ensures the is_book_seller column exists and has proper permissions

-- Step 1: Verify the is_book_seller column exists in the users table
DO $$ 
BEGIN
    -- Check if column exists, if not add it
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'is_book_seller'
    ) THEN
        ALTER TABLE public.users ADD COLUMN is_book_seller BOOLEAN DEFAULT FALSE;
        RAISE NOTICE '✅ Added is_book_seller column to users table';
    ELSE
        RAISE NOTICE '✅ is_book_seller column already exists';
    END IF;
END $$;

-- Step 2: Verify auth_id column exists (needed for RLS)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'auth_id'
    ) THEN
        ALTER TABLE public.users ADD COLUMN auth_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
        RAISE NOTICE '✅ Added auth_id column to users table';
        
        -- Populate auth_id with id for existing users
        UPDATE public.users SET auth_id = id WHERE auth_id IS NULL;
    ELSE
        RAISE NOTICE '✅ auth_id column already exists';
    END IF;
END $$;

-- Step 3: Drop and recreate the user update policy to allow seller status updates
DROP POLICY IF EXISTS "Users can update own data" ON public.users;

CREATE POLICY "Users can update own data" ON public.users
  FOR UPDATE 
  USING (
    auth.uid() = id OR auth.uid() = auth_id
  )
  WITH CHECK (
    auth.uid() = id OR auth.uid() = auth_id
  );

-- Step 4: Ensure users can read their own complete data (including is_book_seller)
DROP POLICY IF EXISTS "Users can read own data" ON public.users;

CREATE POLICY "Users can read own data" ON public.users
  FOR SELECT 
  USING (
    auth.uid() = id OR auth.uid() = auth_id
  );

-- Step 5: Create index for better performance
CREATE INDEX IF NOT EXISTS idx_users_auth_id ON public.users(auth_id);
CREATE INDEX IF NOT EXISTS idx_users_is_book_seller ON public.users(is_book_seller) WHERE is_book_seller = true;
CREATE INDEX IF NOT EXISTS idx_users_is_product_seller ON public.users(is_product_seller) WHERE is_product_seller = true;

-- Step 6: Verify the current structure
SELECT 
    column_name, 
    data_type, 
    column_default,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'users' 
  AND column_name IN ('id', 'auth_id', 'is_book_seller', 'is_product_seller', 'email')
ORDER BY ordinal_position;

-- Step 7: Show current policies
SELECT 
    schemaname, 
    tablename, 
    policyname, 
    permissive, 
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'users' 
  AND policyname LIKE '%update%' OR policyname LIKE '%read%'
ORDER BY policyname;

-- Success message
DO $$ 
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ Dashboard access fix completed!';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Next steps:';
    RAISE NOTICE '1. Test the "Become a Digital Products Publisher" button';
    RAISE NOTICE '2. Log out and log back in';
    RAISE NOTICE '3. You should now see the Digital Products Dashboard';
    RAISE NOTICE '========================================';
END $$;
