-- ================================================================
-- SUPABASE STORAGE BUCKETS SETUP - FIXED VERSION
-- ================================================================
-- Creates all necessary storage buckets for TradePassport
-- Compatible with role-based users table (role = 'admin')
-- Run this in your Supabase SQL Editor
-- ================================================================

-- ================================================================
-- STEP 1: CREATE STORAGE BUCKETS
-- ================================================================

-- 1. Product images bucket (marketplace products)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  true,
  10485760, -- 10MB
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];

-- 2. Digital products cover images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'digital-products-covers',
  'digital-products-covers',
  true,
  5242880, -- 5MB
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

-- 3. Digital products files (eBooks, PDFs, etc.)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'digital-products-files',
  'digital-products-files',
  false, -- Private - requires authentication to download
  52428800, -- 50MB
  ARRAY['application/pdf', 'application/epub+zip', 'application/zip', 'application/x-zip-compressed']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 52428800,
  allowed_mime_types = ARRAY['application/pdf', 'application/epub+zip', 'application/zip', 'application/x-zip-compressed'];

-- 4. Course videos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'course-videos',
  'course-videos',
  false, -- Private - requires purchase to access
  524288000, -- 500MB
  ARRAY['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 524288000,
  allowed_mime_types = ARRAY['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo'];

-- 5. Homepage sliders
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'homepage-sliders',
  'homepage-sliders',
  true,
  5242880, -- 5MB
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

-- 6. User avatars/profile images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  2097152, -- 2MB
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

-- 7. Seller verification documents
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'verification-documents',
  'verification-documents',
  false, -- Private - admin only
  10485760, -- 10MB
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];

-- ================================================================
-- STEP 2: CREATE STORAGE POLICIES
-- ================================================================

-- PUBLIC BUCKETS: Anyone can view, authenticated users can upload

-- Product images policies
DROP POLICY IF EXISTS "product_images_public_read" ON storage.objects;
CREATE POLICY "product_images_public_read" ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "product_images_authenticated_upload" ON storage.objects;
CREATE POLICY "product_images_authenticated_upload" ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'product-images');

DROP POLICY IF EXISTS "product_images_own_delete" ON storage.objects;
CREATE POLICY "product_images_own_delete" ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'product-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Digital products covers policies
DROP POLICY IF EXISTS "digital_covers_public_read" ON storage.objects;
CREATE POLICY "digital_covers_public_read" ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'digital-products-covers');

DROP POLICY IF EXISTS "digital_covers_authenticated_upload" ON storage.objects;
CREATE POLICY "digital_covers_authenticated_upload" ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'digital-products-covers');

DROP POLICY IF EXISTS "digital_covers_own_delete" ON storage.objects;
CREATE POLICY "digital_covers_own_delete" ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'digital-products-covers' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Homepage sliders policies (admin only upload)
DROP POLICY IF EXISTS "sliders_public_read" ON storage.objects;
CREATE POLICY "sliders_public_read" ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'homepage-sliders');

DROP POLICY IF EXISTS "sliders_admin_upload" ON storage.objects;
CREATE POLICY "sliders_admin_upload" ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'homepage-sliders' 
    AND EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() 
      AND role = 'admin'
    )
  );

DROP POLICY IF EXISTS "sliders_admin_delete" ON storage.objects;
CREATE POLICY "sliders_admin_delete" ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'homepage-sliders'
    AND EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() 
      AND role = 'admin'
    )
  );

-- Avatars policies
DROP POLICY IF EXISTS "avatars_public_read" ON storage.objects;
CREATE POLICY "avatars_public_read" ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "avatars_own_upload" ON storage.objects;
CREATE POLICY "avatars_own_upload" ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

DROP POLICY IF EXISTS "avatars_own_update" ON storage.objects;
CREATE POLICY "avatars_own_update" ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

DROP POLICY IF EXISTS "avatars_own_delete" ON storage.objects;
CREATE POLICY "avatars_own_delete" ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- PRIVATE BUCKETS: Only authenticated users with proper permissions

