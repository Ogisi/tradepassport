# ✅ SOLUTION: Bucket "Not Found" Error (HTTP 400)

## What's Actually Wrong

Your bucket **EXISTS** but has **MIME type restrictions** blocking file access.

- ✅ Bucket exists in Supabase
- ✅ Files upload successfully  
- ❌ Viewing fails with HTTP 400 (not 404!)
- ❌ Error: "mime type not supported"

---

## The Fix (Choose One)

### 🟢 Option A: Dashboard (2 minutes, no coding)

1. **Supabase Dashboard** → **Storage** → **verification-documents**
2. Click **⚙️ Settings icon**
3. **"Allowed MIME types"** section
4. **Remove all entries** OR add: `image/jpeg`, `image/png`, `application/pdf`
5. **Save**
6. **Done!**

---

### 🔵 Option B: SQL (Copy & Paste)

**Supabase Dashboard → SQL Editor → Paste this:**

```sql
UPDATE storage.buckets 
SET allowed_mime_types = ARRAY[
  'image/jpeg',
  'image/jpg',
  'image/png',
  'application/pdf'
]::text[]
WHERE id = 'verification-documents';

UPDATE storage.buckets 
SET public = true
WHERE id = 'verification-documents';
```

Click **Run** → **Done!**

---

## Test the Fix

1. **Admin Panel** → **Seller Verification** tab
2. Click **"Open in New Tab"** on any document
3. Should load successfully ✅

---

## Why "Found 0 Buckets" is Normal

Your Supabase anon key cannot list buckets (API permission). This is **normal**.

The diagnostic shows "0 buckets" but the bucket **does exist** - the HTTP 400 error proves it!

---

## Files Referenced

- `/FIX_BUCKET_NOW.md` - Detailed fix instructions
- `/BUCKET_FIX_COMPLETE.sql` - Complete SQL script
- `/BUCKET_MIME_TYPE_FIX.md` - Technical explanation
- `/TROUBLESHOOTING_BUCKET_404.md` - General troubleshooting

---

## Quick Reference

| What You See | What It Means | Fix |
|--------------|---------------|-----|
| HTTP 400 | MIME type restriction | Update allowed_mime_types |
| HTTP 404 | File doesn't exist | Re-upload file |
| HTTP 403 | No permission | Add storage policies |
| "0 buckets" | Cannot list (normal) | Ignore - bucket exists |

---

**⚡ Do Option A or B now. Takes 2 minutes. Fixes everything.**
