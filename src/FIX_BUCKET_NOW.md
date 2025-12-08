# 🚨 FIX BUCKET ISSUE NOW - Simple Steps

## The Problem

Your bucket exists, but has **MIME type restrictions** that are blocking files.

**Evidence:**
- ✅ Bucket exists (you can see it in dashboard)
- ✅ Files upload (2 documents in database)
- ❌ Viewing fails with HTTP 400 (not 404!)
- ❌ "mime type not supported" error

---

## The Fix (2 Minutes)

### Option 1: Using Supabase Dashboard (Easiest)

1. **Open Supabase Dashboard**: https://supabase.com/dashboard
2. **Go to your project**: `rokffndborqhomhtnigc`
3. **Click "Storage"** in left sidebar
4. **Find "verification-documents"** bucket
5. **Click the ⚙️ Settings icon** (gear icon next to bucket name)
6. **Look for "Allowed MIME types"** section
7. **Either:**
   - **Remove all entries** (to allow any file type), OR
   - **Add these types:**
     - `image/jpeg`
     - `image/jpg`
     - `image/png`
     - `application/pdf`
8. **Click Save**
9. **Done!** Test by viewing a document

---

### Option 2: Using SQL (Copy & Paste)

1. **Go to Supabase Dashboard** → **SQL Editor**
2. **Create New Query**
3. **Copy and paste** this entire script: 👇

```sql
-- Fix MIME type restrictions
UPDATE storage.buckets 
SET allowed_mime_types = ARRAY[
  'image/jpeg',
  'image/jpg',
  'image/png',
  'application/pdf'
]::text[]
WHERE id = 'verification-documents';

-- Make sure bucket is public
UPDATE storage.buckets 
SET public = true
WHERE id = 'verification-documents';

-- Add storage policies if missing
CREATE POLICY IF NOT EXISTS "verification_upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'verification-documents');

CREATE POLICY IF NOT EXISTS "verification_view"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'verification-documents');

-- Verify the fix
SELECT 
  id,
  name,
  public,
  allowed_mime_types
FROM storage.buckets
WHERE id = 'verification-documents';
```

4. **Click "Run"**
5. **Check results** - should show bucket with allowed_mime_types
6. **Done!**

---

### Option 3: Complete Nuclear Reset (If nothing else works)

**⚠️ WARNING: This deletes ALL uploaded verification documents!**

Only use if the above doesn't work:

```sql
-- Delete everything
DELETE FROM storage.objects WHERE bucket_id = 'verification-documents';
DELETE FROM storage.buckets WHERE id = 'verification-documents';

-- Recreate bucket correctly
INSERT INTO storage.buckets (
  id, 
  name, 
  public,
  file_size_limit,
  allowed_mime_types
) VALUES (
  'verification-documents',
  'verification-documents',
  true,
  10485760,
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']::text[]
);

-- Add policies
CREATE POLICY "verification_upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'verification-documents');

CREATE POLICY "verification_view"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'verification-documents');
```

---

## How to Test

After applying the fix:

1. **Go to Admin Panel** → **Seller Verification** tab
2. **Click "Open in New Tab"** on any document
3. **Document should load** ✅
4. Or go to **System tab** → **Run Quick Storage Test** → Should pass ✅

---

## Why This Happened

When you created the bucket, Supabase likely:
- Set default MIME type restrictions
- Limited to certain file types only
- Your uploaded images/PDFs were blocked by these restrictions

The bucket exists and files uploaded successfully, but **accessing them is blocked** by the restrictions.

---

## Still Not Working?

If the document URL still shows an error after the fix:

### Check 1: Are old URLs bad?

The old documents might have corrupted URLs. Try:
1. Delete old verification documents from database
2. Have sellers re-upload fresh documents

### Check 2: Browser cache

- Hard refresh: `Ctrl + Shift + R` (Windows) or `Cmd + Shift + R` (Mac)
- Or open in Incognito/Private window

### Check 3: Verify bucket settings applied

Run this SQL to check:

```sql
SELECT 
  id,
  name,
  public,
  allowed_mime_types,
  file_size_limit
FROM storage.buckets
WHERE id = 'verification-documents';
```

Should show:
- `public: true`
- `allowed_mime_types: {image/jpeg, image/jpg, image/png, application/pdf}`

---

## Quick Reference

| Issue | Cause | Fix |
|-------|-------|-----|
| HTTP 400 | MIME type restriction | Update `allowed_mime_types` |
| HTTP 404 | Bucket doesn't exist | Create bucket |
| HTTP 403 | No storage policy | Add storage policies |
| Can't list buckets | API permission | Normal - use direct queries |

---

**Do Option 1 or Option 2 now. It takes 2 minutes and will fix the issue!**
