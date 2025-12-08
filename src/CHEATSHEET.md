# TradePassport Developer Cheatsheet 🚀

## 🔥 Most Used Commands

### Delete All Users (Fresh Start)
```sql
DELETE FROM auth.users;
```

### Delete One User
```sql
DELETE FROM auth.users WHERE email = 'user@example.com';
```

### Count Users
```sql
SELECT COUNT(*) FROM auth.users;
```

### Make User Admin
```sql
UPDATE users SET isAdmin = true WHERE email = 'admin@example.com';
```

---

## 🛠️ Development Tools (URL Access)

```
http://localhost:5173?page=TOOL_NAME
```

| Tool | Page Name |
|------|-----------|
| **🚨 Signup/Login Fixer** | `signup-fixer` |
| **Admin Diagnostic** | `admin-diagnostic` |
| **Login Diagnostic** | `login-diagnostic` |
| User Cleanup | `user-cleanup` |
| Database Diagnostic | `db-diagnostic` |
| Admin Setup | `admin-setup` |
| Diagnostics | `diagnostics` |
| Quick Fix | `quick-fix` |

---

## 📱 Quick Links

| Need | File |
|------|------|
| Login broken? | **FIX_LOGIN_NOW.md** |
| User cleanup? | **QUICK_CLEANUP_REFERENCE.md** |
| OAuth error? | **OAUTH_QUICK_FIX.md** |
| Find anything? | **DOCUMENTATION_INDEX.md** |

---

## 🎯 Daily Workflow

### Morning:
```sql
-- Check user count
SELECT COUNT(*) FROM auth.users;
```

### During Dev:
- Create test accounts as needed
- Use `test+1@gmail.com` format

### Evening Cleanup:
```sql
-- Delete test accounts
DELETE FROM auth.users WHERE email LIKE 'test%';
```

---

## 🆘 Common Errors & Fixes

### 🚨 "User data not found" after signup/login
```
http://localhost:5173?page=signup-fixer
Click "✨ Fix All Users Now"
```
Or run in Supabase SQL Editor:
```sql
-- Run the entire FIX_USER_COLUMNS.sql file
-- Then use the fixer tool to create missing user records
```

### "Admin panel not showing"
```
http://localhost:5173?page=admin-diagnostic
Click "Make Me Admin" → "Logout & Redirect" → Login again
```
Or run:
```sql
UPDATE users SET "isAdmin" = true WHERE email = 'your@email.com';
-- Then MUST logout and login!
```

### "Failed to fetch user data"
```
http://localhost:5173?page=login-diagnostic
Click "Try Auto-Fix"
```
Or run:
```sql
UPDATE users SET 
  "isProductSeller" = COALESCE("isProductSeller", false),
  "isBookSeller" = COALESCE("isBookSeller", false),
  "isAdmin" = COALESCE("isAdmin", false)
WHERE "isProductSeller" IS NULL OR "isBookSeller" IS NULL;
```

### "Invalid login credentials"
```sql
DELETE FROM auth.users WHERE email = 'user@email.com';
-- Then sign up again
```

### "User already exists"
```sql
-- Delete existing first
DELETE FROM auth.users WHERE email = 'user@email.com';
```

### "OAuth not enabled"
1. Go to Supabase Dashboard
2. Authentication → Providers
3. Enable Google/Facebook

### "Permission denied"
- Check you're project owner in Supabase
- Verify correct project selected

---

## 📊 Useful Queries

### List All Users
```sql
SELECT email, created_at FROM auth.users ORDER BY created_at DESC;
```

### Find Admin Users
```sql
SELECT email, first_name, last_name FROM users WHERE isAdmin = true;
```

### Check User Details
```sql
SELECT * FROM users WHERE email = 'user@example.com';
```

### Find Orphaned Users
```sql
SELECT u.email FROM auth.users u
LEFT JOIN users ON users.id = u.id
WHERE users.id IS NULL;
```

---

## 🎨 Test Account Patterns

```
test+1@gmail.com
test+2@gmail.com
test+seller@gmail.com
test+buyer@gmail.com
test+admin@gmail.com
```

Benefits:
- Gmail treats as different addresses
- Easy to delete: `WHERE email LIKE 'test+%'`
- All go to same inbox

---

## 🔧 Supabase Dashboard Shortcuts

1. **SQL Editor:** Project → SQL Editor
2. **Auth Users:** Project → Authentication → Users
3. **Database:** Project → Database → Tables
4. **Logs:** Project → Logs → Auth Logs

