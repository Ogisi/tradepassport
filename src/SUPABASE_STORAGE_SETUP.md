# Supabase Storage Buckets Setup Guide

## Overview

TradePassport uses Supabase Storage for file uploads across different features. This guide shows how to create all required storage buckets.

---

## Required Storage Buckets

| Bucket Name | Purpose | Public? | Max File Size | MIME Types |
|------------|---------|---------|---------------|------------|
| `verification-documents` | Seller verification docs (ID, utility bills) | ✅ Yes | 10MB | Images, PDF |
| `product-images` | Marketplace product photos | ✅ Yes | 10MB | Images only |
| `digital-products-covers` | Digital product cover images | ✅ Yes | 10MB | Images only |
| `digital-products-files` | Digital product files (eBooks, PDFs) | ❌ No | 50MB | PDF, EPUB, ZIP |
| `course-videos` | Course video files | ❌ No | 500MB | Video files |
| `homepage-sliders` | Homepage banner images | ✅ Yes | 10MB | Images only |
| `avatars` | User profile pictures | ✅ Yes | 2MB | Images only |

---

## Quick Setup (SQL Script)

Run this SQL script in your Supabase SQL Editor to create all buckets at once:

```sql
-- Create all storage buckets for TradePassport

-- 1. Verification Documents (Public)
INSERT INTO storage.buckets (id, name, public)
VALUES ('verification-documents', 'verification-documents', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Product Images (Public)
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

-- 3. Digital Product Covers (Public)
INSERT INTO storage.buckets (id, name, public)
VALUES ('digital-products-covers', 'digital-products-covers', true)
ON CONFLICT (id) DO NOTHING;

-- 4. Digital Product Files (Private)
INSERT INTO storage.buckets (id, name, public)
VALUES ('digital-products-files', 'digital-products-files', false)
ON CONFLICT (id) DO NOTHING;

-- 5. Course Videos (Private)
INSERT INTO storage.buckets (id, name, public)
VALUES ('course-videos', 'course-videos', false)
ON CONFLICT (id) DO NOTHING;

-- 6. Homepage Sliders (Public)
INSERT INTO storage.buckets (id, name, public)
VALUES ('homepage-sliders', 'homepage-sliders', true)
ON CONFLICT (id) DO NOTHING;

-- 7. User Avatars (Public)
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;
```

---

## Manual Setup (Step by Step)

### 1. Create Verification Documents Bucket

**Purpose:** Store seller verification documents (ID cards, utility bills)

1. Go to **Storage** → **New bucket**
2. Fill in:
   - **Name:** `verification-documents`
   - **Public bucket:** ✅ **YES**
   - **File size limit:** 10485760 (10MB in bytes)
   - **Allowed MIME types:** `image/jpeg, image/png, image/jpg, application/pdf`
3. Click **Create bucket**

### 2. Create Product Images Bucket

**Purpose:** Store marketplace product photos

1. Go to **Storage** → **New bucket**
2. Fill in:
   - **Name:** `product-images`
   - **Public bucket:** ✅ **YES**
   - **File size limit:** 10485760 (10MB)
   - **Allowed MIME types:** `image/jpeg, image/png, image/jpg, image/webp, image/gif`
3. Click **Create bucket**

### 3. Create Digital Products Covers Bucket

**Purpose:** Store cover images for digital products (eBooks, courses)

1. Go to **Storage** → **New bucket**
2. Fill in:
   - **Name:** `digital-products-covers`
   - **Public bucket:** ✅ **YES**
   - **File size limit:** 10485760 (10MB)
   - **Allowed MIME types:** `image/jpeg, image/png, image/jpg, image/webp`
3. Click **Create bucket**

### 4. Create Digital Products Files Bucket

**Purpose:** Store downloadable digital product files (eBooks, PDFs, etc.)

1. Go to **Storage** → **New bucket**
2. Fill in:
   - **Name:** `digital-products-files`
   - **Public bucket:** ❌ **NO** (Private - requires authentication)
   - **File size limit:** 52428800 (50MB)
   - **Allowed MIME types:** `application/pdf, application/epub+zip, application/zip`
3. Click **Create bucket**

### 5. Create Course Videos Bucket

**Purpose:** Store course video files

1. Go to **Storage** → **New bucket**
2. Fill in:
   - **Name:** `course-videos`
   - **Public bucket:** ❌ **NO** (Private)
   - **File size limit:** 524288000 (500MB)
   - **Allowed MIME types:** `video/mp4, video/webm, video/quicktime`
