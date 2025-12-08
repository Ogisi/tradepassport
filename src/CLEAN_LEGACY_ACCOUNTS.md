# Clean Legacy Accounts Guide

## Overview
This guide helps you remove old/legacy user accounts from your Supabase database so you can recreate them with the same email addresses.

## ⚠️ Important Warning
**Deleting user accounts is permanent and cannot be undone!** Make sure you:
- Have no critical data in your current database
- Are in development/testing phase
- Have backups if needed

## Understanding the Problem

Legacy accounts may have:
- Old database schema (missing new columns)
- Inconsistent data formats
- Broken relationships between tables
- Auth users without corresponding database records (or vice versa)

## Solution Options

### Option 1: Complete Database Reset (Recommended for Development)
**Best for:** Fresh start, no important data to keep

### Option 2: Selective User Deletion
**Best for:** Keep some data, remove specific users

### Option 3: Fix Legacy Account Data
**Best for:** Keep accounts, update their data structure

---

## Option 1: Complete Database Reset

This completely wipes all data and gives you a fresh start.

### Step 1: Access Supabase SQL Editor
1. Go to https://supabase.com/dashboard
2. Select your project
3. Click **SQL Editor** in the left sidebar
4. Click **New query**

### Step 2: Delete All Data (Run in Order)

```sql
-- 1. Delete all auth users (this cascades to user data)
-- CAUTION: This deletes ALL users including admins!
DELETE FROM auth.users;

-- 2. Verify users table is empty
SELECT COUNT(*) FROM users;

-- 3. Clean up related tables (if not auto-deleted by cascade)
DELETE FROM seller_profiles;
DELETE FROM products;
DELETE FROM orders;
DELETE FROM order_items;
DELETE FROM transactions;
DELETE FROM digital_products;
DELETE FROM product_reviews;
DELETE FROM cart_items;

-- 4. Verify all tables are empty
SELECT 
  'users' as table_name, COUNT(*) as count FROM users
UNION ALL
SELECT 'seller_profiles', COUNT(*) FROM seller_profiles
UNION ALL
SELECT 'products', COUNT(*) FROM products
UNION ALL
SELECT 'orders', COUNT(*) FROM orders
UNION ALL
SELECT 'digital_products', COUNT(*) FROM digital_products;
```

### Step 3: Reset Sequences (Optional)
If you want IDs to start from 1 again:

```sql
-- Reset auto-increment sequences
ALTER SEQUENCE IF EXISTS products_id_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS orders_id_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS order_items_id_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS transactions_id_seq RESTART WITH 1;
```

---

## Option 2: Selective User Deletion

Delete specific users by email while keeping others.

### Step 1: Find Users to Delete

```sql
-- List all users
SELECT id, email, created_at FROM auth.users ORDER BY created_at DESC;

-- List users with their database records
SELECT 
  u.id,
  u.email,
  users.first_name,
  users.last_name,
  users.isSeller,
  u.created_at
FROM auth.users u
LEFT JOIN users ON users.id = u.id
ORDER BY u.created_at DESC;
```

### Step 2: Delete Specific User

Replace `'user@example.com'` with the actual email:

```sql
-- Get the user ID first
SELECT id FROM auth.users WHERE email = 'user@example.com';

-- Delete user and all related data (replace USER_ID_HERE)
DO $$
DECLARE
  user_uuid UUID;
BEGIN
  -- Get user ID
  SELECT id INTO user_uuid FROM auth.users WHERE email = 'user@example.com';
  
  IF user_uuid IS NOT NULL THEN
    -- Delete related data first
    DELETE FROM cart_items WHERE user_id = user_uuid;
    DELETE FROM product_reviews WHERE user_id = user_uuid;
    DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE user_id = user_uuid);
    DELETE FROM orders WHERE user_id = user_uuid;
    DELETE FROM transactions WHERE seller_id = user_uuid;
    DELETE FROM products WHERE seller_id = user_uuid;
    DELETE FROM digital_products WHERE seller_id = user_uuid;
    DELETE FROM seller_profiles WHERE user_id = user_uuid;
    DELETE FROM users WHERE id = user_uuid;
    DELETE FROM auth.users WHERE id = user_uuid;
    
    RAISE NOTICE 'User % deleted successfully', 'user@example.com';
  ELSE
    RAISE NOTICE 'User % not found', 'user@example.com';
  END IF;
END $$;
```

### Step 3: Delete Multiple Users