-- Digital products files (buyers only)
DROP POLICY IF EXISTS "digital_files_authenticated_read" ON storage.objects;
CREATE POLICY "digital_files_authenticated_read" ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'digital-products-files'
    AND (
      -- User is the seller
      auth.uid()::text = (storage.foldername(name))[1]
      OR
      -- User has purchased this product (check order_items)
      EXISTS (
        SELECT 1 FROM public.order_items oi
        JOIN public.orders o ON oi.order_id = o.id
        JOIN public.digital_products dp ON oi.product_id = dp.id
        WHERE o.user_id = auth.uid()
          AND o.status IN ('completed', 'processing')
          AND dp.file_url LIKE '%' || name || '%'
      )
      OR
      -- User is admin
      EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() 
        AND role = 'admin'
      )
    )
  );

DROP POLICY IF EXISTS "digital_files_seller_upload" ON storage.objects;
CREATE POLICY "digital_files_seller_upload" ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'digital-products-files'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "digital_files_own_delete" ON storage.objects;
CREATE POLICY "digital_files_own_delete" ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'digital-products-files'
    AND (
      auth.uid()::text = (storage.foldername(name))[1]
      OR EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() 
        AND role = 'admin'
      )
    )
  );

-- Course videos (enrolled students only)
DROP POLICY IF EXISTS "course_videos_enrolled_read" ON storage.objects;
CREATE POLICY "course_videos_enrolled_read" ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'course-videos'
    AND (
      -- User is the instructor
      auth.uid()::text = (storage.foldername(name))[1]
      OR
      -- User has purchased this course
      EXISTS (
        SELECT 1 FROM public.order_items oi
        JOIN public.orders o ON oi.order_id = o.id
        JOIN public.digital_products dp ON oi.product_id = dp.id
        WHERE o.user_id = auth.uid()
          AND o.status IN ('completed', 'processing')
          AND dp.video_url LIKE '%' || name || '%'
      )
      OR
      -- User is admin
      EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() 
        AND role = 'admin'
      )
    )
  );

DROP POLICY IF EXISTS "course_videos_instructor_upload" ON storage.objects;
CREATE POLICY "course_videos_instructor_upload" ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'course-videos'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "course_videos_own_delete" ON storage.objects;
CREATE POLICY "course_videos_own_delete" ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'course-videos'
    AND (
      auth.uid()::text = (storage.foldername(name))[1]
      OR EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() 
        AND role = 'admin'
      )
    )
  );

-- Verification documents (admin only read)
DROP POLICY IF EXISTS "verification_docs_admin_read" ON storage.objects;
CREATE POLICY "verification_docs_admin_read" ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'verification-documents'
    AND (
      auth.uid()::text = (storage.foldername(name))[1]
      OR EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() 
        AND role = 'admin'
      )
    )
  );

DROP POLICY IF EXISTS "verification_docs_seller_upload" ON storage.objects;
CREATE POLICY "verification_docs_seller_upload" ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'verification-documents'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "verification_docs_own_delete" ON storage.objects;
CREATE POLICY "verification_docs_own_delete" ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'verification-documents'
    AND (
      auth.uid()::text = (storage.foldername(name))[1]
      OR EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() 
        AND role = 'admin'
      )
    )
  );

-- ================================================================
-- VERIFICATION
-- ================================================================
SELECT 
  'Storage buckets created successfully!' as message,
  COUNT(*) as bucket_count
FROM storage.buckets
WHERE id IN (
  'product-images',
  'digital-products-covers',
  'digital-products-files',
  'course-videos',
  'homepage-sliders',
  'avatars',
  'verification-documents'
);

-- Show all buckets
SELECT 
  id,
  name,
  public,
  file_size_limit / 1048576 as max_size_mb,
  allowed_mime_types
FROM storage.buckets
WHERE id IN (
  'product-images',
  'digital-products-covers',
  'digital-products-files',
  'course-videos',
  'homepage-sliders',
  'avatars',
  'verification-documents'
)
ORDER BY id;
