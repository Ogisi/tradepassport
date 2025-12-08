# 🚨 Type Mismatch Error - Quick Fix

## Your Error
```
ERROR: 42883: operator does not exist: text = uuid
```

---

## THE FIX (1 minute)

### Run This SQL:
```
Supabase Dashboard → SQL Editor
Paste & Run: /supabase/FIX_PRODUCTS_RLS_SMART.sql
```

**Wait for:** `✅ PRODUCTS RLS POLICIES FIXED!`

Then try publishing again - it will work! ✨

---

## What This Does

Creates a smart helper function that handles both UUID and TEXT types:

```sql
-- Old way (breaks):
auth.uid()::text = seller_id  -- ❌ Type mismatch!

-- New way (works):
is_product_owner(seller_id)   -- ✅ Handles both types!
```

---

## After Running the Fix

1. ✅ Refresh your app
2. ✅ Go to "Publish Digital Product"
3. ✅ Fill in the form
4. ✅ Click "Publish Product"
5. ✅ Should work now!

---

## Alternative: Change Column Type

If the smart fix doesn't work, force seller_id to TEXT:

```sql
-- Run this in Supabase SQL Editor
ALTER TABLE products ALTER COLUMN seller_id TYPE text;
```

Then run the smart fix again.

---

**RUN NOW:** `/supabase/FIX_PRODUCTS_RLS_SMART.sql` 🚀

**See full guide:** `/TYPE_MISMATCH_FIX.md`