```sql
-- Delete multiple users at once
DO $$
DECLARE
  emails_to_delete TEXT[] := ARRAY['user1@example.com', 'user2@example.com', 'user3@example.com'];
  email TEXT;
  user_uuid UUID;
BEGIN
  FOREACH email IN ARRAY emails_to_delete
  LOOP
    SELECT id INTO user_uuid FROM auth.users WHERE auth.users.email = email;
    
    IF user_uuid IS NOT NULL THEN
      DELETE FROM cart_items WHERE user_id = user_uuid;
      DELETE FROM product_reviews WHERE user_id = user_uuid;
      DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE user_id = user_uuid);
      DELETE FROM orders WHERE user_id = user_uuid;
      DELETE FROM transactions WHERE seller_id = user_uuid;
      DELETE FROM products WHERE seller_id = user_uuid;
      DELETE FROM digital_products WHERE seller_id = user_uuid;
      DELETE FROM seller_profiles WHERE user_id = user_uuid;
      DELETE FROM users WHERE id = user_uuid;
      DELETE FROM auth.users WHERE id = user_uuid;
      
      RAISE NOTICE 'Deleted user: %', email;
    END IF;
  END LOOP;
END $$;
```

---

## Option 3: Fix Legacy Account Data

Update existing accounts to match new schema.

### Step 1: Check for Missing Columns

```sql
-- Check if users have all required columns
SELECT 
  id,
  email,
  first_name,
  last_name,
  isSeller,
  isProductSeller,
  isBookSeller,
  isAdmin,
  country,
  profile_image
FROM users
LIMIT 5;

-- Check for NULL values
SELECT 
  COUNT(*) FILTER (WHERE first_name IS NULL) as missing_first_name,
  COUNT(*) FILTER (WHERE last_name IS NULL) as missing_last_name,
  COUNT(*) FILTER (WHERE isProductSeller IS NULL) as missing_isProductSeller,
  COUNT(*) FILTER (WHERE isBookSeller IS NULL) as missing_isBookSeller,
  COUNT(*) FILTER (WHERE isAdmin IS NULL) as missing_isAdmin
FROM users;
```

### Step 2: Fix Missing Data

```sql
-- Update legacy accounts with default values
UPDATE users 
SET 
  first_name = COALESCE(first_name, 'User'),
  last_name = COALESCE(last_name, ''),
  isProductSeller = COALESCE(isProductSeller, isSeller, false),
  isBookSeller = COALESCE(isBookSeller, false),
  isAdmin = COALESCE(isAdmin, false),
  country = COALESCE(country, ''),
  profile_image = COALESCE(profile_image, '')
WHERE first_name IS NULL 
   OR isProductSeller IS NULL 
   OR isBookSeller IS NULL 
   OR isAdmin IS NULL;

-- Verify the update
SELECT COUNT(*) as fixed_users FROM users 
WHERE first_name IS NOT NULL 
  AND isProductSeller IS NOT NULL 
  AND isBookSeller IS NOT NULL;
```

---

## Quick Cleanup Script

Here's a complete script to clean everything and start fresh:

```sql
-- ========================================
-- COMPLETE DATABASE CLEANUP SCRIPT
-- ⚠️ THIS DELETES ALL DATA - USE WITH CAUTION
-- ========================================

-- Step 1: Disable RLS temporarily (optional, for cleanup)
-- ALTER TABLE users DISABLE ROW LEVEL SECURITY;

-- Step 2: Delete all data in correct order (respects foreign keys)
DO $$
BEGIN
  RAISE NOTICE 'Starting cleanup...';
  
  -- Delete dependent data first
  DELETE FROM cart_items;
  RAISE NOTICE 'Deleted cart items';
  
  DELETE FROM product_reviews;
  RAISE NOTICE 'Deleted product reviews';
  
  DELETE FROM order_items;
  RAISE NOTICE 'Deleted order items';
  
  DELETE FROM orders;
  RAISE NOTICE 'Deleted orders';
  
  DELETE FROM transactions;
  RAISE NOTICE 'Deleted transactions';
  
  DELETE FROM products;
  RAISE NOTICE 'Deleted products';
  
  DELETE FROM digital_products;
  RAISE NOTICE 'Deleted digital products';
  
  DELETE FROM seller_profiles;
  RAISE NOTICE 'Deleted seller profiles';
  
  DELETE FROM users;
  RAISE NOTICE 'Deleted users table records';
  
  -- Delete auth users last
  DELETE FROM auth.users;
  RAISE NOTICE 'Deleted auth users';
  
  RAISE NOTICE 'Cleanup complete!';
END $$;

-- Step 3: Verify cleanup
SELECT 
  'users' as table_name, COUNT(*) as remaining_records FROM users
UNION ALL
SELECT 'auth.users', COUNT(*) FROM auth.users
UNION ALL
SELECT 'products', COUNT(*) FROM products
UNION ALL
SELECT 'orders', COUNT(*) FROM orders
UNION ALL
SELECT 'seller_profiles', COUNT(*) FROM seller_profiles;

-- Step 4: Re-enable RLS (if disabled)
-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;
```

