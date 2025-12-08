-- ============================================
-- QUICK APP RECOVERY - RUN THIS NOW!
-- ============================================
-- This adds the missing columns your app needs
-- ============================================

-- Add all missing columns that AuthContext.tsx expects
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS first_name TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS last_name TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS is_product_seller BOOLEAN DEFAULT false;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS is_book_seller BOOLEAN DEFAULT false;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT false;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS auth_id UUID;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS country TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS profile_image TEXT;

-- Populate auth_id from id
UPDATE public.users SET auth_id = id WHERE auth_id IS NULL;

-- If you have full_name, split it into first_name and last_name
UPDATE public.users
SET 
    first_name = COALESCE(first_name, SPLIT_PART(full_name, ' ', 1), 'User'),
    last_name = COALESCE(last_name, SPLIT_PART(full_name, ' ', 2), '')
WHERE first_name IS NULL;

-- Set default values for boolean fields
UPDATE public.users
SET 
    is_admin = COALESCE(is_admin, CASE WHEN role = 'admin' THEN true ELSE false END),
    is_product_seller = COALESCE(is_product_seller, CASE WHEN role = 'seller' THEN true ELSE false END),
    is_book_seller = COALESCE(is_book_seller, false)
WHERE is_admin IS NULL OR is_product_seller IS NULL;

-- Set profile_image from avatar_url if available
UPDATE public.users
SET profile_image = COALESCE(profile_image, avatar_url, '')
WHERE profile_image IS NULL;

SELECT '✅ APP RECOVERY COMPLETE - Your preview should load now!' as status;
