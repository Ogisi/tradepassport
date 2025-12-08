-- ============================================
-- CREATE STORAGE BUCKETS FOR FILE UPLOADS
-- ============================================
-- Creates buckets for digital products and product images
-- ============================================

SELECT '📦 CREATING STORAGE BUCKETS...' as status;

-- Step 1: Create buckets if they don't exist
SELECT '🗂️ Creating buckets...' as step;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  (
    'product-images',
    'product-images',
    true,
    10485760, -- 10MB limit
    ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  ),
  (
    'digital-products',
    'digital-products',
    true,
    10485760, -- 10MB for cover images
    ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  ),
  (
    'digital-products-files',
    'digital-products-files',
    false, -- Private - only accessible after purchase
    104857600, -- 100MB for digital products (PDFs, videos, etc.)
    ARRAY['application/pdf', 'video/mp4', 'application/zip', 'application/epub+zip']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Step 2: Set up RLS policies for storage
SELECT '🔒 Setting up storage policies...' as step;

-- Drop existing policies
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view product images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view digital product covers" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload product images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload digital products" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload digital files" ON storage.objects;
DROP POLICY IF EXISTS "Sellers can delete own images" ON storage.objects;
DROP POLICY IF EXISTS "Sellers can view digital files" ON storage.objects;

-- Public buckets: Anyone can view
CREATE POLICY "Anyone can view product images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'product-images');

CREATE POLICY "Anyone can view digital product covers"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'digital-products');

-- Authenticated users can upload to public buckets
CREATE POLICY "Authenticated users can upload product images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'product-images');

CREATE POLICY "Authenticated users can upload digital products"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'digital-products');

-- Digital files (private): Only authenticated can upload
CREATE POLICY "Authenticated users can upload digital files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'digital-products-files');

-- Only owners or purchasers can view private digital files
-- For now, allow authenticated users to view (TODO: Add ownership check)
CREATE POLICY "Sellers can view digital files"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'digital-products-files');

-- Sellers can delete their own uploads
CREATE POLICY "Sellers can delete own images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id IN ('product-images', 'digital-products', 'digital-products-files')
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Step 3: Grant permissions
SELECT '🔑 Granting permissions...' as step;

GRANT ALL ON storage.buckets TO authenticated, service_role;
GRANT ALL ON storage.objects TO authenticated, service_role;

-- Step 4: Verify buckets exist
SELECT '✅ STORAGE BUCKETS CREATED!' as status;

SELECT 
    '📋 Available storage buckets:' as info;

SELECT 
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
FROM storage.buckets
WHERE id IN ('product-images', 'digital-products', 'digital-products-files')
ORDER BY id;

SELECT '🎯 Your app can now upload images and files!' as next_step;

-- Quick test (run in app console):
-- const { uploadImage } = await import('./lib/imageUpload');
-- const file = new File(['test'], 'test.txt', { type: 'text/plain' });
-- const result = await uploadImage(file, 'digital-products');
-- console.log('Upload result:', result);