---

## After Cleanup: Create New Test Accounts

### Using the UI (Recommended)
1. Go to your TradePassport login page
2. Click "Sign up"
3. Create new accounts with desired emails
4. System will create both auth.users and users table records

### Using SQL (Advanced)
```sql
-- Create admin user manually (after cleanup)
-- Note: Password must be hashed, so it's better to use the UI
-- This is just for reference

-- 1. Create in your app UI, then update to admin:
UPDATE users 
SET isAdmin = true 
WHERE email = 'admin@tradepassport.com';
```

---

## Troubleshooting Login Issues

### Issue: "User exists in auth but not in database"

```sql
-- Find orphaned auth users
SELECT u.id, u.email, u.created_at
FROM auth.users u
LEFT JOIN users ON users.id = u.id
WHERE users.id IS NULL;

-- Fix by creating database record
INSERT INTO users (id, email, first_name, last_name, isSeller, isProductSeller, isBookSeller, isAdmin)
SELECT 
  u.id,
  u.email,
  COALESCE(u.raw_user_meta_data->>'first_name', 'User'),
  COALESCE(u.raw_user_meta_data->>'last_name', ''),
  false,
  false,
  false,
  false
FROM auth.users u
LEFT JOIN users ON users.id = u.id
WHERE users.id IS NULL;
```

### Issue: "User exists in database but not in auth"

```sql
-- Find orphaned database users
SELECT u.id, u.email, u.first_name, u.last_name
FROM users u
LEFT JOIN auth.users au ON au.id = u.id
WHERE au.id IS NULL;

-- Delete orphaned database records
DELETE FROM users
WHERE id IN (
  SELECT u.id
  FROM users u
  LEFT JOIN auth.users au ON au.id = u.id
  WHERE au.id IS NULL
);
```

### Issue: "Email already exists" error

```sql
-- Check if email exists in auth
SELECT id, email, created_at FROM auth.users WHERE email = 'user@example.com';

-- Check if email exists in database
SELECT id, email, first_name, last_name FROM users WHERE email = 'user@example.com';

-- Delete if needed (see selective deletion above)
```

---

## Prevention: Schema Validation

Add this query to check database health:

```sql
-- Database Health Check
WITH auth_users AS (
  SELECT id, email FROM auth.users
),
db_users AS (
  SELECT id, email FROM users
)
SELECT 
  'Total Auth Users' as metric, COUNT(*)::text as value FROM auth_users
UNION ALL
SELECT 'Total DB Users', COUNT(*)::text FROM db_users
UNION ALL
SELECT 'Orphaned Auth Users', COUNT(*)::text 
FROM auth_users au
LEFT JOIN db_users du ON au.id = du.id
WHERE du.id IS NULL
UNION ALL
SELECT 'Orphaned DB Users', COUNT(*)::text 
FROM db_users du
LEFT JOIN auth_users au ON du.id = au.id
WHERE au.id IS NULL
UNION ALL
SELECT 'Users Missing First Name', COUNT(*)::text 
FROM users WHERE first_name IS NULL OR first_name = ''
UNION ALL
SELECT 'Admin Users', COUNT(*)::text 
FROM users WHERE isAdmin = true;
```

---

## Best Practices

### For Development:
1. **Clean regularly** - Reset database when schema changes
2. **Use test emails** - Use `test+1@example.com`, `test+2@example.com` format
3. **Document test accounts** - Keep a list of test credentials

### For Production:
1. **Never delete all users** - Use selective deletion only
2. **Backup first** - Always export data before deletion
3. **Test in staging** - Never run cleanup scripts in production without testing
4. **User consent** - Only delete accounts with user permission

---

## Quick Reference Commands

### Delete all data (fresh start):
```sql
DELETE FROM auth.users;
```

### Delete one user:
```sql
DELETE FROM auth.users WHERE email = 'user@example.com';
```

### Count users:
```sql
SELECT COUNT(*) FROM auth.users;
SELECT COUNT(*) FROM users;
```

### Find your email:
```sql
SELECT * FROM auth.users WHERE email LIKE '%yourname%';
```

---

## Need Help?

If you encounter errors:
1. Check the error message in Supabase SQL Editor
2. Verify foreign key constraints
3. Check RLS policies aren't blocking deletion
4. Make sure you have proper permissions
5. Try deleting related data first, then users

## Summary

✅ **Safest Option**: Complete reset (Option 1) during development  
✅ **Most Control**: Selective deletion (Option 2) for specific users  
✅ **Data Preservation**: Fix legacy data (Option 3) if you want to keep accounts

Choose the option that best fits your situation!