3. Click **Create bucket**

### 6. Create Homepage Sliders Bucket

**Purpose:** Store homepage banner/slider images

1. Go to **Storage** → **New bucket**
2. Fill in:
   - **Name:** `homepage-sliders`
   - **Public bucket:** ✅ **YES**
   - **File size limit:** 10485760 (10MB)
   - **Allowed MIME types:** `image/jpeg, image/png, image/jpg, image/webp`
3. Click **Create bucket**

### 7. Create Avatars Bucket

**Purpose:** Store user profile pictures

1. Go to **Storage** → **New bucket**
2. Fill in:
   - **Name:** `avatars`
   - **Public bucket:** ✅ **YES**
   - **File size limit:** 2097152 (2MB)
   - **Allowed MIME types:** `image/jpeg, image/png, image/jpg, image/webp`
3. Click **Create bucket**

---

## Storage Policies (Optional but Recommended)

After creating the buckets, add storage policies for better security:

### For Public Buckets (verification-documents, product-images, etc.)

```sql
-- Allow authenticated users to upload files
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'verification-documents');

-- Allow public to view/download files
CREATE POLICY "Public can view files"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'verification-documents');

-- Allow users to delete their own files
CREATE POLICY "Users can delete own files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'verification-documents' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

**Note:** Repeat similar policies for other public buckets by changing the `bucket_id`.

### For Private Buckets (digital-products-files, course-videos)

```sql
-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'digital-products-files');

-- Allow users to view their own files OR purchased files
CREATE POLICY "Users can view own or purchased files"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'digital-products-files' 
  AND (
    auth.uid()::text = (storage.foldername(name))[1]
    OR EXISTS (
      SELECT 1 FROM orders 
      WHERE user_id = auth.uid()::text 
      AND status = 'completed'
    )
  )
);

-- Allow users to delete their own files
CREATE POLICY "Users can delete own files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'digital-products-files' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

---

## Verification

After setup, verify all buckets are created:

1. Go to **Storage** in Supabase Dashboard
2. You should see all 7 buckets listed
3. Test upload by going to a bucket → **Upload file**

---

## Troubleshooting

### Error: "Bucket not found"

**Solution:** Run the SQL script above to create missing buckets.

### Error: "Policy violation" when uploading

**Solution:** Add storage policies as shown in the policies section above.

### Error: "File size exceeds maximum"

**Solution:** Check the bucket's file size limit and increase if needed:

```sql
-- Update file size limit (example: 20MB for product-images)
UPDATE storage.buckets
SET file_size_limit = 20971520
WHERE id = 'product-images';
```

### Error: "Invalid MIME type"

**Solution:** Update allowed MIME types:

```sql
-- Update allowed MIME types
UPDATE storage.buckets
SET allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
WHERE id = 'verification-documents';
```

---

## Integration with TradePassport

The TradePassport app uses these buckets through the `/lib/storageUpload.ts` utility file:

- `uploadVerificationDocument()` → `verification-documents`
- `uploadProductImage()` → `product-images`
- `uploadDigitalProductCover()` → `digital-products-covers`
- `uploadDigitalProductFile()` → `digital-products-files`
- `uploadCourseVideo()` → `course-videos`
- `uploadSliderImage()` → `homepage-sliders`
- `uploadAvatar()` → `avatars`

All upload functions include:
- ✅ File validation (type, size)
- ✅ Unique filename generation
- ✅ Error handling
- ✅ Public URL generation

---

## Security Best Practices

1. ✅ **Enable RLS on storage.objects table**
2. ✅ **Set appropriate file size limits** to prevent abuse
3. ✅ **Restrict MIME types** to only what's needed
4. ✅ **Use private buckets** for sensitive content (digital products, videos)
5. ✅ **Organize files in folders** by user ID for easy management
6. ⚠️ **Regularly audit** uploaded files for inappropriate content
7. ⚠️ **Consider CDN integration** for better performance

---

## Next Steps

After creating all buckets:

1. ✅ Test verification document upload in the app
2. ✅ Test product image upload when creating products
3. ✅ Verify admin can view verification documents in Admin Panel
4. ✅ Set up automatic file cleanup policies (optional)
5. ✅ Configure CDN or transform images for optimization (optional)

---

**Need help?** Check the [Supabase Storage Documentation](https://supabase.com/docs/guides/storage)
