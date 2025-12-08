# Which SQL File Should I Use?

## ✅ USE THIS ONE:

**File:** `/supabase/STORAGE_BUCKETS_SETUP_FIXED.sql`

**Why:** Compatible with your database schema (uses `role = 'admin'`)

---

## ❌ DON'T USE THIS ONE:

**File:** `/supabase/STORAGE_BUCKETS_SETUP.sql`

**Why:** Wrong admin check (uses `is_admin` column which doesn't exist in your schema)

**Error you'll get:**
```
ERROR: 42703: column "is_admin" does not exist
```

---

## What's the Difference?

### Wrong Version (Old):
```sql
-- This will FAIL
EXISTS (SELECT 1 FROM public.users WHERE auth_id = auth.uid() AND is_admin = true)
```

### Correct Version (Fixed):
```sql
-- This will WORK
EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
```

---

## Your Database Uses:

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email TEXT,
  role TEXT CHECK (role IN ('customer', 'seller', 'admin', 'publisher')),
  -- NOT is_admin BOOLEAN
);
```

**Admin check:** `role = 'admin'` ✅  
**NOT:** `is_admin = true` ❌

---

## Summary

| File | Status | Use It? |
|------|--------|---------|
| `STORAGE_BUCKETS_SETUP_FIXED.sql` | ✅ Correct | YES |
| `STORAGE_BUCKETS_SETUP.sql` | ❌ Wrong | NO |

**Always use:** `/supabase/STORAGE_BUCKETS_SETUP_FIXED.sql`
