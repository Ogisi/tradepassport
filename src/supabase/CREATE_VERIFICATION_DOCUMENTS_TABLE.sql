-- ===================================
-- CREATE VERIFICATION DOCUMENTS TABLE
-- ===================================
-- This script creates the seller_verification_documents table
-- Run this in your Supabase SQL Editor

-- Step 1: Create the table
CREATE TABLE IF NOT EXISTS public.seller_verification_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL, -- 'government-id', 'proof-address', 'business-registration', 'tax-certificate'
  document_url TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  file_name TEXT,
  file_size INTEGER,
  mime_type TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  reviewed_by UUID REFERENCES public.users(id),
  reviewed_at TIMESTAMPTZ,
  uploaded_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, document_type) -- One document of each type per user
);

-- Step 2: Create indexes
CREATE INDEX IF NOT EXISTS idx_verification_docs_user ON public.seller_verification_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_verification_docs_status ON public.seller_verification_documents(status);
CREATE INDEX IF NOT EXISTS idx_verification_docs_type ON public.seller_verification_documents(document_type);

-- Step 3: Enable RLS
ALTER TABLE public.seller_verification_documents ENABLE ROW LEVEL SECURITY;

-- Step 4: Create RLS policies
-- Users can view their own verification documents
CREATE POLICY "verification_docs_select_own" 
  ON public.seller_verification_documents
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Users can insert their own verification documents
CREATE POLICY "verification_docs_insert_own"
  ON public.seller_verification_documents
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Users can update their own pending verification documents
CREATE POLICY "verification_docs_update_own"
  ON public.seller_verification_documents
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid() AND status = 'pending');

-- Admins can view all verification documents
CREATE POLICY "verification_docs_select_admin"
  ON public.seller_verification_documents
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE users.id = auth.uid() 
      AND users.is_admin = true
    )
  );

-- Admins can update any verification document (for approval/rejection)
CREATE POLICY "verification_docs_update_admin"
  ON public.seller_verification_documents
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE users.id = auth.uid() 
      AND users.is_admin = true
    )
  );

-- Step 5: Create updated_at trigger
CREATE OR REPLACE FUNCTION update_verification_documents_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_verification_documents_updated_at
  BEFORE UPDATE ON public.seller_verification_documents
  FOR EACH ROW
  EXECUTE FUNCTION update_verification_documents_updated_at();

-- Step 6: Verify table was created
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'seller_verification_documents'
ORDER BY ordinal_position;

-- Success message
DO $$
BEGIN
    RAISE NOTICE '✅ seller_verification_documents table created successfully!';
    RAISE NOTICE '✅ Indexes and RLS policies created';
    RAISE NOTICE '✅ Admin panel can now load pending verification documents';
END $$;
