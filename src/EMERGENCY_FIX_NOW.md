# 🚨 EMERGENCY LOGIN FIX - DO THIS NOW

## You're still getting "failed to load user profile"

I've created a **diagnostic tool** that will show us EXACTLY what's wrong.

---

## ⚡ DO THIS RIGHT NOW (30 seconds):

### Step 1: Open the Emergency Fix Tool

In your Figma Make preview, add this to the URL:
```
?page=emergency-fix
```

**Full example:**
```
https://your-preview-url.figma.io/?page=emergency-fix
```

### Step 2: Run the Tests

You'll see a page with 3 buttons:

1. **Click "🔍 Check Database"** first
   - This checks if the database is working
   - Shows if you're logged in
   - Shows what columns exist

2. **Then enter your email/password and click "🔐 Test Login & Auto-Fix"**
   - This attempts to login
   - Shows every step of the process
   - Auto-creates your user if missing
   - Shows exact error messages if it fails

3. **Check the logs below** (black console box)
   - This will show EXACTLY what's failing
   - Copy these logs and send them to me

---

## 📋 What to Look For

### Good Signs:
```
✅ Auth login successful
✅ User created successfully!
```

### Bad Signs (tell me if you see these):
```
❌ Auth login failed: ...
❌ Failed to create user: ...
❌ Database error: ...
```

---

## 🎯 Most Likely Issues

### Issue 1: Columns Don't Exist in Database

**Error message:**
```
column "first_name" does not exist
```

**Fix:** Run this in Supabase SQL Editor:
```sql
-- Add missing columns
ALTER TABLE users ADD COLUMN IF NOT EXISTS first_name TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_name TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_product_seller BOOLEAN DEFAULT false;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_book_seller BOOLEAN DEFAULT false;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT false;
ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_image TEXT;
```

### Issue 2: Permission Denied (RLS Policy)

**Error message:**
```
new row violates row-level security policy
```

**Fix:** Run this in Supabase SQL Editor:
```sql
-- Allow user creation during signup
DROP POLICY IF EXISTS "Enable insert for authentication" ON users;
CREATE POLICY "Enable insert for authentication"
ON users FOR INSERT
WITH CHECK (true);

-- Allow users to read their own data
DROP POLICY IF EXISTS "Users can read own data" ON users;
CREATE POLICY "Users can read own data"
ON users FOR SELECT
USING (auth.uid() = id);
```

### Issue 3: Table Doesn't Exist

**Error message:**
```
relation "users" does not exist
```

**Fix:** Your table needs to be created. Go to Supabase SQL Editor and run your `schema.sql` file.

---

## 🔍 After Running Emergency Fix

### If It Says "Success":

1. Close the emergency fix page
2. Go back to login page
3. Try logging in
4. Should work now! ✅

### If It Shows Errors:

1. **Take a screenshot** of the error logs
2. **Copy the error text** from the black console box
3. **Tell me the exact error** including:
   - The error message
   - The error code (if shown)
   - The full context

---

## 🆘 Quick Commands to Run in Supabase

If the emergency fix shows errors, try these:

### Check if users table exists:
```sql
SELECT * FROM users LIMIT 1;
```

### Check what columns exist:
```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'users'
ORDER BY column_name;
```

### Check your auth users:
```sql
SELECT id, email FROM auth.users;
```

### Check your database users:
```sql
SELECT id, email FROM users;
```

### Manual user creation (if needed):
```sql
-- Replace with your actual auth user ID and email
INSERT INTO users (
  id, 
  email, 
  first_name, 
  last_name, 
  is_product_seller, 
  is_book_seller, 
  is_admin
)
VALUES (
  'YOUR-AUTH-USER-ID-HERE',  -- Get from auth.users table
  'your@email.com',
  'YourFirstName',
  'YourLastName',
  false,
  false,
  false
)
ON CONFLICT (id) DO NOTHING;
```

---

## 📱 Accessing the Fix Tool

Since you're using Figma Make preview:

1. Find your preview URL (looks like: `https://...figma.io/...`)
2. Add `?page=emergency-fix` to the end
3. You'll see the diagnostic tool
4. Run the tests
5. Send me the logs

---

## ✅ What This Tool Does

The Emergency Fix tool:
- ✅ Checks if database is accessible
- ✅ Checks if you have an active session
- ✅ Attempts login with detailed logging
- ✅ Auto-creates missing user records
- ✅ Shows EXACT error messages
- ✅ Helps us identify the problem

---

## 🎯 Next Steps

**RIGHT NOW:**

1. Go to `?page=emergency-fix`
2. Click "Check Database"
3. Enter email/password
4. Click "Test Login & Auto-Fix"
5. Look at the logs
6. **Tell me what you see**

**The logs will tell us exactly what's wrong!**

---

## 💬 When You Report Back

Please tell me:

1. ✅ What buttons you clicked
2. ✅ What the logs said (copy/paste)
3. ✅ Any error messages you saw
4. ✅ Whether it said "success" or "failed"

This will let me fix the exact issue!

---

**GO TO: `?page=emergency-fix` RIGHT NOW** 🚀

Test your login there and send me the results!
