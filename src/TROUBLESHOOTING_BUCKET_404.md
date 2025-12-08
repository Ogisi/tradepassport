# Troubleshooting: "Bucket not found" 404 Error

## Problem

You created the `verification-documents` bucket in Supabase, but when viewing uploaded documents you still see:

```json
{"statusCode":"404","error":"Bucket not found","message":"Bucket not found"}
```

---

## Possible Causes & Solutions

### 1️⃣ **Wrong Supabase Project**

**Symptom:** Bucket exists but files aren't being uploaded to it

**Check:**
- Are you looking at the correct Supabase project in the dashboard?
- Do you have multiple Supabase projects?
- Is your app connected to the right project?

**Solution:**
1. In your app, check the browser console for the Supabase project URL
2. In Admin Panel → System tab → Run "Storage Diagnostics"
3. Compare the project URL in the diagnostic results with your Supabase dashboard URL
4. If they don't match, update your environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

---

### 2️⃣ **Bucket Name Mismatch**

**Symptom:** Error says bucket not found even though you see it in dashboard

**Check:**
- Is the bucket name exactly `verification-documents` (with hyphen, not underscore)?
- No typos or extra spaces?

**Solution:**
1. Go to Supabase Dashboard → Storage
2. Check the exact name of the bucket
3. If it's named differently (e.g., `verification_documents`), either:
   - **Option A:** Rename the bucket to `verification-documents`
   - **Option B:** Update the code in `/lib/storageUpload.ts` line 17 to match your bucket name

---

### 3️⃣ **Files Not Actually Uploading**

**Symptom:** Upload appears to succeed but files don't exist in bucket

**Check:**
1. Go to Admin Panel → System tab
2. Click "Run Storage Diagnostics"
3. Look for "Test File Upload" result
4. Check browser console for upload errors

**Solution:**

If upload fails:
- **Check storage policies** - The bucket needs upload permissions
- Run this SQL in Supabase:

```sql
-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'verification-documents');

-- Allow public to view
CREATE POLICY "Public can view"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'verification-documents');
```

---

### 4️⃣ **Database Has Old/Invalid URLs**

**Symptom:** Upload works now, but old documents still show 404

**Check:**
1. Go to Supabase Dashboard → Table Editor → `seller_verification_documents`
2. Look at the `document_url` column
3. Do the URLs look correct? Should be like:
   ```
   https://[project-id].supabase.co/storage/v1/object/public/verification-documents/[user-id]/id/filename.jpg
   ```

**Solution:**

If URLs look wrong, you need to re-upload documents:
1. Delete old verification records
2. Have sellers re-upload their documents

Or manually fix URLs in database:
```sql
-- Check current URLs
SELECT id, document_url, storage_path FROM seller_verification_documents;

-- If storage_path is correct but document_url is wrong, regenerate URLs
UPDATE seller_verification_documents
SET document_url = 'https://[YOUR-PROJECT-ID].supabase.co/storage/v1/object/public/verification-documents/' || storage_path
WHERE document_url IS NULL OR document_url = '';
```

---

### 5️⃣ **Bucket Exists But Empty/Corrupted**

**Symptom:** Bucket shows in dashboard but API returns 404

**Check:**
1. In Supabase Dashboard → Storage → Click on `verification-documents`
2. Can you see the bucket contents? Or does it error?
3. Try uploading a test file manually

**Solution:**

If bucket is corrupted, recreate it:

```sql
-- Delete old bucket (WARNING: This deletes all files!)
DELETE FROM storage.buckets WHERE id = 'verification-documents';

-- Create new bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('verification-documents', 'verification-documents', true);
```

Then re-upload documents.

---

### 6️⃣ **CORS or Network Issue**

**Symptom:** Upload succeeds but viewing URL gives network error or CORS error

**Check:**
- Open browser DevTools (F12) → Network tab
- Try to load a document URL
- Check for CORS errors in console

**Solution:**

Check Supabase Storage settings:
1. Dashboard → Settings → API
2. Ensure CORS is enabled for your domain
3. Add your domain to allowed origins if needed

---

## Quick Diagnostic Steps

### Step 1: Run Built-in Diagnostics

1. Login as admin
2. Go to **Admin Panel** → **System** tab
3. Click **"Run Storage Diagnostics"**
4. Review all results - any red errors indicate the problem

### Step 2: Check Browser Console

1. Press **F12** to open DevTools
2. Go to **Console** tab
3. Try uploading a document
4. Look for errors with 🔍 or 📤 emoji (those are from our upload code)
5. Look for exact error message

### Step 3: Verify in Supabase Dashboard

1. Go to **Storage** → **verification-documents**
2. Check if files actually exist
3. Click on a file → Copy URL
4. Paste URL in new browser tab
5. Does it load? Or 404?

### Step 4: Test Direct Upload

1. Go to Supabase Dashboard → Storage → verification-documents
2. Click "Upload file"
3. Upload a test image
4. Click on uploaded file → "Copy URL"
5. Open URL in new tab
6. If this works, the problem is in the app code
7. If this also gives 404, the bucket/project has an issue

---

## Common Error Messages Decoded

| Error | Meaning | Solution |
|-------|---------|----------|
| `{"statusCode":"404","error":"Bucket not found"}` | Bucket doesn't exist in this project | Create bucket or check project URL |
| `new row violates row-level security policy` | Database RLS blocking insert | Add RLS policies (see SUPABASE_RLS_SETUP.md) |
| `null value in column "storage_path"` | Upload failed before database save | Check storage policies, run diagnostics |
| `Policy violation` | Storage policy blocking upload | Add storage upload policy |
| `Invalid bucket name` | Bucket name has typo or wrong format | Check bucket name exactly matches `verification-documents` |

---

## Still Not Working?

### Get Help with This Info:

Run diagnostics and share the results:

1. **Storage Diagnostics Output:**
   - Admin Panel → System → Run Storage Diagnostics
   - Take screenshot of all results

2. **Browser Console Errors:**
   - Press F12 → Console tab
   - Upload a document
   - Copy any red errors

3. **Supabase Project Info:**
   - What's your Supabase project URL? (first part, like `https://abcdefg.supabase.co`)
   - Storage Diagnostics will show this

4. **Sample Document URL:**
   - Go to Supabase → Table Editor → seller_verification_documents
   - Copy one document_url value
   - Share it (remove sensitive parts if needed)

5. **What You've Tried:**
   - List steps you've already done from this guide

---

## Prevention Tips

To avoid this issue in the future:

✅ Always run the complete setup SQL script from `SUPABASE_SETUP_CHECKLIST.md`

✅ Use the Storage Diagnostics tool before going live

✅ Test with a real document upload before having sellers use it

✅ Keep your Supabase project URL documented

✅ Check that environment variables match your actual project

---

**Last Updated:** December 2024  
**Related Files:**
- `/SUPABASE_STORAGE_SETUP.md` - How to create buckets
- `/SUPABASE_SETUP_CHECKLIST.md` - Complete setup guide
- `/components/StorageBucketChecker.tsx` - Diagnostic tool
