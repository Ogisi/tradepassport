# Fix Login Issues RIGHT NOW ⚡

## 60-Second Fix

### 1️⃣ Open This Link
https://supabase.com/dashboard

### 2️⃣ Click These
→ Your Project  
→ SQL Editor (left sidebar)  
→ "+ New query" button  

### 3️⃣ Paste This
```sql
DELETE FROM auth.users;
```

### 4️⃣ Click "Run" or press Cmd+Enter

### 5️⃣ Done! ✅
Go to your app and sign up again with your email.

---

## That's It!

Your old accounts are gone. Create new ones and login will work.

---

## Want More Control?

### Delete Just One User:
```sql
DELETE FROM auth.users WHERE email = 'your@email.com';
```

### See All Users First:
```sql
SELECT email, created_at FROM auth.users ORDER BY created_at DESC;
```

### Check if Deleted:
```sql
SELECT COUNT(*) FROM auth.users;
```
Should show 0 (or reduced number).

---

## Visual Tool

Want a GUI? Go to:
```
http://localhost:5173?page=user-cleanup
```

Follow the instructions there.

---

## Why This Works

Old accounts → old data → login errors  
Delete old accounts → create new → login works ✅

---

## Need Help?

Read these files:
- **QUICK_CLEANUP_REFERENCE.md** - More SQL commands
- **LOGIN_ERROR_FIX_SUMMARY.md** - Full explanation
- **CLEAN_LEGACY_ACCOUNTS.md** - Detailed guide

---

## Safety Check

✅ Development only - safe to delete everything  
✅ Can recreate accounts anytime  
✅ No important data to lose  

If this is production → DON'T run this! Contact your team first.

---

**TL;DR:** Run `DELETE FROM auth.users;` in Supabase SQL Editor, then create new accounts. Done.
