-- TradePassport Database Schema
-- Production-ready schema for Supabase PostgreSQL

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  auth_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  first_name TEXT,
  last_name TEXT,
  is_product_seller BOOLEAN DEFAULT FALSE,
  is_book_seller BOOLEAN DEFAULT FALSE,
  is_admin BOOLEAN DEFAULT FALSE,
  country TEXT,
  profile_image TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Products table (marketplace + digital products)
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  seller_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  product_type TEXT NOT NULL, -- 'marketplace', 'book', 'course', 'service', 'subscription'
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'published', 'rejected'
  
  -- Common fields
  name TEXT,
  title TEXT,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  original_price DECIMAL(10, 2),
  category TEXT,
  
  -- Marketplace specific
  seller_name TEXT,
  location TEXT,
  stock INTEGER,
  
  -- Digital product specific
  author TEXT,
  pages INTEGER,
  language TEXT,
  format TEXT,
  file_url TEXT,
  file_size TEXT,
  sample_url TEXT,
  isbn TEXT,
  duration TEXT, -- for courses
  lessons INTEGER, -- for courses
  level TEXT, -- for courses
  
  -- Images
  image TEXT, -- main image
  cover_image TEXT,
  additional_images JSONB, -- array of image URLs
  
  -- Ratings
  rating DECIMAL(3, 2) DEFAULT 0,
  reviews INTEGER DEFAULT 0,
  
  -- Metadata
  rejection_reason TEXT,
  promoted_until TIMESTAMP WITH TIME ZONE, -- for promoted products
  is_featured BOOLEAN DEFAULT FALSE,
  is_top_product BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Homepage sliders table
CREATE TABLE IF NOT EXISTS public.homepage_sliders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  subtitle TEXT,
  image TEXT NOT NULL,
  cta_text TEXT,
  cta_link TEXT,
  order_index INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Promoted products (separate from products table for flexibility)
CREATE TABLE IF NOT EXISTS public.promoted_products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  promotion_start TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  promotion_end TIMESTAMP WITH TIME ZONE NOT NULL,
  priority INTEGER DEFAULT 0, -- higher priority shows first
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders table
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'processing', 'shipped', 'delivered', 'cancelled'
  total DECIMAL(10, 2) NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  shipping_cost DECIMAL(10, 2) DEFAULT 0,
  commission_amount DECIMAL(10, 2) DEFAULT 0,
  payment_method TEXT,
  payment_status TEXT DEFAULT 'pending',
  shipping_address JSONB,
  tracking_number TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Order items table
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id),
  quantity INTEGER NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  commission_rate DECIMAL(5, 2) NOT NULL, -- percentage
  seller_id UUID REFERENCES public.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Cart table
CREATE TABLE IF NOT EXISTS public.cart_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- Product images table (for additional images)
CREATE TABLE IF NOT EXISTS public.product_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT FALSE,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Seller information table
CREATE TABLE IF NOT EXISTS public.seller_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  business_name TEXT,
  business_type TEXT,
  description TEXT,
  verification_status TEXT DEFAULT 'pending', -- 'pending', 'verified', 'rejected'
  verification_documents JSONB,
  bank_details JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reviews table
CREATE TABLE IF NOT EXISTS public.product_reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products(status);
CREATE INDEX IF NOT EXISTS idx_products_seller ON public.products(seller_id);
CREATE INDEX IF NOT EXISTS idx_products_type ON public.products(product_type);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON public.orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_cart_user ON public.cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_promoted_products_active ON public.promoted_products(is_active, promotion_end);

-- Row Level Security (RLS) Policies
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_sliders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promoted_products ENABLE ROW LEVEL SECURITY;

-- Users table policies (simple, non-circular to avoid infinite recursion)
-- CRITICAL: Users must be able to INSERT during signup!
CREATE POLICY "Users can insert own data" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Users can read their own data
CREATE POLICY "Users can read own data" ON public.users
  FOR SELECT USING (auth.uid() = id);

-- Users can update their own data
CREATE POLICY "Users can update own data" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- Users can delete their own data
CREATE POLICY "Users can delete own data" ON public.users
  FOR DELETE USING (auth.uid() = id);

-- Anyone can read published products
CREATE POLICY "Anyone can read published products" ON public.products
  FOR SELECT USING (status = 'published' OR seller_id IN (
    SELECT id FROM public.users WHERE auth_id = auth.uid()
  ));

