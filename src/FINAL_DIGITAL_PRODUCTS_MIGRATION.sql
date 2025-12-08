-- ================================================================
-- DIGITAL PRODUCTS TABLE MIGRATION - FINAL VERSION
-- ================================================================
-- This migration creates the digital_products table with simplified RLS
-- Uses seller_id (consistent with application code)
-- Run this in your Supabase SQL Editor
-- ================================================================

-- Step 1: Create digital_products table
CREATE TABLE IF NOT EXISTS public.digital_products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  seller_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  
  -- Product type and status
  product_type TEXT NOT NULL CHECK (product_type IN ('book', 'course', 'service', 'subscription')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'published', 'rejected')),
  
  -- Common fields for all digital products
  title TEXT NOT NULL,
  author TEXT,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
  
  -- Images and files
  cover_image TEXT,
  file_url TEXT,
  sample_url TEXT,
  video_url TEXT,
  
  -- Book-specific fields
  format TEXT,
  ebook_price DECIMAL(10, 2),
  isbn TEXT,
  pages INTEGER,
  language TEXT DEFAULT 'English',
  
  -- Course-specific fields
  duration TEXT,
  lessons INTEGER,
  level TEXT,
  syllabus TEXT,
  
  -- Service-specific fields
  delivery_time TEXT,
  revisions TEXT,
  requirements TEXT,
  
  -- Subscription-specific fields
  billing_cycle TEXT,
  download_limit TEXT,
  total_assets TEXT,
  
  -- Ratings and stats
  rating DECIMAL(3, 2) DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  reviews_count INTEGER DEFAULT 0,
  download_count INTEGER DEFAULT 0,
  sales_count INTEGER DEFAULT 0,
  
  -- Admin fields
  rejection_reason TEXT,
  approved_at TIMESTAMP WITH TIME ZONE,
  approved_by UUID REFERENCES public.users(id),
  
  -- Metadata
  is_featured BOOLEAN DEFAULT FALSE,
  is_bestseller BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 2: Create indexes
CREATE INDEX IF NOT EXISTS idx_digital_products_seller ON public.digital_products(seller_id);
CREATE INDEX IF NOT EXISTS idx_digital_products_type ON public.digital_products(product_type);
CREATE INDEX IF NOT EXISTS idx_digital_products_status ON public.digital_products(status);
CREATE INDEX IF NOT EXISTS idx_digital_products_category ON public.digital_products(category);
CREATE INDEX IF NOT EXISTS idx_digital_products_created ON public.digital_products(created_at DESC);

-- Step 3: Enable RLS
ALTER TABLE public.digital_products ENABLE ROW LEVEL SECURITY;

-- Step 4: Drop old policies if they exist
DROP POLICY IF EXISTS "digital_products_select" ON public.digital_products;
DROP POLICY IF EXISTS "digital_products_insert" ON public.digital_products;
DROP POLICY IF EXISTS "digital_products_update" ON public.digital_products;
DROP POLICY IF EXISTS "digital_products_delete" ON public.digital_products;
DROP POLICY IF EXISTS "digital_products_admin" ON public.digital_products;
DROP POLICY IF EXISTS "digital_products_select_all" ON public.digital_products;
DROP POLICY IF EXISTS "digital_products_insert_own" ON public.digital_products;
DROP POLICY IF EXISTS "digital_products_update_own" ON public.digital_products;
DROP POLICY IF EXISTS "digital_products_delete_own" ON public.digital_products;

-- Step 5: Create simple, working RLS policies

-- SELECT: Public can see published, sellers see their own, admins see all
CREATE POLICY "digital_products_select" ON public.digital_products
  FOR SELECT
  TO authenticated, anon
  USING (
    status = 'published'
    OR (auth.uid() IS NOT NULL AND seller_id = (SELECT id FROM public.users WHERE auth_id = auth.uid()))
    OR (auth.uid() IS NOT NULL AND EXISTS (SELECT 1 FROM public.users WHERE auth_id = auth.uid() AND is_admin = true))
  );

-- INSERT: Authenticated users can create for themselves
CREATE POLICY "digital_products_insert" ON public.digital_products
  FOR INSERT
  TO authenticated
  WITH CHECK (
    seller_id = (SELECT id FROM public.users WHERE auth_id = auth.uid())
  );

-- UPDATE: Sellers can update their own, admins can update all
CREATE POLICY "digital_products_update" ON public.digital_products
  FOR UPDATE
  TO authenticated
  USING (
    seller_id = (SELECT id FROM public.users WHERE auth_id = auth.uid())
    OR EXISTS (SELECT 1 FROM public.users WHERE auth_id = auth.uid() AND is_admin = true)
  );

-- DELETE: Sellers can delete their own, admins can delete all
CREATE POLICY "digital_products_delete" ON public.digital_products
  FOR DELETE
  TO authenticated
  USING (
    seller_id = (SELECT id FROM public.users WHERE auth_id = auth.uid())
    OR EXISTS (SELECT 1 FROM public.users WHERE auth_id = auth.uid() AND is_admin = true)
  );

-- Step 6: Create updated_at trigger function if needed
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Step 7: Create trigger
DROP TRIGGER IF EXISTS update_digital_products_updated_at ON public.digital_products;
CREATE TRIGGER update_digital_products_updated_at
  BEFORE UPDATE ON public.digital_products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Step 8: Add table comment
COMMENT ON TABLE public.digital_products IS 'Digital marketplace products: books, courses, services, subscriptions. Uses seller_id to match marketplace products table.';

-- ================================================================
-- VERIFICATION
-- ================================================================
SELECT 'SUCCESS! Digital products table created with seller_id' AS message;
SELECT COUNT(*) AS column_count FROM information_schema.columns 
WHERE table_name = 'digital_products' AND table_schema = 'public';

-- Verify seller_id column exists
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'digital_products' 
  AND table_schema = 'public' 
  AND column_name = 'seller_id';
