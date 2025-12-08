# Fix: Bucket MIME Type Restrictions

## Problem Identified

Your `verification-documents` bucket exists and files ARE being uploaded, but the bucket has **MIME type restrictions** that are causing HTTP 400 errors when viewing documents.

**Evidence from diagnostics:**
- ✅ Files are being uploaded (2 documents in database)
- ❌ Test upload fails: "mime type text/plain is not supported"
- ❌ Document URLs return HTTP 400 (not 404!)

---

## Solution: Update Bucket Settings

### Option 1: Remove MIME Type Restrictions (Recommended)

1. Go to **Supabase Dashboard**
2. Navigate to **Storage** → **verification-documents** bucket
3. Click the **⚙️ Settings** icon
4. Under **"Allowed MIME types"**, either:
   - **Remove all restrictions** (allow all file types), OR
   - Add these MIME types:
     ```
     image/jpeg
     image/jpg
     image/png
     application/pdf
     ```
5. Click **Save**

### Option 2: SQL Update (If settings UI doesn't work)

Run this in **SQL Editor**:

```sql
-- Remove MIME type restrictions from bucket
UPDATE storage.buckets 
SET allowed_mime_types = NULL
WHERE id = 'verification-documents';

-- OR set specific allowed types
UPDATE storage.buckets 
SET allowed_mime_types = ARRAY[
  'image/jpeg',
  'image/jpg', 
  'image/png',
  'application/pdf'
]::text[]
WHERE id = 'verification-documents';
```

### Option 3: Recreate Bucket (Nuclear option)

If the bucket is corrupted:

```sql
-- Step 1: Delete all files in bucket (WARNING: Cannot undo!)
DELETE FROM storage.objects WHERE bucket_id = 'verification-documents';

-- Step 2: Delete bucket
DELETE FROM storage.buckets WHERE id = 'verification-documents';

-- Step 3: Recreate bucket without restrictions
INSERT INTO storage.buckets (
  id, 
  name, 
  public,
  allowed_mime_types,
  file_size_limit
) VALUES (
  'verification-documents',
  'verification-documents', 
  true,
  NULL,  -- No MIME type restrictions
  10485760  -- 10MB limit
);

-- Step 4: Add storage policies
CREATE POLICY "Allow authenticated uploads"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'verification-documents');

CREATE POLICY "Allow public viewing"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'verification-documents');

CREATE POLICY "Allow authenticated delete"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'verification-documents' AND owner = auth.uid());
```

---

## Also Fix: Storage Bucket Listing Permission

Your app can't list buckets (shows 0 buckets). This is an API permission issue.

**Fix:** Make sure your Supabase **service role key** has storage access, or use the **anon key** with proper RLS policies.

### Check your `.env` file:

```env
VITE_SUPABASE_URL=https://rokffndborqhomhtnigc.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

The anon key should have storage access by default.

---

## Verify the Fix

After making changes:

1. **Go to Admin Panel → System tab**
2. **Run "Quick Storage Test"** again
3. You should now see:
   - ✅ Buckets listed
   - ✅ Upload succeeds
   - ✅ URL returns HTTP 200

---

## Why This Happened

When you created the bucket through the Supabase UI or SQL, it may have:
- Default MIME type restrictions enabled
- File size limits that are too restrictive
- Incorrect public/private settings

The bucket exists but is too restrictive to accept the uploaded files.
