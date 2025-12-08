# Fix "Failed to Fetch User Data" Error

## Your Issue

> "Tried to login and I kept getting can't fetch or failed to fetch user data. I started noticing this when I ran the SQL to add admin."

## What Happened

When you ran SQL to make yourself admin, something went wrong with your user data or RLS (Row Level Security) policies. The app can authenticate you, but can't read your profile from the database.

---

## 🚀 Quick Fix (2 Minutes)

### Option 1: Use the Diagnostic Tool (Easiest)

1. **Open the diagnostic tool:**
   ```
   http://localhost:5173?page=login-diagnostic
   ```

2. **Click "Run Full Diagnostic"**
   - It will show you exactly what's wrong

3. **Click "Try Auto-Fix"**
   - This will automatically repair your user data

4. **Try logging in again**
   - Should work now! ✅

### Option 2: Manual SQL Fix (If auto-fix doesn't work)

1. **Open Supabase Dashboard:**
   https://supabase.com/dashboard → SQL Editor

2. **Run this command:**
   ```sql
   -- Fix all users with missing fields
   UPDATE users 
   SET 
     first_name = COALESCE(first_name, 'User'),
     last_name = COALESCE(last_name, ''),
     isProductSeller = COALESCE(isProductSeller, isSeller, false),
     isBookSeller = COALESCE(isBookSeller, false),
     isAdmin = COALESCE(isAdmin, false)
   WHERE 
     first_name IS NULL 
     OR isProductSeller IS NULL 
     OR isBookSeller IS NULL 
     OR isAdmin IS NULL;
   ```

3. **Try logging in again**

### Option 3: Nuclear (Fresh Start)

If nothing else works:

```sql
-- Delete all users and start fresh
DELETE FROM auth.users;
```

Then sign up again through the app.

---

## 🔍 Understanding the Problem

### What Causes This Error?

