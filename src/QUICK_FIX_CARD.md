# 🚨 QUICK FIX CARD - Infinite Recursion Error

## Your Error
```
❌ infinite recursion detected in policy for relation "users"
```

## The Fix (2 minutes)

### 1️⃣ Open Supabase Dashboard
→ Go to **SQL Editor**

### 2️⃣ Copy & Run This File
```
/supabase/FIX_INFINITE_RECURSION_NOW.sql
```

### 3️⃣ Wait for Success Message
```
✅ INFINITE RECURSION FIXED!
```

### 4️⃣ Test Signup
- Go to `?page=signup-debugger`
- Use a unique email (not used before)
- Click "Run Signup Test"

## Expected Result
```
✅ Auth user created
✅ Trigger wait
✅ User record found!
```

## What This Does
- ✅ Removes broken RLS policies
- ✅ Adds working non-recursive policies  
- ✅ Fixes trigger to bypass RLS
- ✅ Makes signup work

## Files You Need
- **Main Fix:** `/supabase/FIX_INFINITE_RECURSION_NOW.sql`
- **Full Guide:** `/INFINITE_RECURSION_FIXED.md`

## Still Broken?
Send me the exact error from signup debugger.

---

**RUN NOW:** `/supabase/FIX_INFINITE_RECURSION_NOW.sql` 🚀
