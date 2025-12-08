# Quick Cleanup Reference Card

## 🚀 Most Common Scenarios

### Scenario 1: "I want a fresh start - delete everything"

**Go to:** Supabase Dashboard → SQL Editor → New Query

**Run this:**
```sql
DELETE FROM auth.users;
```

**Result:** All users deleted, can recreate with same emails

**Time:** 10 seconds

---

### Scenario 2: "I want to delete one specific user"

**Run this:** (replace the email)
```sql
DELETE FROM auth.users WHERE email = 'user@example.com';
```

**Result:** That user is deleted, can recreate with same email

**Time:** 5 seconds

---

### Scenario 3: "I want to delete multiple specific users"

**Run this:** (replace with your emails)
```sql
DELETE FROM auth.users WHERE email IN (
  'user1@example.com',
  'user2@example.com',
  'user3@example.com'
);
```

**Time:** 10 seconds

---

### Scenario 4: "I want to keep admin users, delete everyone else"

**First, check who is admin:**
```sql
SELECT email, isAdmin FROM users WHERE isAdmin = true;
```

**Then delete non-admins:**
```sql
DELETE FROM auth.users 
WHERE id IN (
  SELECT id FROM users WHERE isAdmin = false OR isAdmin IS NULL
);
```

**Time:** 15 seconds

---

### Scenario 5: "Check what users I have before deleting"

```sql
-- See all users
SELECT 
  u.email,
  users.first_name,
  users.last_name,
  users.isAdmin,
  users.isProductSeller,
  u.created_at
FROM auth.users u
LEFT JOIN users ON users.id = u.id
ORDER BY u.created_at DESC;
```

**Time:** 5 seconds

---

### Scenario 6: "Login error with old account - how to fix?"

**Option A: Delete and recreate**
```sql
DELETE FROM auth.users WHERE email = 'your@email.com';
```
Then sign up again through the UI.

**Option B: Reset password**
1. Click "Forgot Password" on login page
2. Check email for reset link
3. Set new password

**Time:** Option A: 2 minutes, Option B: 5 minutes

---

## 📋 Step-by-Step: Access SQL Editor

1. **Open browser** → https://supabase.com/dashboard
2. **Sign in** to your Supabase account
3. **Select** your TradePassport project
4. **Click** "SQL Editor" (📝 icon) in left sidebar
5. **Click** "+ New query" button
6. **Paste** SQL command from above
7. **Click** "Run" (or press Cmd/Ctrl + Enter)
8. **Verify** - you'll see "Success" or row count

---

## ⚡ Ultra-Fast Cleanup (30 seconds total)

### For: "I just want to test with fresh accounts"

1. **Open**: https://supabase.com/dashboard
2. **Go to**: Your Project → SQL Editor → New Query
3. **Paste**: `DELETE FROM auth.users;`
4. **Click**: Run
5. **Done**: Go to your app and create new accounts

---

## 🛡️ Safety Checks

### Before you delete:

✅ **Check you're in the right project**
- Look at project name in top-left corner

✅ **Verify this is development/testing**
- Never delete production user data without backups

✅ **Know what you're deleting**
- Run SELECT query first to see users

### If something goes wrong:

❌ **"Error: permission denied"**
- You need to be project owner
- Check you're logged into correct Supabase account

❌ **"Error: foreign key constraint"**
- Usually auto-handled by CASCADE
- Try the complete cleanup script from CLEAN_LEGACY_ACCOUNTS.md

❌ **"Deleted but can't recreate with same email"**
- Wait 1 minute for cache to clear
- Try in incognito/private browser window
- Check auth.users is truly empty: `SELECT * FROM auth.users;`

---

## 📊 Useful Check Queries

### Count users:
```sql
SELECT COUNT(*) FROM auth.users;
```

### Find users by email pattern:
```sql
SELECT * FROM auth.users WHERE email LIKE '%@gmail.com';
```

