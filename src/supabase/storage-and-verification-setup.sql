-- TradePassport Storage Buckets and Verification Documents Setup
-- Run this in your Supabase SQL Editor

-- ===================================
-- 1. CREATE STORAGE BUCKETS
-- ===================================

-- Product images bucket (public)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  true,
  10485760, -- 10MB
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- Digital product covers bucket (public)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'digital-products-covers',
  'digital-products-covers',
  true,
  10485760, -- 10MB
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Digital product files bucket (private - for eBooks, PDFs, etc.)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'digital-products-files',
  'digital-products-files',
  false,
  52428800, -- 50MB
  ARRAY['application/pdf', 'application/epub+zip', 'application/zip', 'application/x-zip-compressed']
)
ON CONFLICT (id) DO NOTHING;

-- Course videos bucket (private)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'course-videos',
  'course-videos',
  false,
  524288000, -- 500MB
  ARRAY['video/mp4', 'video/mpeg', 'video/quicktime', 'video/x-msvideo', 'video/webm']
)
ON CONFLICT (id) DO NOTHING;

-- Homepage sliders bucket (public)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'homepage-sliders',
  'homepage-sliders',
  true,
  10485760, -- 10MB
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- User avatars bucket (public)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  2097152, -- 2MB
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Verification documents bucket (private - sensitive documents)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'verification-documents',
  'verification-documents',
  false,
  10485760, -- 10MB
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
)
ON CONFLICT (id) DO NOTHING;

-- ===================================
-- 2. STORAGE POLICIES
-- ===================================

-- Product Images: Anyone can view, sellers can upload
CREATE POLICY "Anyone can view product images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-images');

CREATE POLICY "Authenticated users can upload product images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'product-images' 
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Users can update their own product images"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'product-images' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own product images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'product-images' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Digital Product Covers: Anyone can view, sellers can upload
CREATE POLICY "Anyone can view digital product covers"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'digital-products-covers');

CREATE POLICY "Authenticated users can upload digital product covers"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'digital-products-covers' 
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Users can update their own digital product covers"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'digital-products-covers' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own digital product covers"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'digital-products-covers' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Digital Product Files: Only owner can access
CREATE POLICY "Users can view their own digital product files"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'digital-products-files' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can upload digital product files"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'digital-products-files' 
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Users can update their own digital product files"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'digital-products-files' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own digital product files"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'digital-products-files' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Course Videos: Only owner can access
CREATE POLICY "Users can view their own course videos"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'course-videos' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can upload course videos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'course-videos' 
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Users can delete their own course videos"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'course-videos' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Homepage Sliders: Anyone can view, only admins can manage
CREATE POLICY "Anyone can view slider images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'homepage-sliders');

CREATE POLICY "Admins can upload slider images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'homepage-sliders' 
    AND EXISTS (
      SELECT 1 FROM public.users 
      WHERE auth_id = auth.uid() AND is_admin = true
    )
  );

CREATE POLICY "Admins can delete slider images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'homepage-sliders' 
    AND EXISTS (
      SELECT 1 FROM public.users 
      WHERE auth_id = auth.uid() AND is_admin = true
    )
  );

-- Avatars: Anyone can view, users can manage their own
CREATE POLICY "Anyone can view avatars"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update their own avatar"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'avatars' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own avatar"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'avatars' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Verification Documents: Only owner and admins can access
CREATE POLICY "Users can view their own verification documents"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'verification-documents' 
    AND (
      auth.uid()::text = (storage.foldername(name))[1]
      OR EXISTS (
        SELECT 1 FROM public.users 
        WHERE auth_id = auth.uid() AND is_admin = true
      )
    )
  );

CREATE POLICY "Users can upload verification documents"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'verification-documents' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own verification documents"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'verification-documents' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- ===================================
-- 3. VERIFICATION DOCUMENTS TABLE
-- ===================================

CREATE TABLE IF NOT EXISTS public.seller_verification_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL, -- 'government-id', 'proof-address', 'business-registration', 'tax-certificate'
  document_url TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  rejection_reason TEXT,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID REFERENCES public.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, document_type) -- One document of each type per user
);

-- Indexes for verification documents
CREATE INDEX IF NOT EXISTS idx_verification_docs_user ON public.seller_verification_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_verification_docs_status ON public.seller_verification_documents(status);
CREATE INDEX IF NOT EXISTS idx_verification_docs_type ON public.seller_verification_documents(document_type);

-- Enable RLS on verification documents
ALTER TABLE public.seller_verification_documents ENABLE ROW LEVEL SECURITY;

