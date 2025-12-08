# 🚨 EMERGENCY RECOVERY - App Not Loading

## What Happened
The previous SQL script removed columns that your app needs, causing it to break.

## IMMEDIATE FIX (Do This Now!)

### Step 1: Run Quick Recovery (30 seconds)

1. Go to **Supabase Dashboard → SQL Editor**
2. Copy **ALL** content from `/supabase/QUICK_APP_RECOVERY.sql`
3. Paste and click **"Run"**
4. Wait for `✅ APP RECOVERY COMPLETE`

### Step 2: Check Your App
- Refresh your preview
- It should load now!

## If App Still Won't Load

### Check Browser Console
1. Press **F12** to open DevTools
2. Go to **Console** tab
3. Look for errors - they'll tell us what's wrong

### Common Errors & Fixes

**Error: "column 'first_name' does not exist"**
- Run `/supabase/QUICK_APP_RECOVERY.sql` again

**Error: "relation 'users' does not exist"**
- Your table got deleted - need to run full migration
- Use `/supabase/IMPROVED_FRESH_MIGRATION.sql`

**Error: "Failed to fetch user data"**
- RLS policy issue
- Run `/supabase/CORRECT_SIGNUP_FIX.sql`

## Next Steps (After App Loads)

### To Fix Signup Properly:

1. **Make sure app is loading first!**
2. Run `/supabase/CORRECT_SIGNUP_FIX.sql`
3. Test signup at `?page=signup-debugger`

## Understanding the Problem

Your app's `AuthContext.tsx` expects these specific columns in the `users` table:

**Required Columns (snake_case):**
- ✅ `id` (UUID)
- ✅ `auth_id` (UUID)
- ✅ `email` (TEXT)
- ✅ `first_name` (TEXT)
- ✅ `last_name` (TEXT)
- ✅ `is_product_seller` (BOOLEAN)
- ✅ `is_book_seller` (BOOLEAN)
- ✅ `is_admin` (BOOLEAN)
- ✅ `profile_image` (TEXT)
- ✅ `country` (TEXT)

**Optional but Good to Have:**
- `full_name` (TEXT)
- `role` (TEXT)
- `phone` (TEXT)
- `avatar_url` (TEXT)
- `created_at` (TIMESTAMPTZ)
- `updated_at` (TIMESTAMPTZ)

The previous fix only added `full_name` and `role`, missing the critical columns your app actually queries.

## Files You Need

### Immediate Recovery (Use First!)
- `/supabase/QUICK_APP_RECOVERY.sql` - Adds missing columns

### Complete Fix (Use After Recovery)
- `/supabase/CORRECT_SIGNUP_FIX.sql` - Proper signup fix with all columns

### Emergency Fallback
- `/supabase/EMERGENCY_RECOVERY.sql` - More comprehensive recovery

## Quick Checklist

- [ ] Run `QUICK_APP_RECOVERY.sql`
- [ ] Refresh app preview
- [ ] App loads? ✅ Proceed to fix signup
- [ ] App still broken? Check browser console for errors
- [ ] Send error messages if stuck

## What NOT to Do

❌ Don't run multiple SQL scripts at once
❌ Don't run migration scripts until app loads
❌ Don't delete the users table
❌ Don't panic - it's fixable!

## Contact Points

If app still won't load after running `QUICK_APP_RECOVERY.sql`:

1. **Check browser console** - Press F12
2. **Copy exact error message**
3. **Check Supabase logs** - Dashboard → Logs
4. **Send me:**
   - Screenshot of error
   - Browser console errors
   - What SQL you've run

---

**RUN THIS NOW:** `/supabase/QUICK_APP_RECOVERY.sql`

Then let me know if your app loads!