**Scenario A: Missing User Record**
- You exist in `auth.users` (can login)
- But NOT in `users` table (can't fetch profile)
- Solution: Create the user record

**Scenario B: Missing Required Fields**
- You exist in both tables
- But some fields are `NULL` (isProductSeller, isBookSeller, isAdmin)
- App expects these fields to have values
- Solution: Set default values for missing fields

**Scenario C: RLS Policy Blocking Access**
- You exist and have all fields
- But RLS (Row Level Security) policy blocks the fetch
- Common after running custom SQL commands
- Solution: Check and fix RLS policies

---

## 🛠️ Detailed Diagnostics

### Step 1: Check Browser Console

Open browser DevTools (F12) and look for errors like:

```
❌ Error fetching user data: {code: "PGRST116", message: "..."}
❌ Error fetching user data: {code: "42501", message: "permission denied"}
```

**Error Codes:**
- `PGRST116` = User not found in users table
- `42501` = Permission denied (RLS policy issue)
- Other codes = Database/query issues

### Step 2: Use Login Diagnostic Tool

Access: `http://localhost:5173?page=login-diagnostic`

This tool will:
- ✅ Check if you're logged in
- ✅ Check if user record exists
- ✅ Check for missing fields
- ✅ Show detailed error information
- ✅ Provide one-click fixes

### Step 3: Manual Database Check

Run in Supabase SQL Editor:

```sql
-- Check if you exist in auth
SELECT id, email FROM auth.users WHERE email = 'your@email.com';

-- Check if you exist in users table
SELECT * FROM users WHERE email = 'your@email.com';

-- Compare both
SELECT 
  au.email as auth_email,
  u.email as db_email,
  u.first_name,
  u.isProductSeller,
  u.isBookSeller,
  u.isAdmin
FROM auth.users au
LEFT JOIN users u ON u.id = au.id
WHERE au.email = 'your@email.com';
```

**Expected Results:**
- ✅ Should show data in both auth and users table
- ✅ All fields should have values (not NULL)
- ❌ If `db_email` is NULL → User not in users table
- ❌ If any field is NULL → Missing data

---

## 🔧 Specific Fixes

### Fix 1: User Exists in Auth but NOT in Users Table

**Symptom:** Can login but immediately error

**SQL Fix:**
```sql
-- Find your user ID from auth
SELECT id, email FROM auth.users WHERE email = 'your@email.com';

-- Create user record (replace USER_ID and email)
INSERT INTO users (id, email, first_name, last_name, isSeller, isProductSeller, isBookSeller, isAdmin)
VALUES (
  'USER_ID_FROM_ABOVE',  -- Replace with actual ID
  'your@email.com',
  'Your',
  'Name',
  false,
  false,
  false,
  true  -- Set to true if you want admin
);
```

**Or use the auto-fix in the diagnostic tool!**

### Fix 2: Missing/NULL Fields

**Symptom:** User exists but some fields are NULL

**SQL Fix:**
```sql
-- Fix your specific user
UPDATE users 
SET 
  first_name = COALESCE(first_name, 'User'),
  last_name = COALESCE(last_name, ''),
  isProductSeller = COALESCE(isProductSeller, isSeller, false),
  isBookSeller = COALESCE(isBookSeller, false),
  isAdmin = COALESCE(isAdmin, true)  -- Set to true for admin
WHERE email = 'your@email.com';
```

### Fix 3: RLS Policy Blocking Access

**Symptom:** User exists with all fields but still can't fetch

**Check RLS Policies:**
```sql
-- View current RLS policies on users table
SELECT * FROM pg_policies WHERE tablename = 'users';
```

**Common Issue:** RLS enabled but no SELECT policy allowing users to read their own data

**Fix:** Create/update RLS policy:
```sql
-- Enable RLS (if not already)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Allow users to SELECT their own data
CREATE POLICY "Users can view their own data"
ON users
FOR SELECT
USING (auth.uid() = id);

-- Allow users to UPDATE their own data
CREATE POLICY "Users can update their own data"
ON users
FOR UPDATE
USING (auth.uid() = id);
```

**Or disable RLS temporarily for testing:**
```sql
-- ONLY FOR TESTING! Not for production!
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
```

---

## 📊 Diagnostic Checklist

Run through this checklist:

### Authentication
- [ ] Can you reach the login page?
- [ ] Does login form accept your credentials?
- [ ] Do you get an error message? (What does it say?)
- [ ] Check browser console - any red errors?

### Database
- [ ] Does your email exist in `auth.users`?
  ```sql
  SELECT * FROM auth.users WHERE email = 'your@email.com';
  ```
- [ ] Does your email exist in `users` table?
  ```sql
  SELECT * FROM users WHERE email = 'your@email.com';
  ```
- [ ] Do both have the same ID?
- [ ] Are all required fields filled?

### Data Integrity
- [ ] `first_name` has value? (not NULL)
- [ ] `last_name` has value? (not NULL)  
- [ ] `isProductSeller` is true/false? (not NULL)
- [ ] `isBookSeller` is true/false? (not NULL)
- [ ] `isAdmin` is true/false? (not NULL)

### RLS Policies
- [ ] Run: `SELECT * FROM pg_policies WHERE tablename = 'users';`
- [ ] Are there SELECT policies?
- [ ] Do policies allow `auth.uid() = id`?

---

## 🎯 Most Likely Cause

Based on "started after running SQL to add admin", most likely:

**You updated `isAdmin` but didn't update other fields**

Original SQL you might have run:
```sql
UPDATE users SET isAdmin = true WHERE email = 'your@email.com';
```

**Problem:** If `isProductSeller` or `isBookSeller` were NULL, they're still NULL

**Solution:** Run the complete update:
```sql
UPDATE users 
SET 
  isAdmin = true,
  isProductSeller = COALESCE(isProductSeller, false),
  isBookSeller = COALESCE(isBookSeller, false),
  first_name = COALESCE(first_name, 'Admin'),
  last_name = COALESCE(last_name, 'User')
WHERE email = 'your@email.com';
```

---

## 🔥 Emergency Quick Fixes

### 1. Complete User Data Fix (Run this!)

```sql
-- This fixes EVERYTHING for your user
UPDATE users 
SET 
  first_name = COALESCE(first_name, 'Admin'),
  last_name = COALESCE(last_name, 'User'),
  isSeller = COALESCE(isSeller, false),
  isProductSeller = COALESCE(isProductSeller, isSeller, false),
  isBookSeller = COALESCE(isBookSeller, false),
  isAdmin = true,
  country = COALESCE(country, ''),
  profile_image = COALESCE(profile_image, '')
WHERE email = 'your@email.com';

-- Verify it worked
SELECT * FROM users WHERE email = 'your@email.com';
```

### 2. If That Doesn't Work - Recreate User

```sql
-- Delete and recreate (CAUTION: Loses user data!)
DELETE FROM auth.users WHERE email = 'your@email.com';

-- Then sign up again through the app
-- Then make yourself admin:
UPDATE users SET isAdmin = true WHERE email = 'your@email.com';
```

### 3. Disable RLS Temporarily

```sql
-- ONLY FOR TESTING!
ALTER TABLE users DISABLE ROW LEVEL SECURITY;

-- Try logging in
-- If it works, the issue is RLS policies
-- Re-enable and fix policies:
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
```

---

## 📱 Access the Diagnostic Tool

**URL:**
```
http://localhost:5173?page=login-diagnostic
```

**What it does:**
1. Checks if you're logged in
2. Tries to fetch your user data
3. Shows exact error code/message
4. Identifies missing fields
5. Offers one-click auto-fix
6. Provides SQL commands to copy

**Benefits:**
- Visual interface
- No SQL knowledge needed
- Auto-detects issues
- One-click fixes
- Shows before/after state

---

## ✅ After Fixing

Once you fix the issue:

1. **Clear browser cache/localStorage:**
   - Open DevTools (F12)
   - Application tab → Clear storage → Clear all

2. **Refresh the page**

3. **Try logging in again**

4. **Verify in diagnostic tool:**
   ```
   http://localhost:5173?page=login-diagnostic
   ```
   Should show all green checkmarks

5. **Test admin access:**
   ```
   http://localhost:5173?page=admin
   ```
   Should work if you're admin

---

## 🛡️ Preventing This in Future

### When Running SQL Updates:

Always update ALL required fields:
```sql
UPDATE users 
SET 
  isAdmin = true,
  isProductSeller = COALESCE(isProductSeller, false),
  isBookSeller = COALESCE(isBookSeller, false),
  first_name = COALESCE(first_name, 'User'),
  last_name = COALESCE(last_name, '')
WHERE email = 'your@email.com';
```

### When Creating New Users:

Always include all fields:
```sql
INSERT INTO users (id, email, first_name, last_name, isSeller, isProductSeller, isBookSeller, isAdmin)
VALUES (...);  -- All fields specified
```

### Use the Diagnostic Tool:

After any database changes, run:
```
http://localhost:5173?page=login-diagnostic
```

---

## 📞 Still Not Working?

If none of these fixes work:

1. **Check browser console** for specific error
2. **Run diagnostic tool** and share results
3. **Check Supabase logs:**
   - Dashboard → Logs → Auth Logs
   - Look for errors around login time
4. **Verify database connection:**
   - `http://localhost:5173?page=db-diagnostic`
5. **Try different browser/incognito**
6. **Nuclear option:** Delete all users and start fresh

---

## 🎓 Understanding RLS Policies

RLS (Row Level Security) controls who can read/write data.

**Common policies for users table:**

```sql
-- Users can read their own data
CREATE POLICY "Users can view own data"
ON users FOR SELECT
USING (auth.uid() = id);

-- Users can update their own data
CREATE POLICY "Users can update own data"
ON users FOR UPDATE
USING (auth.uid() = id);

-- Anyone can insert (for signup)
CREATE POLICY "Enable insert for authenticated users"
ON users FOR INSERT
WITH CHECK (auth.uid() = id);

-- Admins can read all
CREATE POLICY "Admins can view all users"
ON users FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.isAdmin = true
  )
);
```

---

## 💡 Pro Tips

1. **Always backup before SQL changes:**
   ```sql
   -- See current state
   SELECT * FROM users WHERE email = 'your@email.com';
   -- Copy the output somewhere safe
   ```

2. **Use COALESCE for updates:**
   ```sql
   -- This keeps existing values if they exist
   UPDATE users SET field = COALESCE(field, 'default');
   ```

3. **Test in diagnostic tool after changes:**
   ```
   ?page=login-diagnostic
   ```

4. **Check both auth and users table:**
   ```sql
   SELECT 
     au.email,
     u.first_name,
     u.isAdmin
   FROM auth.users au
   LEFT JOIN users u ON u.id = au.id
   WHERE au.email = 'your@email.com';
   ```

---

## Summary

**The error "Failed to fetch user data" means:**
- You can authenticate (login works)
- But can't read your profile (database issue)

**Most common cause:**
- Missing fields after running SQL to add admin

**Fastest fix:**
1. Go to `?page=login-diagnostic`
2. Click "Try Auto-Fix"
3. Login again

**Manual fix:**
```sql
UPDATE users 
SET 
  first_name = COALESCE(first_name, 'User'),
  last_name = COALESCE(last_name, ''),
  isProductSeller = COALESCE(isProductSeller, false),
  isBookSeller = COALESCE(isBookSeller, false),
  isAdmin = COALESCE(isAdmin, false)
WHERE email = 'your@email.com';
```

**You got this!** 🚀
