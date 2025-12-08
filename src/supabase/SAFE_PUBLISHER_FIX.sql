-- ============================================================
-- SAFE PUBLISHER FIX - Adds missing columns before fixing policies
-- ============================================================
-- This version checks what exists and only adds what's missing
-- ============================================================

-- Step 1: Add ALL required columns if they don't exist
DO $$ 
BEGIN
    -- Add is_product_seller column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'is_product_seller'
    ) THEN
        ALTER TABLE public.users ADD COLUMN is_product_seller BOOLEAN DEFAULT FALSE;
        RAISE NOTICE '✅ Added is_product_seller column';
    ELSE
        RAISE NOTICE 'ℹ️ is_product_seller column already exists';
    END IF;

    -- Add is_book_seller column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'is_book_seller'
    ) THEN
        ALTER TABLE public.users ADD COLUMN is_book_seller BOOLEAN DEFAULT FALSE;
        RAISE NOTICE '✅ Added is_book_seller column';
    ELSE
        RAISE NOTICE 'ℹ️ is_book_seller column already exists';
    END IF;

    -- Add is_admin column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'is_admin'
    ) THEN
        ALTER TABLE public.users ADD COLUMN is_admin BOOLEAN DEFAULT FALSE;
        RAISE NOTICE '✅ Added is_admin column';
    ELSE
        RAISE NOTICE 'ℹ️ is_admin column already exists';
    END IF;

    -- Add auth_id column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'auth_id'
    ) THEN
        ALTER TABLE public.users ADD COLUMN auth_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
        RAISE NOTICE '✅ Added auth_id column';
    ELSE
        RAISE NOTICE 'ℹ️ auth_id column already exists';
    END IF;

    -- Add first_name column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'first_name'
    ) THEN
        ALTER TABLE public.users ADD COLUMN first_name TEXT;
        RAISE NOTICE '✅ Added first_name column';
    ELSE
        RAISE NOTICE 'ℹ️ first_name column already exists';
    END IF;

    -- Add last_name column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'last_name'
    ) THEN
        ALTER TABLE public.users ADD COLUMN last_name TEXT;
        RAISE NOTICE '✅ Added last_name column';
    ELSE
        RAISE NOTICE 'ℹ️ last_name column already exists';
    END IF;

    -- Add profile_image column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'profile_image'
    ) THEN
        ALTER TABLE public.users ADD COLUMN profile_image TEXT;
        RAISE NOTICE '✅ Added profile_image column';
    ELSE
        RAISE NOTICE 'ℹ️ profile_image column already exists';
    END IF;

    -- Add country column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'country'
    ) THEN
        ALTER TABLE public.users ADD COLUMN country TEXT;
        RAISE NOTICE '✅ Added country column';
    ELSE
        RAISE NOTICE 'ℹ️ country column already exists';
    END IF;

    -- Add created_at column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'created_at'
    ) THEN
        ALTER TABLE public.users ADD COLUMN created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
        RAISE NOTICE '✅ Added created_at column';
    ELSE
        RAISE NOTICE 'ℹ️ created_at column already exists';
    END IF;

    -- Add updated_at column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'users' 
        AND column_name = 'updated_at'
    ) THEN
        ALTER TABLE public.users ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
        RAISE NOTICE '✅ Added updated_at column';
    ELSE
        RAISE NOTICE 'ℹ️ updated_at column already exists';
    END IF;
END $$;

-- Step 2: Sync auth_id with id for all existing users
UPDATE public.users SET auth_id = id WHERE auth_id IS NULL;

-- Step 3: Enable RLS if not already enabled
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Step 4: Drop existing policies (safe - won't error if they don't exist)
DROP POLICY IF EXISTS "Users can insert own data" ON public.users;
DROP POLICY IF EXISTS "Users can read own data" ON public.users;
DROP POLICY IF EXISTS "Users can update own data" ON public.users;
DROP POLICY IF EXISTS "Users can delete own data" ON public.users;
DROP POLICY IF EXISTS "Admins can manage all users" ON public.users;

-- Step 5: Create new comprehensive policies
CREATE POLICY "Users can insert own data" ON public.users
  FOR INSERT 
  WITH CHECK (
    auth.uid() = id OR auth.uid() = auth_id
  );

CREATE POLICY "Users can read own data" ON public.users
  FOR SELECT 
  USING (
    auth.uid() = id OR auth.uid() = auth_id
  );

-- CRITICAL: This allows users to update their publisher status
CREATE POLICY "Users can update own data" ON public.users
  FOR UPDATE 
  USING (
    auth.uid() = id OR auth.uid() = auth_id
  )
  WITH CHECK (
    auth.uid() = id OR auth.uid() = auth_id
  );

CREATE POLICY "Users can delete own data" ON public.users
  FOR DELETE 
  USING (
    auth.uid() = id OR auth.uid() = auth_id
  );

CREATE POLICY "Admins can manage all users" ON public.users
  FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE (auth.uid() = id OR auth.uid() = auth_id) 
      AND is_admin = true
    )
  );

-- Step 6: Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_auth_id ON public.users(auth_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_is_book_seller ON public.users(is_book_seller) WHERE is_book_seller = true;
CREATE INDEX IF NOT EXISTS idx_users_is_product_seller ON public.users(is_product_seller) WHERE is_product_seller = true;
CREATE INDEX IF NOT EXISTS idx_users_is_admin ON public.users(is_admin) WHERE is_admin = true;

-- Step 7: Verification
DO $$ 
DECLARE
    user_count INTEGER;
    column_count INTEGER;
    policy_count INTEGER;
BEGIN
    -- Count users
    SELECT COUNT(*) INTO user_count FROM public.users;
    
    -- Count columns
    SELECT COUNT(*) INTO column_count 
    FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'users';
    
    -- Count policies
    SELECT COUNT(*) INTO policy_count 
    FROM pg_policies 
    WHERE tablename = 'users';
    
    RAISE NOTICE '';
    RAISE NOTICE '============================================';
    RAISE NOTICE '✅ PUBLISHER FIX COMPLETED!';
    RAISE NOTICE '============================================';
    RAISE NOTICE 'Database Status:';
    RAISE NOTICE '  • Total users: %', user_count;
    RAISE NOTICE '  • Columns in users table: %', column_count;
    RAISE NOTICE '  • RLS policies: %', policy_count;
    RAISE NOTICE '';
    RAISE NOTICE 'Next Steps:';
    RAISE NOTICE '  1. Run the verification query below';
    RAISE NOTICE '  2. Clear browser cache';
    RAISE NOTICE '  3. Log out and log back in';
    RAISE NOTICE '  4. Test "Become a Publisher" button';
    RAISE NOTICE '============================================';
    RAISE NOTICE '';
END $$;

-- Step 8: Show current table structure
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'users'
ORDER BY ordinal_position;
