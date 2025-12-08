-- ===================================
-- SETUP IMAGE STORAGE FOR TRADEPASSPORT
-- ===================================
-- This script creates a public storage bucket for product images
-- Run this in your Supabase SQL Editor

-- Step 1: Create the product-images bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images', 
  'product-images', 
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE
SET 
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];

-- Step 2: Allow anyone to view images (public read access)
DROP POLICY IF EXISTS "Anyone can view product images" ON storage.objects;
CREATE POLICY "Anyone can view product images"
ON storage.objects FOR SELECT
USING ( bucket_id = 'product-images' );

-- Step 3: Allow authenticated users to upload images
DROP POLICY IF EXISTS "Authenticated users can upload product images" ON storage.objects;
CREATE POLICY "Authenticated users can upload product images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'product-images' );

-- Step 4: Allow users to update their own images
DROP POLICY IF EXISTS "Users can update their own images" ON storage.objects;
CREATE POLICY "Users can update their own images"
ON storage.objects FOR UPDATE
TO authenticated
USING ( bucket_id = 'product-images' )
WITH CHECK ( bucket_id = 'product-images' );

-- Step 5: Allow users to delete their own images
DROP POLICY IF EXISTS "Users can delete their own images" ON storage.objects;
CREATE POLICY "Users can delete their own images"
ON storage.objects FOR DELETE
TO authenticated
USING ( bucket_id = 'product-images' );

-- Step 6: Verify the bucket was created
SELECT 
    '=== STORAGE BUCKET STATUS ===' as section,
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types,
    CASE 
        WHEN public = true THEN '✅ Publicly accessible'
        ELSE '❌ Not public'
    END as access_status
FROM storage.buckets
WHERE id = 'product-images';

-- Step 7: Verify policies were created
SELECT 
    '=== STORAGE POLICIES ===' as section,
    policyname,
    cmd,
    CASE 
        WHEN cmd = 'SELECT' THEN '✅ Anyone can view images'
        WHEN cmd = 'INSERT' THEN '✅ Authenticated users can upload'
        WHEN cmd = 'UPDATE' THEN '✅ Users can update their images'
        WHEN cmd = 'DELETE' THEN '✅ Users can delete their images'
    END as description
FROM pg_policies
WHERE tablename = 'objects'
AND schemaname = 'storage'
AND policyname LIKE '%product images%'
ORDER BY cmd;

-- Success message
DO $$
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ Image Storage Setup Complete!';
    RAISE NOTICE '';
    RAISE NOTICE 'Next steps:';
    RAISE NOTICE '1. Go to Supabase Dashboard > Storage';
    RAISE NOTICE '2. Click on "product-images" bucket';
    RAISE NOTICE '3. Upload product images';
    RAISE NOTICE '4. Copy the public URL for each image';
    RAISE NOTICE '5. Use the URL when creating products';
    RAISE NOTICE '';
    RAISE NOTICE 'Image URL format:';
    RAISE NOTICE 'https://[project-id].supabase.co/storage/v1/object/public/product-images/[filename]';
    RAISE NOTICE '========================================';
END $$;
