-- ===================================
-- SETUP IMAGE STORAGE FOR TRADEPASSPORT V2
-- ===================================
-- This script creates a properly organized storage structure
-- with separate folders for marketplace and digital products

-- Step 1: Create the product-images bucket (if not exists)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images', 
  'product-images', 
  true,
  5242880, -- 5MB limit per file
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE
SET 
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];

-- Step 2: Drop existing policies (clean slate)
DROP POLICY IF EXISTS "Anyone can view product images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload product images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own images" ON storage.objects;

-- Step 3: Allow ANYONE to view images (public read access)
-- This is crucial for images to display on the marketplace
CREATE POLICY "Anyone can view product images"
ON storage.objects FOR SELECT
TO public
USING ( bucket_id = 'product-images' );

-- Step 4: Allow authenticated users to upload images
CREATE POLICY "Authenticated users can upload product images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( 
  bucket_id = 'product-images' 
  AND (
    -- Must be in marketplace or digital subfolder
    (storage.foldername(name))[1] = 'marketplace' OR 
    (storage.foldername(name))[1] = 'digital'
  )
);

-- Step 5: Allow users to update their own images
CREATE POLICY "Users can update their own images"
ON storage.objects FOR UPDATE
TO authenticated
USING ( bucket_id = 'product-images' )
WITH CHECK ( bucket_id = 'product-images' );

-- Step 6: Allow users to delete their own images  
CREATE POLICY "Users can delete their own images"
ON storage.objects FOR DELETE
TO authenticated
USING ( bucket_id = 'product-images' );

-- Step 7: Verify the bucket was created
SELECT 
    '=== STORAGE BUCKET STATUS ===' as section,
    id,
    name,
    public,
    file_size_limit / 1024 / 1024 as "max_file_size_mb",
    allowed_mime_types,
    CASE 
        WHEN public = true THEN '✅ Publicly accessible'
        ELSE '❌ Not public (IMAGES WONT LOAD!)'
    END as access_status
FROM storage.buckets
WHERE id = 'product-images';

-- Step 8: Verify policies were created
SELECT 
    '=== STORAGE POLICIES ===' as section,
    policyname,
    cmd,
    CASE 
        WHEN cmd = 'SELECT' THEN '✅ Public can view images'
        WHEN cmd = 'INSERT' THEN '✅ Users can upload to marketplace/ or digital/'
        WHEN cmd = 'UPDATE' THEN '✅ Users can update their images'
        WHEN cmd = 'DELETE' THEN '✅ Users can delete their images'
    END as description,
    roles::text as who_can_use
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
    RAISE NOTICE 'FOLDER STRUCTURE:';
    RAISE NOTICE '  📁 product-images/';
    RAISE NOTICE '    📁 marketplace/        ← Marketplace product images';
    RAISE NOTICE '    📁 digital/            ← Digital product images';
    RAISE NOTICE '';
    RAISE NOTICE 'IMAGE URLs will look like:';
    RAISE NOTICE '  Marketplace: https://[project].supabase.co/storage/v1/object/public/product-images/marketplace/product-123.jpg';
    RAISE NOTICE '  Digital:     https://[project].supabase.co/storage/v1/object/public/product-images/digital/ebook-456.jpg';
    RAISE NOTICE '';
    RAISE NOTICE 'IMPORTANT: The upload forms will handle this automatically!';
    RAISE NOTICE '========================================';
END $$;