-- Users can view their own verification documents
CREATE POLICY "Users can view own verification documents"
  ON public.seller_verification_documents
  FOR SELECT
  USING (
    user_id IN (
      SELECT id FROM public.users WHERE auth_id = auth.uid()
    )
  );

-- Users can insert their own verification documents
CREATE POLICY "Users can upload own verification documents"
  ON public.seller_verification_documents
  FOR INSERT
  WITH CHECK (
    user_id IN (
      SELECT id FROM public.users WHERE auth_id = auth.uid()
    )
  );

-- Users can update their own pending verification documents
CREATE POLICY "Users can update own pending verification documents"
  ON public.seller_verification_documents
  FOR UPDATE
  USING (
    user_id IN (
      SELECT id FROM public.users WHERE auth_id = auth.uid()
    )
    AND status = 'pending'
  );

-- Admins can view all verification documents
CREATE POLICY "Admins can view all verification documents"
  ON public.seller_verification_documents
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE auth_id = auth.uid() AND is_admin = true
    )
  );

-- Admins can update all verification documents (for approval/rejection)
CREATE POLICY "Admins can manage all verification documents"
  ON public.seller_verification_documents
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE auth_id = auth.uid() AND is_admin = true
    )
  );

-- Trigger for automatic timestamp updates
CREATE TRIGGER update_verification_docs_updated_at 
  BEFORE UPDATE ON public.seller_verification_documents
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- ===================================
-- 4. ADDITIONAL TABLES FOR ACCOUNT MANAGEMENT
-- ===================================

-- Shipping Addresses Table
CREATE TABLE IF NOT EXISTS public.shipping_addresses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  country TEXT NOT NULL,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_shipping_addresses_user ON public.shipping_addresses(user_id);

ALTER TABLE public.shipping_addresses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own shipping addresses"
  ON public.shipping_addresses
  FOR ALL
  USING (
    user_id IN (
      SELECT id FROM public.users WHERE auth_id = auth.uid()
    )
  );

CREATE TRIGGER update_shipping_addresses_updated_at 
  BEFORE UPDATE ON public.shipping_addresses
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- Payment Methods Table
CREATE TABLE IF NOT EXISTS public.payment_methods (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'card', 'bank_account', 'mobile_money'
  provider TEXT, -- 'visa', 'mastercard', 'flutterwave', etc.
  last4 TEXT,
  card_brand TEXT,
  expiry_month INTEGER,
  expiry_year INTEGER,
  account_name TEXT,
  bank_name TEXT,
  mobile_provider TEXT,
  is_default BOOLEAN DEFAULT FALSE,
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payment_methods_user ON public.payment_methods(user_id);

ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own payment methods"
  ON public.payment_methods
  FOR ALL
  USING (
    user_id IN (
      SELECT id FROM public.users WHERE auth_id = auth.uid()
    )
  );

CREATE TRIGGER update_payment_methods_updated_at 
  BEFORE UPDATE ON public.payment_methods
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- Notification Preferences Table
CREATE TABLE IF NOT EXISTS public.notification_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE UNIQUE,
  order_updates BOOLEAN DEFAULT TRUE,
  promotions BOOLEAN DEFAULT TRUE,
  newsletter BOOLEAN DEFAULT TRUE,
  product_recommendations BOOLEAN DEFAULT TRUE,
  seller_updates BOOLEAN DEFAULT TRUE,
  review_reminders BOOLEAN DEFAULT TRUE,
  security_alerts BOOLEAN DEFAULT TRUE,
  email_notifications BOOLEAN DEFAULT TRUE,
  sms_notifications BOOLEAN DEFAULT FALSE,
  push_notifications BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notification_prefs_user ON public.notification_preferences(user_id);

ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own notification preferences"
  ON public.notification_preferences
  FOR ALL
  USING (
    user_id IN (
      SELECT id FROM public.users WHERE auth_id = auth.uid()
    )
  );

CREATE TRIGGER update_notification_prefs_updated_at 
  BEFORE UPDATE ON public.notification_preferences
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- ===================================
-- SUCCESS MESSAGE
-- ===================================

DO $$
BEGIN
  RAISE NOTICE '✅ TradePassport storage buckets and verification system setup complete!';
  RAISE NOTICE '📦 Created 7 storage buckets with proper policies';
  RAISE NOTICE '🔐 Created seller_verification_documents table';
  RAISE NOTICE '📍 Created shipping_addresses table';
  RAISE NOTICE '💳 Created payment_methods table';
  RAISE NOTICE '🔔 Created notification_preferences table';
END $$;
