-- ============================================
-- EMERGENCY RECOVERY - Fix Preview Loading
-- ============================================
-- Run this IMMEDIATELY to restore your app
-- ============================================

SELECT '🚨 EMERGENCY RECOVERY STARTING...' as status;

-- Step 1: Check what columns currently exist in users table
SELECT 
    '📊 Current users table structure:' as info;

SELECT 
    column_name,
    data_type
FROM information_schema.columns
WHERE table_schema = 'public' 
    AND table_name = 'users'
ORDER BY ordinal_position;

-- Step 2: Add back any columns your app might be expecting
SELECT '🔧 Adding missing columns...' as status;

-- These are columns your AuthContext.tsx might be looking for
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS first_name TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS last_name TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS is_product_seller BOOLEAN DEFAULT false;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS is_book_seller BOOLEAN DEFAULT false;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT false;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS auth_id UUID;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS country TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS profile_image TEXT;

-- Step 3: If full_name exists, populate first_name and last_name from it
DO $$
DECLARE
    has_full_name BOOLEAN;
    has_first_name BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'full_name'
    ) INTO has_full_name;
    
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'first_name'
    ) INTO has_first_name;
    
    IF has_full_name AND has_first_name THEN
        -- Populate first_name and last_name from full_name
        UPDATE public.users
        SET 
            first_name = COALESCE(
                NULLIF(SPLIT_PART(full_name, ' ', 1), ''),
                first_name,
                'User'
            ),
            last_name = COALESCE(
                NULLIF(SPLIT_PART(full_name, ' ', 2), ''),
                last_name,
                ''
            )
        WHERE first_name IS NULL OR first_name = '';
        
        RAISE NOTICE 'Populated first_name and last_name from full_name';
    END IF;
END $$;

-- Step 4: Ensure auth_id is populated from id
UPDATE public.users
SET auth_id = id
WHERE auth_id IS NULL;

-- Step 5: Ensure role is set correctly based on seller flags
UPDATE public.users
SET role = CASE
    WHEN is_admin = true THEN 'admin'
    WHEN is_product_seller = true OR is_book_seller = true THEN 'seller'
    ELSE 'customer'
END
WHERE role IS NULL OR role = '';

-- Step 6: Update the trigger to handle BOTH old and new column formats
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
    user_full_name TEXT;
    user_first_name TEXT;
    user_last_name TEXT;
    user_role TEXT;
BEGIN
    -- Extract names from metadata
    user_first_name := COALESCE(
        NEW.raw_user_meta_data->>'first_name',
        NEW.raw_user_meta_data->>'firstName',
        SPLIT_PART(COALESCE(NEW.raw_user_meta_data->>'full_name', ''), ' ', 1),
        ''
    );
    
    user_last_name := COALESCE(
        NEW.raw_user_meta_data->>'last_name',
        NEW.raw_user_meta_data->>'lastName',
        SPLIT_PART(COALESCE(NEW.raw_user_meta_data->>'full_name', ''), ' ', 2),
        ''
    );
    
    user_full_name := TRIM(CONCAT(user_first_name, ' ', user_last_name));
    IF user_full_name = '' THEN
        user_full_name := SPLIT_PART(NEW.email, '@', 1);
    END IF;
    
    -- Extract role
    user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'customer');
    
    RAISE LOG 'Creating user record for: %, role: %', NEW.email, user_role;
    
    -- Insert with ALL possible columns
    INSERT INTO public.users (
        id,
        auth_id,
        email,
        full_name,
        first_name,
        last_name,
        role,
        is_admin,
        is_product_seller,
        is_book_seller,
        avatar_url,
        profile_image,
        created_at,
        updated_at
    )
    VALUES (
        NEW.id,
        NEW.id,
        NEW.email,
        user_full_name,
        user_first_name,
        user_last_name,
        user_role,
        (user_role = 'admin'),
        (user_role = 'seller'),
        false,
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
        NOW(),
        NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        full_name = EXCLUDED.full_name,
        first_name = EXCLUDED.first_name,
        last_name = EXCLUDED.last_name,
        updated_at = NOW();
    
    RAISE LOG 'User record created successfully for: %', NEW.email;
    RETURN NEW;
    
EXCEPTION
    WHEN OTHERS THEN
        RAISE WARNING 'Error in handle_new_user for %: % (SQLSTATE: %)', 
            NEW.email, SQLERRM, SQLSTATE;
        RETURN NEW;
END;
$$;

-- Recreate trigger
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Step 7: Ensure all existing users have proper data
UPDATE public.users
SET 
    auth_id = COALESCE(auth_id, id),
    first_name = COALESCE(first_name, SPLIT_PART(full_name, ' ', 1), 'User'),
    last_name = COALESCE(last_name, SPLIT_PART(full_name, ' ', 2), ''),
    is_admin = COALESCE(is_admin, false),
    is_product_seller = COALESCE(is_product_seller, false),
    is_book_seller = COALESCE(is_book_seller, false),
    profile_image = COALESCE(profile_image, avatar_url, '')
WHERE auth_id IS NULL 
    OR first_name IS NULL 
    OR is_admin IS NULL;

-- Step 8: Grant all necessary permissions
GRANT ALL ON public.users TO authenticated, service_role;
GRANT SELECT ON public.users TO anon;

SELECT '✅ EMERGENCY RECOVERY COMPLETE!' as status;

SELECT 
    '📋 Users table now has these columns:' as info;

SELECT 
    column_name,
    data_type,
    CASE WHEN is_nullable = 'YES' THEN '✓' ELSE '✗' END as nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
    AND table_name = 'users'
ORDER BY ordinal_position;

SELECT '🎯 Try loading your app now!' as next_step;
