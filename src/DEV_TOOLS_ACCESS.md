# Development Tools Access Guide

## 🛠️ Available Development Tools

Your TradePassport app has several built-in development tools. Access them by adding `?page=TOOL_NAME` to your URL.

### Base URL Format:
```
http://localhost:5173?page=TOOL_NAME
```

Or if deployed:
```
https://yourdomain.com?page=TOOL_NAME
```

---

## 🔧 Available Tools

### 1. User Cleanup Tool
**URL:** `?page=user-cleanup`

**Purpose:** 
- Check database health
- View all users
- Get SQL commands for cleaning up legacy accounts
- Fix user-related login issues

**When to use:**
- Login errors with old accounts
- Need to delete test users
- Want to start fresh with clean database
- Troubleshooting user data issues

**Example:**
```
http://localhost:5173?page=user-cleanup
```

---

### 2. Database Diagnostic
**URL:** `?page=db-diagnostic`

**Purpose:**
- Check database connection
- View table structures
- Test queries
- Verify data integrity

**When to use:**
- Database connection issues
- Schema verification
- Data structure debugging

---

### 3. Diagnostic Panel
**URL:** `?page=diagnostics`

**Purpose:**
- General system diagnostics
- Check backend connections
- View system status

**When to use:**
- General troubleshooting
- System health checks

---

### 4. Quick Fix Panel
**URL:** `?page=quick-fix`

**Purpose:**
- Quick fixes for common issues
- One-click solutions

**When to use:**
- Need quick workarounds
- Common problems

---

### 5. Simple Order Test
**URL:** `?page=test-order`

**Purpose:**
- Test order creation
- Verify payment flow
- Debug checkout issues

**When to use:**
- Testing checkout process
- Debugging payment integration

---

### 6. Admin Setup
**URL:** `?page=admin-setup`

**Purpose:**
- Create admin users
- Configure admin permissions
- Setup admin access

**When to use:**
- First-time setup
- Need to create admin account
- Grant admin privileges

---

### 7. Admin Setup Guide
**URL:** `?page=admin-setup-guide`

**Purpose:**
- Step-by-step admin setup instructions
- Documentation for admin features

**When to use:**
- First time setting up admin
- Need setup instructions

---

## 🚀 Quick Start for User Cleanup

**Most common use case:** You have login errors with old accounts and want to clean up.

### Step 1: Open User Cleanup Tool
```
http://localhost:5173?page=user-cleanup
```

### Step 2: Check Database Health
- Click "Check Database Health" button
- Review the users list
- Identify problematic accounts

### Step 3: Use Supabase SQL Editor
1. Click "Open Supabase Dashboard" button
2. Or manually go to: https://supabase.com/dashboard
3. Select your project
4. Click "SQL Editor" in sidebar

### Step 4: Run Cleanup Command
Copy one of these from the tool page:

**For fresh start (delete all):**
```sql
DELETE FROM auth.users;
```

**For specific user:**
```sql
DELETE FROM auth.users WHERE email = 'user@example.com';
```

### Step 5: Verify Cleanup
```sql
SELECT COUNT(*) FROM auth.users;
```
Should return 0 (or reduced count)

### Step 6: Create New Accounts
- Go back to your app
- Navigate to login page: `?page=login`
- Sign up with same email (now available)

---

## 📱 Mobile Access

All tools work on mobile browsers too! Just use the same URL format:
```
http://localhost:5173?page=user-cleanup
```

---

## 🔒 Security Note

**⚠️ IMPORTANT:** These development tools should be removed or protected before deploying to production!

### Before Production Deployment:

1. **Remove tool components** (or hide behind authentication)
2. **Remove tool routes** from App.tsx
3. **Add environment checks** to only show in development:

```typescript
if (process.env.NODE_ENV === 'development') {
  // Show dev tools
}
```

---

## 🎯 Most Common Workflow

### Daily Development:
1. **Morning:** Check user count
   ```
   ?page=user-cleanup
   ```

2. **During dev:** Create test accounts as needed

3. **Evening:** Clean up test accounts
   - Via Supabase SQL Editor
   - `DELETE FROM auth.users WHERE email LIKE 'test%';`

### Before Feature Testing:
1. Open cleanup tool: `?page=user-cleanup`
2. Check current state
3. Delete all users via SQL Editor
4. Create fresh test accounts
5. Test new features

### When Login Fails:
1. Open cleanup tool: `?page=user-cleanup`
2. Find the problematic user's email
3. Delete that specific user
4. Sign up again

---

## 🗺️ Navigation Tips

### From Any Page:
Simply change the `?page=` parameter in the URL.

### From Home Page:
Manually type the URL with `?page=user-cleanup`

### Bookmark Useful Tools:
Add these to your bookmarks:
- User Cleanup: `http://localhost:5173?page=user-cleanup`
- Admin Setup: `http://localhost:5173?page=admin-setup`
- Diagnostics: `http://localhost:5173?page=diagnostics`

---

## 📚 Related Documentation

- **QUICK_CLEANUP_REFERENCE.md** - Fast SQL commands for user cleanup
- **CLEAN_LEGACY_ACCOUNTS.md** - Detailed cleanup instructions
- **OAUTH_QUICK_FIX.md** - OAuth provider setup
- **ADMIN_USER_SETUP_GUIDE.md** - Admin account creation

---

## 🆘 Troubleshooting

### Tool page shows blank/error:
- Check browser console for errors
- Verify the tool component exists
- Check App.tsx routing

### Can't access Supabase Dashboard:
- Verify you're logged into correct account
- Check project permissions
- Try incognito window

### SQL commands not working:
- Verify you're in SQL Editor (not Table Editor)
- Check for typos in SQL
- Ensure you have proper permissions
- See error message for specific issue

---

## ✅ Quick Test Checklist

After cleanup, verify everything works:

- [ ] Navigate to: `?page=user-cleanup`
- [ ] Click "Check Database Health"
- [ ] Verify user count
- [ ] Open Supabase Dashboard
- [ ] Run: `SELECT COUNT(*) FROM auth.users;`
- [ ] Run: `DELETE FROM auth.users;`
- [ ] Verify count is 0
- [ ] Go to: `?page=login`
- [ ] Create new test account
- [ ] Verify login works
- [ ] Check user shows in cleanup tool

---

## 🎓 Learning Resources

### New to SQL?
The cleanup tool provides ready-to-copy commands. Just:
1. Copy the command
2. Paste in Supabase SQL Editor
3. Click "Run"

### Understanding the Database:
- `auth.users` - Supabase authentication users
- `users` - Your app's user profile data
- Deleting from `auth.users` cascades to `users` table

### Safe Learning:
All commands in development are safe to experiment with. You can always:
- Delete all users
- Recreate accounts
- Test different scenarios
- Learn by doing

---

## 📞 Getting Help

If you encounter issues:
1. Check the tool's error messages
2. Look at browser console logs
3. Review Supabase logs
4. Check the relevant .md documentation files
5. Review SQL Editor error messages

Remember: In development, it's safe to delete and recreate data as needed!