---

## 🚀 Environment Setup

### Local Development
```
http://localhost:5173
```

### Access Tools
```
http://localhost:5173?page=user-cleanup
```

### Supabase Dashboard
```
https://supabase.com/dashboard
```

---

## 💾 Backup Before Cleanup

```sql
-- Export users to see what you're deleting
SELECT email, created_at FROM auth.users;
```

Copy the results before running DELETE.

---

## ⚡ Speed Hacks

### Fastest User Cleanup
1. Open: https://supabase.com/dashboard
2. Click: SQL Editor
3. Paste: `DELETE FROM auth.users;`
4. Click: Run
5. Done: 10 seconds

### Fastest Admin Creation
1. Sign up through app
2. Run: `UPDATE users SET isAdmin = true WHERE email = 'your@email.com';`
3. Refresh app
4. Done: 30 seconds

### Fastest Tool Access
Bookmark these:
- `localhost:5173?page=user-cleanup`
- `localhost:5173?page=admin-setup`
- `supabase.com/dashboard`

---

## 🎓 SQL Cheat Sheet

### Basic Commands
```sql
-- See data
SELECT * FROM table_name;

-- Add data
INSERT INTO table_name (column) VALUES ('value');

-- Update data
UPDATE table_name SET column = 'value' WHERE condition;

-- Delete data
DELETE FROM table_name WHERE condition;

-- Count rows
SELECT COUNT(*) FROM table_name;
```

### For TradePassport
```sql
-- Users
SELECT * FROM auth.users;
SELECT * FROM users;

-- Products
SELECT * FROM products WHERE status = 'approved';

-- Orders
SELECT * FROM orders WHERE user_id = 'USER_ID';

-- Sellers
SELECT * FROM seller_profiles;
```

---

## 🔒 Safety Checks

Before running DELETE:
- ✅ Check you're in dev environment
- ✅ Verify project name in Supabase
- ✅ Run SELECT first to see what will be deleted
- ✅ Copy important data if needed

Never in production:
- ❌ `DELETE FROM auth.users;`
- ❌ `DROP TABLE ...;`
- ❌ `TRUNCATE ...;`

---

## 🎯 Goals for Each Session

### Setup Session:
- [ ] Create admin account
- [ ] Test login/signup
- [ ] Enable OAuth (optional)
- [ ] Setup payment (optional)

### Development Session:
- [ ] Clean old test data
- [ ] Create fresh test accounts
- [ ] Develop features
- [ ] Test changes
- [ ] Clean up again

### Testing Session:
- [ ] Fresh database state
- [ ] Create test scenarios
- [ ] Run all tests
- [ ] Document issues
- [ ] Clean up

---

## 📞 When Stuck

1. Check browser console
2. Check Supabase logs
3. Open `?page=db-diagnostic`
4. Read error message carefully
5. Search DOCUMENTATION_INDEX.md
6. Try QUICK_ files first

---

## 🎪 Fun Facts

- Deleting from `auth.users` automatically deletes from `users` (CASCADE)
- Gmail `+` addresses are perfect for testing
- All dev tools are in App.tsx routing
- SQL Editor has keyboard shortcuts (Cmd/Ctrl+Enter = Run)

---

## 📱 Mobile Testing

Same URLs work on mobile:
```
http://YOUR_IP:5173?page=user-cleanup
```

Find your IP:
- Mac: System Preferences → Network
- Windows: `ipconfig`
- Linux: `ifconfig`

---

## 🎨 Color Codes

For custom styling:
- Primary: `#2d5016` (TradePassport green)
- Secondary: `#f5f3f0` (Background beige)
- Accent: Use Tailwind utilities

---

## 🔄 Reset Everything

Nuclear option (fresh start):
```sql
DELETE FROM auth.users;
DELETE FROM products;
DELETE FROM orders;
DELETE FROM seller_profiles;
-- Etc.
```

Or in Supabase UI:
1. Database → Backups
2. Restore to empty state

---

## ✅ End of Session Checklist

- [ ] Clean up test accounts
- [ ] Check for console errors
- [ ] Commit code changes
- [ ] Update documentation if needed
- [ ] Note any issues for next session

---

## 🎯 Remember

- **Development:** Feel free to delete/recreate
- **Testing:** Clean start each time
- **Production:** Never run these commands!

---

**Keep this file open while developing!**

Print it, bookmark it, or keep it in a second monitor. You'll reference it constantly.

Happy coding! 🚀
