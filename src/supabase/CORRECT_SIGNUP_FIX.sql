-- ============================================
-- CORRECT SIGNUP FIX - Works with Your App
-- ============================================
-- This version uses the EXACT columns your AuthContext expects
-- Run QUICK_APP_RECOVERY.sql first if your app isn't loading!
-- ============================================

SELECT '🔧 STARTING CORRECT SIGNUP FIX...' as status;

-- Step 1: Ensure ALL required columns exist
SELECT '📦 Ensuring all required columns exist...' as step;

ALTER TABLE public.users ADD COLUMN IF NOT EXISTS id UUID PRIMARY KEY;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS auth_id UUID;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS email TEXT UNIQUE;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS first_name TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS last_name TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS full_name TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'customer';
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT false;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS is_product_seller BOOLEAN DEFAULT false;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS is_book_seller BOOLEAN DEFAULT false;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS country TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS profile_image TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Step 2: Ensure auth_id is populated for existing users
UPDATE public.users SET auth_id = id WHERE auth_id IS NULL;

-- Step 3: Drop and recreate trigger with CORRECT column names
SELECT '⚙️ Creating trigger function...' as step;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
    user_first_name TEXT;
    user_last_name TEXT;
    user_full_name TEXT;
    user_role TEXT;
BEGIN
    -- Extract first name
    user_first_name := COALESCE(
        NEW.raw_user_meta_data->>'first_name',
        NEW.raw_user_meta_data->>'firstName',
        SPLIT_PART(COALESCE(NEW.raw_user_meta_data->>'full_name', ''), ' ', 1),
        SPLIT_PART(NEW.email, '@', 1),
        'User'
    );
    
    -- Extract last name
    user_last_name := COALESCE(
        NEW.raw_user_meta_data->>'last_name',
        NEW.raw_user_meta_data->>'lastName',
        NULLIF(SPLIT_PART(COALESCE(NEW.raw_user_meta_data->>'full_name', ''), ' ', 2), ''),
        ''
    );
    
    -- Build full name
    user_full_name := TRIM(CONCAT(user_first_name, ' ', user_last_name));
    
    -- Extract role
    user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'customer');
    IF user_role NOT IN ('customer', 'seller', 'admin', 'publisher') THEN
        user_role := 'customer';
    END IF;
    
    RAISE LOG 'Creating user: % (role: %)', NEW.email, user_role;
    
    -- Insert with ALL columns your app expects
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
        first_name = EXCLUDED.first_name,
        last_name = EXCLUDED.last_name,
        full_name = EXCLUDED.full_name,
        avatar_url = EXCLUDED.avatar_url,
        profile_image = EXCLUDED.profile_image,
        updated_at = NOW();
    
    RAISE LOG 'User created successfully: %', NEW.email;
    RETURN NEW;
    
EXCEPTION
    WHEN OTHERS THEN
        RAISE WARNING 'Error in handle_new_user for %: %', NEW.email, SQLERRM;
        RETURN NEW;
END;
$$;

-- Step 4: Create trigger
SELECT '⚙️ Creating trigger...' as step;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Step 5: Fix RLS policies
SELECT '🔒 Updating RLS policies...' as step;

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "users_service_role_all" ON public.users;
DROP POLICY IF EXISTS "users_select_own" ON public.users;
DROP POLICY IF EXISTS "users_select_admin" ON public.users;
DROP POLICY IF EXISTS "users_insert_own" ON public.users;
DROP POLICY IF EXISTS "users_insert_service" ON public.users;
DROP POLICY IF EXISTS "users_update_own" ON public.users;
DROP POLICY IF EXISTS "users_update_admin" ON public.users;

-- Create new policies
CREATE POLICY "users_service_role_all"
    ON public.users FOR ALL TO service_role
    USING (true) WITH CHECK (true);

CREATE POLICY "users_select_own"
    ON public.users FOR SELECT TO authenticated
    USING (auth.uid() = id);

CREATE POLICY "users_select_admin"
    ON public.users FOR SELECT TO authenticated
    USING (EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND (role = 'admin' OR is_admin = true)
    ));

CREATE POLICY "users_insert_own"
    ON public.users FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = id);

CREATE POLICY "users_update_own"
    ON public.users FOR UPDATE TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

CREATE POLICY "users_update_admin"
    ON public.users FOR UPDATE TO authenticated
    USING (EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND (role = 'admin' OR is_admin = true)
    ));

-- Step 6: Grant permissions
SELECT '🔑 Granting permissions...' as step;

GRANT ALL ON public.users TO service_role, authenticated;
GRANT SELECT ON public.users TO anon;

-- Step 7: Verify
SELECT '✅ SIGNUP FIX COMPLETE!' as status;

SELECT 
    'Columns in users table: ' || COUNT(*)::TEXT as verification
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'users';

SELECT 
    column_name,
    data_type,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'users'
ORDER BY ordinal_position;

SELECT '🎯 Your app should now load AND signup should work!' as result;
