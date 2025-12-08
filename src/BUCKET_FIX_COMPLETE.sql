-- =====================================================
-- COMPLETE FIX FOR VERIFICATION-DOCUMENTS BUCKET
-- =====================================================
-- Run this entire script in Supabase SQL Editor
-- This will fix MIME type restrictions and permissions
-- =====================================================

-- Step 1: Check if bucket exists
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'verification-documents') THEN
    -- Create bucket if it doesn't exist
    INSERT INTO storage.buckets (id, name, public, file_size_limit)
    VALUES (
      'verification-documents',
      'verification-documents',
      true,
      10485760  -- 10MB
    );
    RAISE NOTICE 'Created verification-documents bucket';
  ELSE
    RAISE NOTICE 'Bucket already exists';
  END IF;
END $$;

-- Step 2: Remove or fix MIME type restrictions
UPDATE storage.buckets 
SET allowed_mime_types = ARRAY[
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'application/pdf'
]::text[]
WHERE id = 'verification-documents';

-- Step 3: Ensure bucket is public
UPDATE storage.buckets 
SET public = true
WHERE id = 'verification-documents';

-- Step 4: Set reasonable file size limit (10MB)
UPDATE storage.buckets 
SET file_size_limit = 10485760
WHERE id = 'verification-documents';

-- Step 5: Drop existing policies (if any)
DROP POLICY IF EXISTS "Authenticated users can upload" ON storage.objects;
DROP POLICY IF EXISTS "Public can view" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public viewing" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload verification documents" ON storage.objects;
DROP POLICY IF EXISTS "Public can view verification documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their verification documents" ON storage.objects;

-- Step 6: Create comprehensive storage policies
CREATE POLICY "verification_documents_upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'verification-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "verification_documents_view"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'verification-documents');

CREATE POLICY "verification_documents_update"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'verification-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'verification-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "verification_documents_delete"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'verification-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Step 7: Create helper function to view bucket config
CREATE OR REPLACE FUNCTION get_bucket_config(bucket_name text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  SELECT row_to_json(b)
  INTO result
  FROM storage.buckets b
  WHERE b.id = bucket_name;
  
  RETURN result;
END;
$$;

-- Step 8: Grant execute permission on helper function
GRANT EXECUTE ON FUNCTION get_bucket_config(text) TO authenticated, anon;

-- Step 9: Verify configuration
SELECT 
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types,
  created_at
FROM storage.buckets
WHERE id = 'verification-documents';

-- Step 10: Show storage policies
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE tablename = 'objects' AND policyname LIKE '%verification%'
ORDER BY policyname;

-- =====================================================
-- EXPECTED RESULTS
-- =====================================================
-- You should see:
-- 1. Bucket exists with public = true
-- 2. allowed_mime_types includes image/jpeg, image/png, application/pdf
-- 3. file_size_limit = 10485760 (10MB)
-- 4. Four policies: upload, view, update, delete
-- =====================================================

-- =====================================================
-- IF YOU STILL HAVE ISSUES
-- =====================================================
-- Try this nuclear option (WARNING: Deletes all files!):
/*
DELETE FROM storage.objects WHERE bucket_id = 'verification-documents';
DELETE FROM storage.buckets WHERE id = 'verification-documents';

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'verification-documents',
  'verification-documents',
  true,
  10485760,
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']::text[]
);
*/
-- =====================================================
