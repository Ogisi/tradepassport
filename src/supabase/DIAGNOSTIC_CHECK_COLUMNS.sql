-- ============================================================
-- DIAGNOSTIC: Check what columns actually exist in users table
-- ============================================================
-- Run this FIRST to see what you have
-- ============================================================

-- Check all columns in users table
SELECT 
    column_name,
    data_type,
    column_default,
    is_nullable,
    character_maximum_length
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'users'
ORDER BY ordinal_position;

-- Show a sample user record to see actual structure
SELECT * FROM users LIMIT 1;

-- Count users
SELECT COUNT(*) as total_users FROM users;
