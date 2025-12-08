# 🔍 Signup Issue Diagnosis Guide

## The Problem
You're getting a "setup not complete" error when trying to create a new account.

## Quick Fix - Run This Diagnostic

### Step 1: Open Diagnostic Tool
Go to: **`?page=signup-diagnostic`**

This will:
- ✅ Test the complete signup flow
- ✅ Show exactly where it's failing
- ✅ Check if there's a database trigger
- ✅ Test RLS policies
- ✅ Auto-cleanup test data

### Step 2: Check the Results

The diagnostic will tell you one of these:

#### ✅ **Good**: "User FOUND in database (created by trigger)"
- Your database has an automatic trigger
- The signup flow should work
- If you still get errors, it's a different issue

#### ❌ **Bad**: "Manual insert failed: permission denied"
- **Problem**: RLS policy is blocking user creation
- **Fix**: Run this SQL in Supabase:

```sql
-- Allow users to create their own record during signup
CREATE POLICY "Users can insert their own record"
ON public.users
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);
```

#### ❌ **Bad**: "Manual insert failed: duplicate key"
- **Problem**: User already exists
- **Fix**: Try logging in instead of signing up
- Or delete the existing user first

#### ❌ **Bad**: Other database error
- Copy the error message
- Share it so we can fix the specific issue

---

## Manual Check (Alternative)

If the diagnostic doesn't work, check manually:

### 1. Check for Database Trigger
Run this SQL in Supabase:

```sql
-- Check if there's a trigger to auto-create users
SELECT 
  trigger_name, 
  event_manipulation, 
  action_statement
FROM information_schema.triggers
WHERE event_object_table = 'users'
  AND trigger_schema = 'public';
```

**If you see a trigger**: Good! Users should be created automatically.

**If no trigger**: You need the RLS policy from above.

### 2. Check RLS Policies
Run this SQL:

```sql
-- Check existing RLS policies on users table
SELECT 
  polname as policy_name,
  polcmd as command,
  qual as using_expression,
  with_check as check_expression
FROM pg_policies
WHERE tablename = 'users'
  AND schemaname = 'public';
```

**Look for**: A policy that allows INSERT for authenticated users.

**If missing**: Run the INSERT policy SQL from above.

### 3. Test User Creation Manually
Run this SQL (replace with a test email):

```sql
-- Test creating a user record
INSERT INTO public.users (
  id,
  auth_id,
  email,
  first_name,
  last_name,
  is_product_seller,
  is_book_seller,
  is_admin
) VALUES (
  gen_random_uuid(),
  gen_random_uuid(),
  'test@example.com',
  'Test',
  'User',
  false,
  false,
  false
);
```

**If successful**: The table structure is fine, it's an RLS issue.

**If fails**: There's a database constraint or schema issue.

---

## Common Root Causes

### 1. **Missing INSERT RLS Policy**
**Symptom**: "permission denied for table users"

**Fix**:
```sql
CREATE POLICY "Users can insert their own record"
ON public.users
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);
```

### 2. **Trigger Exists but Failing**
**Symptom**: Auth user created, but no database record

**Fix**: Check trigger function:
```sql
-- See the trigger function code
SELECT prosrc 
FROM pg_proc 
WHERE proname LIKE '%handle_new_user%';
```

Look for errors in the function logic.

### 3. **Column Mismatch**
**Symptom**: "column does not exist" or "null value in column"

**Fix**: Check required columns:
```sql
-- See table structure
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_name = 'users'
  AND table_schema = 'public'
ORDER BY ordinal_position;
```

Make sure these columns exist and match the code:
- `id` (uuid, not null)
- `auth_id` (uuid, not null)
- `email` (text, not null, unique)
- `first_name` (text, nullable)
- `last_name` (text, nullable)
- `is_product_seller` (boolean, default false)
- `is_book_seller` (boolean, default false)
- `is_admin` (boolean, default false)
- `created_at` (timestamp, default now())

---

## Still Not Working?

If you've tried everything above:

1. **Open browser console** (F12)
2. **Try to signup again**
3. **Copy ALL error messages** from the console
4. **Copy the diagnostic results** from ?page=signup-diagnostic
5. **Share them** so we can identify the exact issue

---

## Quick Links

- 🔍 Run Diagnostic: `?page=signup-diagnostic`
- 🔧 Emergency Login Fix: `?page=emergency-fix`
- 📊 Database Diagnostic: `?page=db-diagnostic`