-- Sellers can create products
CREATE POLICY "Sellers can create products" ON public.products
  FOR INSERT WITH CHECK (seller_id IN (
    SELECT id FROM public.users WHERE auth_id = auth.uid()
  ));

-- Sellers can update their own products
CREATE POLICY "Sellers can update own products" ON public.products
  FOR UPDATE USING (seller_id IN (
    SELECT id FROM public.users WHERE auth_id = auth.uid()
  ));

-- Admins can do anything with products
CREATE POLICY "Admins can manage all products" ON public.products
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.users WHERE auth_id = auth.uid() AND is_admin = true
  ));

-- Anyone can read active sliders
CREATE POLICY "Anyone can read sliders" ON public.homepage_sliders
  FOR SELECT USING (is_active = true);

-- Admins can manage sliders
CREATE POLICY "Admins can manage sliders" ON public.homepage_sliders
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.users WHERE auth_id = auth.uid() AND is_admin = true
  ));

-- Anyone can read promoted products
CREATE POLICY "Anyone can read promoted products" ON public.promoted_products
  FOR SELECT USING (is_active = true AND promotion_end > NOW());

-- Admins can manage promoted products
CREATE POLICY "Admins can manage promoted products" ON public.promoted_products
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.users WHERE auth_id = auth.uid() AND is_admin = true
  ));

-- Users can read their own cart
CREATE POLICY "Users can read own cart" ON public.cart_items
  FOR SELECT USING (user_id IN (
    SELECT id FROM public.users WHERE auth_id = auth.uid()
  ));

-- Users can manage their own cart
CREATE POLICY "Users can manage own cart" ON public.cart_items
  FOR ALL USING (user_id IN (
    SELECT id FROM public.users WHERE auth_id = auth.uid()
  ));

-- Users can read their own orders
CREATE POLICY "Users can read own orders" ON public.orders
  FOR SELECT USING (customer_id IN (
    SELECT id FROM public.users WHERE auth_id = auth.uid()
  ));

-- Functions for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for automatic timestamp updates
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cart_items_updated_at BEFORE UPDATE ON public.cart_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to automatically create user record when someone signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert a new row into public.users
  INSERT INTO public.users (
    id,
    auth_id,
    email,
    first_name,
    last_name,
    is_product_seller,
    is_book_seller,
    is_admin,
    profile_image
  ) VALUES (
    NEW.id,
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'first_name', 
             SPLIT_PART(COALESCE(NEW.raw_user_meta_data->>'full_name', 
                                 NEW.raw_user_meta_data->>'name', 
                                 NEW.email), ' ', 1)),
    COALESCE(NEW.raw_user_meta_data->>'last_name',
             SUBSTRING(COALESCE(NEW.raw_user_meta_data->>'full_name', 
                               NEW.raw_user_meta_data->>'name', '') 
                      FROM POSITION(' ' IN COALESCE(NEW.raw_user_meta_data->>'full_name', 
                                                    NEW.raw_user_meta_data->>'name', '') || ' ') + 1)),
    false,
    false,
    false,
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', 
             NEW.raw_user_meta_data->>'picture')
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically create user record on auth signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Insert default homepage sliders
INSERT INTO public.homepage_sliders (title, subtitle, image, cta_text, cta_link, order_index) VALUES
  ('Discover Authentic African Craftsmanship', 'Connect with artisans and find unique handmade products from across Africa', 'https://images.unsplash.com/photo-1758188408858-0f5389c35f50?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1920', 'Shop Textiles', '/products?category=fashion', 1),
  ('Premium African Cash Crops', 'Source directly from farms - cocoa, coffee, cashews, and other quality agricultural products', 'https://images.unsplash.com/photo-1579892876774-9ca92271193f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1920', 'Shop Cash Crops', '/products?category=cash-crops', 2),
  ('Support Local African Artisans', 'Every purchase empowers communities and preserves traditional crafts', 'https://images.unsplash.com/photo-1630509866796-192affe5e971?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1920', 'Explore Art', '/products?category=art', 3),
  ('Authentic African Fashion', 'From traditional wear to contemporary designs inspired by African heritage', 'https://images.unsplash.com/photo-1655682604613-5c59a1ddd45e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1920', 'Shop Fashion', '/products?category=fashion', 4)
ON CONFLICT DO NOTHING;