### See users created today:
```sql
SELECT * FROM auth.users WHERE created_at::date = CURRENT_DATE;
```

### Check for orphaned records:
```sql
-- Auth users without database records
SELECT u.email 
FROM auth.users u
LEFT JOIN users ON users.id = u.id
WHERE users.id IS NULL;
```

---

## 🎯 Common Login Error Fixes

### "Invalid login credentials"
**Cause:** Wrong password or user doesn't exist  
**Fix:**
```sql
-- Check if user exists
SELECT email FROM auth.users WHERE email = 'your@email.com';

-- If exists, use "Forgot Password"
-- If not exists, sign up again
```

### "User already exists"
**Cause:** Email already in auth.users  
**Fix:**
```sql
DELETE FROM auth.users WHERE email = 'your@email.com';
-- Then sign up again
```

### "Authentication failed"
**Cause:** Legacy data mismatch  
**Fix:**
```sql
-- Delete and recreate
DELETE FROM auth.users WHERE email = 'your@email.com';
-- Sign up through UI
```

### "Profile data missing"
**Cause:** User in auth but not in users table  
**Fix:** Already handled automatically by your AuthContext!
- Just log in again, it will create the profile

---

## 🔄 Recommended Development Workflow

### Daily testing:
1. **Start day:** Check user count
   ```sql
   SELECT COUNT(*) FROM auth.users;
   ```

2. **Test features:** Create test accounts as needed

3. **End day:** Clean up test accounts
   ```sql
   DELETE FROM auth.users WHERE email LIKE 'test%';
   ```

### Weekly reset:
```sql
-- Sunday night cleanup
DELETE FROM auth.users;
-- Monday morning: fresh start
```

---

## 💡 Pro Tips

1. **Use test email patterns**
   - `test+1@example.com`
   - `test+2@example.com`
   - Gmail treats these as separate, but you can delete easily:
   ```sql
   DELETE FROM auth.users WHERE email LIKE 'test+%';
   ```

2. **Keep one admin account**
   ```sql
   -- Delete all except admin
   DELETE FROM auth.users 
   WHERE email != 'admin@tradepassport.com';
   ```

3. **Backup before major deletions**
   - Dashboard → Database → Backups
   - Or export data first:
   ```sql
   COPY (SELECT * FROM users) TO '/tmp/users_backup.csv' CSV HEADER;
   ```

4. **Use transactions for safety**
   ```sql
   BEGIN;
   DELETE FROM auth.users WHERE email = 'test@example.com';
   -- Check the result
   SELECT * FROM auth.users;
   -- If looks good:
   COMMIT;
   -- If not:
   ROLLBACK;
   ```

---

## 📞 When to Use Each Guide

- **This file (QUICK_CLEANUP_REFERENCE.md)**: Quick copy-paste commands
- **CLEAN_LEGACY_ACCOUNTS.md**: Detailed explanations and troubleshooting
- **UserCleanupTool.tsx**: Visual interface to check database health

---

## 🎬 Most Common Command (90% of cases)

```sql
-- Delete all users and start fresh
DELETE FROM auth.users;
```

**That's it!** After running this, you can create new accounts with any email addresses through your app's signup page.

---

## ✅ Verification Commands

After cleanup, verify it worked:

```sql
-- Should return 0
SELECT COUNT(*) FROM auth.users;

-- Should return empty result
SELECT * FROM users;

-- Now create new account through UI and verify:
SELECT email, first_name, last_name FROM users;
```

---

## 🆘 Emergency: Can't Access Supabase Dashboard

If you can't access the dashboard:

1. **Use Supabase CLI** (if installed):
   ```bash
   supabase db reset
   ```

2. **Contact Supabase Support**:
   - support@supabase.com
   - Or use in-dashboard chat

3. **Alternative**: Create new Supabase project
   - Export schema from old project
   - Import to new project
   - Update connection in your app

---

Remember: **These commands are for development only!** Never run destructive commands in production without proper backups and team approval.
