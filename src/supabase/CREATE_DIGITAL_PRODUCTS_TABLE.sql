-- Create separate digital_products table for digital marketplace
-- This separates digital products (books, courses, services, subscriptions) from physical marketplace products

CREATE TABLE IF NOT EXISTS public.digital_products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  seller_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Product type and status
  product_type TEXT NOT NULL CHECK (product_type IN ('book', 'course', 'service', 'subscription')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'published', 'rejected')),
  
  -- Common fields for all digital products
  title TEXT NOT NULL,
  author TEXT, -- Author/Instructor/Provider name
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
  
  -- Images and files
  cover_image TEXT, -- Main cover/thumbnail image
  file_url TEXT, -- Main downloadable file (eBook PDF, course video, etc.)
  sample_url TEXT, -- Preview/sample file
  video_url TEXT, -- For course preview videos
  
  -- Book-specific fields
  format TEXT, -- 'eBook', 'Hardcopy', 'Both'
  ebook_price DECIMAL(10, 2), -- Separate price for eBook if format is 'Both'
  isbn TEXT,
  pages INTEGER,
  language TEXT DEFAULT 'English',
  
  -- Course-specific fields
  duration TEXT, -- e.g., "12 hours", "6 weeks"
  lessons INTEGER, -- Number of lessons
  level TEXT, -- 'Beginner', 'Intermediate', 'Advanced', 'All Levels'
  syllabus TEXT, -- Course syllabus/outline
  
  -- Service-specific fields
  delivery_time TEXT, -- e.g., "3-5 days"
  revisions TEXT, -- e.g., "3 revisions", "Unlimited"
  requirements TEXT, -- What buyer needs to provide
  
  -- Subscription-specific fields
  billing_cycle TEXT, -- 'monthly', 'yearly'
  download_limit TEXT, -- e.g., "Unlimited", "100 per month"
  total_assets TEXT, -- e.g., "10,000+ photos"
  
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

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_digital_products_seller ON public.digital_products(seller_id);
CREATE INDEX IF NOT EXISTS idx_digital_products_type ON public.digital_products(product_type);
CREATE INDEX IF NOT EXISTS idx_digital_products_status ON public.digital_products(status);
CREATE INDEX IF NOT EXISTS idx_digital_products_category ON public.digital_products(category);
CREATE INDEX IF NOT EXISTS idx_digital_products_featured ON public.digital_products(is_featured) WHERE is_featured = true;
CREATE INDEX IF NOT EXISTS idx_digital_products_created ON public.digital_products(created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.digital_products ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Anyone can read published digital products
CREATE POLICY "Anyone can read published digital products" ON public.digital_products
  FOR SELECT USING (
    status = 'published' 
    OR seller_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid())
  );

-- Authenticated sellers can create digital products
CREATE POLICY "Sellers can create digital products" ON public.digital_products
  FOR INSERT WITH CHECK (
    auth.uid() IS NOT NULL
    AND seller_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid())
  );

-- Sellers can update their own digital products
CREATE POLICY "Sellers can update own digital products" ON public.digital_products
  FOR UPDATE USING (
    seller_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid())
  );

-- Sellers can delete their own digital products
CREATE POLICY "Sellers can delete own digital products" ON public.digital_products
  FOR DELETE USING (
    seller_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid())
  );

-- Admins can do anything with digital products
CREATE POLICY "Admins can manage all digital products" ON public.digital_products
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE auth_id = auth.uid() AND is_admin = true)
  );

-- Trigger for automatic timestamp updates
CREATE TRIGGER update_digital_products_updated_at 
  BEFORE UPDATE ON public.digital_products
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- Function to get digital products with seller info
CREATE OR REPLACE FUNCTION get_digital_products_with_seller()
RETURNS TABLE (
  id UUID,
  seller_id UUID,
  product_type TEXT,
  status TEXT,
  title TEXT,
  author TEXT,
  category TEXT,
  description TEXT,
  price DECIMAL,
  cover_image TEXT,
  file_url TEXT,
  sample_url TEXT,
  video_url TEXT,
  format TEXT,
  ebook_price DECIMAL,
  isbn TEXT,
  pages INTEGER,
  language TEXT,
  duration TEXT,
  lessons INTEGER,
  level TEXT,
  syllabus TEXT,
  delivery_time TEXT,
  revisions TEXT,
  requirements TEXT,
  billing_cycle TEXT,
  download_limit TEXT,
  total_assets TEXT,
  rating DECIMAL,
  reviews_count INTEGER,
  download_count INTEGER,
  sales_count INTEGER,
  is_featured BOOLEAN,
  is_bestseller BOOLEAN,
  created_at TIMESTAMP WITH TIME ZONE,
  seller_name TEXT,
  seller_email TEXT,
  seller_country TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    dp.*,
    CONCAT(u.first_name, ' ', u.last_name) as seller_name,
    u.email as seller_email,
    u.country as seller_country
  FROM public.digital_products dp
  LEFT JOIN public.users u ON dp.seller_id = u.id
  WHERE dp.status = 'published'
  ORDER BY dp.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON TABLE public.digital_products IS 'Stores digital marketplace products: books, courses, services, and subscriptions';
