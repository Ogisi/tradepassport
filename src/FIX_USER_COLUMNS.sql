-- FIX USER COLUMNS - CRITICAL
-- This fixes the column naming mismatch that causes "user data not found" errors

-- The problem: schema.sql uses snake_case (is_product_seller) but code uses camelCase (isProductSeller)
-- The fix: Add camelCase column aliases or rename columns

-- OPTION 1: Add camelCase columns (RECOMMENDED - NO DATA LOSS)
-- This keeps both naming conventions working

-- Check if columns exist first
DO $$ 
BEGIN
    -- Add isProductSeller if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='users' AND column_name='isProductSeller') THEN
        ALTER TABLE users ADD COLUMN "isProductSeller" BOOLEAN;
        -- Copy data from snake_case column if it exists
        IF EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='users' AND column_name='is_product_seller') THEN
            UPDATE users SET "isProductSeller" = is_product_seller;
        END IF;
    END IF;

    -- Add isBookSeller if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='users' AND column_name='isBookSeller') THEN
        ALTER TABLE users ADD COLUMN "isBookSeller" BOOLEAN;
        IF EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='users' AND column_name='is_book_seller') THEN
            UPDATE users SET "isBookSeller" = is_book_seller;
        END IF;
    END IF;

    -- Add isAdmin if it doesn't exist  
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='users' AND column_name='isAdmin') THEN
        ALTER TABLE users ADD COLUMN "isAdmin" BOOLEAN;
        IF EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='users' AND column_name='is_admin') THEN
            UPDATE users SET "isAdmin" = is_admin;
        END IF;
    END IF;

    -- Add isSeller (legacy compatibility)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='users' AND column_name='isSeller') THEN
        ALTER TABLE users ADD COLUMN "isSeller" BOOLEAN;
        -- Set isSeller = true if either isProductSeller or isBookSeller is true
        UPDATE users SET "isSeller" = COALESCE("isProductSeller", false) OR COALESCE("isBookSeller", false);
    END IF;

    -- Add firstName and lastName aliases
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='users' AND column_name='firstName') THEN
        ALTER TABLE users ADD COLUMN "firstName" TEXT;
        IF EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='users' AND column_name='first_name') THEN
            UPDATE users SET "firstName" = first_name;
        END IF;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='users' AND column_name='lastName') THEN
        ALTER TABLE users ADD COLUMN "lastName" TEXT;
        IF EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='users' AND column_name='last_name') THEN
            UPDATE users SET "lastName" = last_name;
        END IF;
    END IF;

    -- Add profileImage alias
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='users' AND column_name='profileImage') THEN
        ALTER TABLE users ADD COLUMN "profileImage" TEXT;
        IF EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='users' AND column_name='profile_image') THEN
            UPDATE users SET "profileImage" = profile_image;
        END IF;
    END IF;
END $$;

-- Set defaults for boolean columns to prevent NULL errors
UPDATE users SET "isProductSeller" = COALESCE("isProductSeller", false) WHERE "isProductSeller" IS NULL;
UPDATE users SET "isBookSeller" = COALESCE("isBookSeller", false) WHERE "isBookSeller" IS NULL;
UPDATE users SET "isAdmin" = COALESCE("isAdmin", false) WHERE "isAdmin" IS NULL;
UPDATE users SET "isSeller" = COALESCE("isSeller", false) WHERE "isSeller" IS NULL;

-- Set NOT NULL constraints with defaults
ALTER TABLE users ALTER COLUMN "isProductSeller" SET DEFAULT false;
ALTER TABLE users ALTER COLUMN "isBookSeller" SET DEFAULT false;
ALTER TABLE users ALTER COLUMN "isAdmin" SET DEFAULT false;
ALTER TABLE users ALTER COLUMN "isSeller" SET DEFAULT false;

-- Create a function to keep both naming conventions in sync
CREATE OR REPLACE FUNCTION sync_user_columns()
RETURNS TRIGGER AS $$
BEGIN
    -- Sync snake_case to camelCase
    NEW."isProductSeller" := COALESCE(NEW.is_product_seller, NEW."isProductSeller", false);
    NEW."isBookSeller" := COALESCE(NEW.is_book_seller, NEW."isBookSeller", false);
    NEW."isAdmin" := COALESCE(NEW.is_admin, NEW."isAdmin", false);
    NEW."isSeller" := COALESCE(NEW."isProductSeller", false) OR COALESCE(NEW."isBookSeller", false);
    NEW."firstName" := COALESCE(NEW.first_name, NEW."firstName");
    NEW."lastName" := COALESCE(NEW.last_name, NEW."lastName");
    NEW."profileImage" := COALESCE(NEW.profile_image, NEW."profileImage");
    
    -- Sync camelCase back to snake_case (for consistency)
    NEW.is_product_seller := NEW."isProductSeller";
    NEW.is_book_seller := NEW."isBookSeller";
    NEW.is_admin := NEW."isAdmin";
    NEW.first_name := NEW."firstName";
    NEW.last_name := NEW."lastName";
    NEW.profile_image := NEW."profileImage";
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger if it doesn't exist
DROP TRIGGER IF EXISTS sync_user_columns_trigger ON users;
CREATE TRIGGER sync_user_columns_trigger
    BEFORE INSERT OR UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION sync_user_columns();

-- Verify columns exist
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'users'
AND column_name IN (
    'isProductSeller', 'isBookSeller', 'isAdmin', 'isSeller',
    'firstName', 'lastName', 'profileImage',
    'is_product_seller', 'is_book_seller', 'is_admin',
    'first_name', 'last_name', 'profile_image'
)
ORDER BY column_name;

-- Show all users with both column versions
SELECT 
    id,
    email,
    "firstName", first_name,
    "lastName", last_name,
    "isProductSeller", is_product_seller,
    "isBookSeller", is_book_seller,
    "isAdmin", is_admin
FROM users
LIMIT 5;
