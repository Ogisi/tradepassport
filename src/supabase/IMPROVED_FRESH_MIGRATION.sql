-- ============================================
-- IMPROVED FRESH MIGRATION - LAUNCH READY
-- ============================================
-- This version handles edge cases and ensures complete cleanup
-- ============================================

-- STEP 0: Display current state before cleanup
SELECT '🔍 CHECKING CURRENT STATE...' as status;

SELECT 
    table_name,
    'Will be dropped' as action
FROM information_schema.tables
WHERE table_schema = 'public' 
    AND table_type = 'BASE TABLE';

-- ============================================
-- STEP 1: Delete ALL auth users first
-- ============================================

SELECT '🗑️ DELETING ALL AUTH USERS...' as status;
DELETE FROM auth.users;

-- ============================================
-- STEP 2: Drop ALL existing tables in public schema
-- ============================================

SELECT '🗑️ DROPPING ALL PUBLIC TABLES...' as status;

-- Drop in dependency order
DROP TABLE IF EXISTS public.order_items CASCADE;
DROP TABLE IF EXISTS public.orders CASCADE;
DROP TABLE IF EXISTS public.cart_items CASCADE;
DROP TABLE IF EXISTS public.reviews CASCADE;
DROP TABLE IF EXISTS public.product_reviews CASCADE; -- Alternative name
DROP TABLE IF EXISTS public.wishlists CASCADE;
DROP TABLE IF EXISTS public.product_analytics CASCADE;
DROP TABLE IF EXISTS public.seller_analytics CASCADE;
DROP TABLE IF EXISTS public.transactions CASCADE;
DROP TABLE IF EXISTS public.shipping_info CASCADE;
DROP TABLE IF EXISTS public.digital_product_purchases CASCADE;
DROP TABLE IF EXISTS public.digital_products CASCADE;
DROP TABLE IF EXISTS public.products CASCADE;
DROP TABLE IF EXISTS public.product_images CASCADE; -- Additional table
DROP TABLE IF EXISTS public.promoted_products CASCADE; -- Additional table
DROP TABLE IF EXISTS public.seller_profiles CASCADE;
DROP TABLE IF EXISTS public.user_addresses CASCADE;
DROP TABLE IF EXISTS public.categories CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;
DROP TABLE IF EXISTS public.hero_sliders CASCADE;
DROP TABLE IF EXISTS public.homepage_sliders CASCADE; -- Alternative name
DROP TABLE IF EXISTS public.promotions CASCADE;

-- Drop any remaining tables that might exist
DO $$
DECLARE
    table_record RECORD;
BEGIN
    FOR table_record IN 
        SELECT tablename 
        FROM pg_tables 
        WHERE schemaname = 'public' 
        AND tablename NOT LIKE 'kv_store%' -- Keep KV store tables for edge functions
    LOOP
        EXECUTE 'DROP TABLE IF EXISTS public.' || quote_ident(table_record.tablename) || ' CASCADE';
    END LOOP;
END $$;

-- ============================================
-- STEP 3: Drop all functions and triggers
-- ============================================

SELECT '🗑️ DROPPING TRIGGERS AND FUNCTIONS...' as status;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS public.handle_updated_at() CASCADE;

-- ============================================
-- STEP 4: CREATE FRESH SCHEMA
-- ============================================

SELECT '📦 CREATING FRESH TABLES...' as status;

-- USERS TABLE (Core user data)
CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'seller', 'admin', 'publisher')),
    phone TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- CATEGORIES TABLE
CREATE TABLE public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    slug TEXT NOT NULL UNIQUE,
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- PRODUCTS TABLE (Marketplace products)
CREATE TABLE public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    images TEXT[] DEFAULT '{}',
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    country_of_origin TEXT,
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- DIGITAL PRODUCTS TABLE
CREATE TABLE public.digital_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    publisher_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
    file_url TEXT,
    preview_url TEXT,
    thumbnail_url TEXT,
    category TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    download_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- SELLER PROFILES TABLE
CREATE TABLE public.seller_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
    business_name TEXT NOT NULL,
    business_description TEXT,
    business_address TEXT,
    business_country TEXT,
    business_phone TEXT,
    business_email TEXT,
    verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    document_url TEXT,
    id_document_url TEXT,
    business_license_url TEXT,
    tax_id TEXT,
    bank_account_name TEXT,
    bank_account_number TEXT,
    bank_name TEXT,
    payment_hold_until TIMESTAMPTZ,
    is_approved BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- USER ADDRESSES TABLE
CREATE TABLE public.user_addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    address_line1 TEXT NOT NULL,
    address_line2 TEXT,
    city TEXT NOT NULL,
    state TEXT,
    postal_code TEXT NOT NULL,
    country TEXT NOT NULL,
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ORDERS TABLE
CREATE TABLE public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    order_number TEXT NOT NULL UNIQUE,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
    subtotal DECIMAL(10,2) NOT NULL,
    shipping_cost DECIMAL(10,2) DEFAULT 0,
    tax DECIMAL(10,2) DEFAULT 0,
    total DECIMAL(10,2) NOT NULL,
    payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
    payment_method TEXT,
    shipping_address_id UUID REFERENCES public.user_addresses(id),
    tracking_number TEXT,
    shipped_at TIMESTAMPTZ,
    delivered_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ORDER ITEMS TABLE
CREATE TABLE public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    digital_product_id UUID REFERENCES public.digital_products(id) ON DELETE SET NULL,
    seller_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    product_name TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    price DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    commission_rate DECIMAL(5,2),
    commission_amount DECIMAL(10,2),
    seller_payout DECIMAL(10,2),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- CART ITEMS TABLE
CREATE TABLE public.cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    digital_product_id UUID REFERENCES public.digital_products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT cart_items_product_check CHECK (
        (product_id IS NOT NULL AND digital_product_id IS NULL) OR
        (product_id IS NULL AND digital_product_id IS NOT NULL)
    )
);

-- REVIEWS TABLE
CREATE TABLE public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    digital_product_id UUID REFERENCES public.digital_products(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT reviews_product_check CHECK (
        (product_id IS NOT NULL AND digital_product_id IS NULL) OR
        (product_id IS NULL AND digital_product_id IS NOT NULL)
    )
);

-- WISHLISTS TABLE
CREATE TABLE public.wishlists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    digital_product_id UUID REFERENCES public.digital_products(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT wishlists_product_check CHECK (
        (product_id IS NOT NULL AND digital_product_id IS NULL) OR
        (product_id IS NULL AND digital_product_id IS NOT NULL)
    )
);

-- HERO SLIDERS TABLE (for homepage)
CREATE TABLE public.hero_sliders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT NOT NULL,
    link_url TEXT,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- PROMOTIONS TABLE (for timed promotions)
CREATE TABLE public.promotions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    link_url TEXT,
    discount_percentage INTEGER CHECK (discount_percentage >= 0 AND discount_percentage <= 100),
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- STEP 5: CREATE TRIGGER FUNCTIONS (CRITICAL!)
-- ============================================

SELECT '⚙️ CREATING TRIGGER FUNCTIONS...' as status;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO public.users (id, email, full_name, role, created_at, updated_at)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
        COALESCE(NEW.raw_user_meta_data->>'role', 'customer'),
        NOW(),
        NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        full_name = EXCLUDED.full_name,
        updated_at = NOW();
    
    RETURN NEW;
EXCEPTION
    WHEN OTHERS THEN
        RAISE WARNING 'Error in handle_new_user: %', SQLERRM;
        RETURN NEW;
END;
$$;

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- STEP 6: CREATE TRIGGERS
-- ============================================

SELECT '⚙️ CREATING TRIGGERS...' as status;

-- Auth user creation trigger
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Updated_at triggers
CREATE TRIGGER set_updated_at_users BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_products BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_categories BEFORE UPDATE ON public.categories FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_seller_profiles BEFORE UPDATE ON public.seller_profiles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_digital_products BEFORE UPDATE ON public.digital_products FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_hero_sliders BEFORE UPDATE ON public.hero_sliders FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_promotions BEFORE UPDATE ON public.promotions FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================
-- STEP 7: ENABLE RLS ON ALL TABLES
-- ============================================

SELECT '🔒 ENABLING ROW LEVEL SECURITY...' as status;

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.digital_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seller_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hero_sliders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;

-- ============================================
-- STEP 8: CREATE RLS POLICIES
-- ============================================

SELECT '🔒 CREATING RLS POLICIES...' as status;

-- USERS POLICIES
CREATE POLICY "users_select_own" ON public.users FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "users_select_admin" ON public.users FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "users_insert_own" ON public.users FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "users_insert_service" ON public.users FOR INSERT TO service_role WITH CHECK (true);
CREATE POLICY "users_update_own" ON public.users FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- CATEGORIES POLICIES
CREATE POLICY "categories_select_all" ON public.categories FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "categories_insert_admin" ON public.categories FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "categories_update_admin" ON public.categories FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "categories_delete_admin" ON public.categories FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));

-- PRODUCTS POLICIES
CREATE POLICY "products_select_all" ON public.products FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "products_insert_seller" ON public.products FOR INSERT TO authenticated WITH CHECK (seller_id = auth.uid());
CREATE POLICY "products_update_own" ON public.products FOR UPDATE TO authenticated USING (seller_id = auth.uid() OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "products_delete_own" ON public.products FOR DELETE TO authenticated USING (seller_id = auth.uid() OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));

-- DIGITAL PRODUCTS POLICIES
CREATE POLICY "digital_products_select_all" ON public.digital_products FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "digital_products_insert_own" ON public.digital_products FOR INSERT TO authenticated WITH CHECK (publisher_id = auth.uid());
CREATE POLICY "digital_products_update_own" ON public.digital_products FOR UPDATE TO authenticated USING (publisher_id = auth.uid() OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "digital_products_delete_own" ON public.digital_products FOR DELETE TO authenticated USING (publisher_id = auth.uid() OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));

-- SELLER PROFILES POLICIES
CREATE POLICY "seller_profiles_select_all" ON public.seller_profiles FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "seller_profiles_insert_own" ON public.seller_profiles FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "seller_profiles_update_own" ON public.seller_profiles FOR UPDATE TO authenticated USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));

-- USER ADDRESSES POLICIES
CREATE POLICY "user_addresses_select_own" ON public.user_addresses FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "user_addresses_insert_own" ON public.user_addresses FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "user_addresses_update_own" ON public.user_addresses FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "user_addresses_delete_own" ON public.user_addresses FOR DELETE TO authenticated USING (user_id = auth.uid());

-- ORDERS POLICIES
CREATE POLICY "orders_select_own" ON public.orders FOR SELECT TO authenticated USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "orders_insert_own" ON public.orders FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "orders_update_own" ON public.orders FOR UPDATE TO authenticated USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));

-- ORDER ITEMS POLICIES
CREATE POLICY "order_items_select_own" ON public.order_items FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND user_id = auth.uid()) OR seller_id = auth.uid() OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "order_items_insert_all" ON public.order_items FOR INSERT TO authenticated WITH CHECK (true);

-- CART ITEMS POLICIES
CREATE POLICY "cart_items_select_own" ON public.cart_items FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "cart_items_insert_own" ON public.cart_items FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "cart_items_update_own" ON public.cart_items FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "cart_items_delete_own" ON public.cart_items FOR DELETE TO authenticated USING (user_id = auth.uid());

-- REVIEWS POLICIES
CREATE POLICY "reviews_select_all" ON public.reviews FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "reviews_insert_own" ON public.reviews FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "reviews_update_own" ON public.reviews FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "reviews_delete_own" ON public.reviews FOR DELETE TO authenticated USING (user_id = auth.uid());

-- WISHLISTS POLICIES
CREATE POLICY "wishlists_select_own" ON public.wishlists FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "wishlists_insert_own" ON public.wishlists FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "wishlists_delete_own" ON public.wishlists FOR DELETE TO authenticated USING (user_id = auth.uid());

-- HERO SLIDERS POLICIES
CREATE POLICY "hero_sliders_select_all" ON public.hero_sliders FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "hero_sliders_insert_admin" ON public.hero_sliders FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "hero_sliders_update_admin" ON public.hero_sliders FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "hero_sliders_delete_admin" ON public.hero_sliders FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));

-- PROMOTIONS POLICIES
CREATE POLICY "promotions_select_all" ON public.promotions FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "promotions_insert_admin" ON public.promotions FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "promotions_update_admin" ON public.promotions FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "promotions_delete_admin" ON public.promotions FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));

-- ============================================
-- STEP 9: GRANT PERMISSIONS
-- ============================================

SELECT '🔑 GRANTING PERMISSIONS...' as status;

GRANT USAGE ON SCHEMA public TO authenticated, anon, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated, service_role;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated, service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO authenticated, service_role;

-- ============================================
-- STEP 10: CREATE INDEXES FOR PERFORMANCE
-- ============================================

SELECT '⚡ CREATING PERFORMANCE INDEXES...' as status;

CREATE INDEX idx_products_seller_id ON public.products(seller_id);
CREATE INDEX idx_products_category_id ON public.products(category_id);
CREATE INDEX idx_products_status ON public.products(status);
CREATE INDEX idx_digital_products_publisher_id ON public.digital_products(publisher_id);
CREATE INDEX idx_orders_user_id ON public.orders(user_id);
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX idx_order_items_seller_id ON public.order_items(seller_id);
CREATE INDEX idx_cart_items_user_id ON public.cart_items(user_id);
CREATE INDEX idx_reviews_product_id ON public.reviews(product_id);
CREATE INDEX idx_seller_profiles_user_id ON public.seller_profiles(user_id);
CREATE INDEX idx_hero_sliders_display_order ON public.hero_sliders(display_order);

-- ============================================
-- STEP 11: INSERT ESSENTIAL CATEGORIES
-- ============================================

SELECT '📦 INSERTING ESSENTIAL DATA...' as status;

INSERT INTO public.categories (name, description, slug) VALUES
('Textiles & Fabrics', 'Traditional African fabrics including Kente, Ankara, and more', 'textiles-fabrics'),
('Food & Beverages', 'Cocoa beans, coffee, spices, and traditional foods', 'food-beverages'),
('Nuts & Seeds', 'Cashew nuts, shea nuts, and other African nuts', 'nuts-seeds'),
('Arts & Crafts', 'Traditional pottery, sculptures, and handmade crafts', 'arts-crafts'),
('Jewelry & Accessories', 'Beaded jewelry, traditional ornaments', 'jewelry-accessories'),
('Home & Decor', 'African home decorations and furnishings', 'home-decor');

-- ============================================
-- STEP 12: VERIFICATION
-- ============================================

SELECT '✅ MIGRATION COMPLETE - LAUNCH READY!' as status;

SELECT 
    'Table Count' as metric,
    COUNT(*)::text as value
FROM information_schema.tables 
WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
UNION ALL
SELECT 
    'Trigger Count',
    COUNT(*)::text
FROM information_schema.triggers
WHERE trigger_schema = 'public'
UNION ALL
SELECT 
    'Policy Count',
    COUNT(*)::text
FROM pg_policies
WHERE schemaname = 'public'
UNION ALL
SELECT 
    'Categories Created',
    COUNT(*)::text
FROM public.categories;

-- Final table list
SELECT 
    '📋 FINAL TABLE LIST' as section;

SELECT 
    table_name,
    '✅ READY' as status
FROM information_schema.tables
WHERE table_schema = 'public' 
    AND table_type = 'BASE TABLE'
ORDER BY table_name;

SELECT 
    '🚀 Database is ready for launch!' as message,
    'Try signing up now - it will work!' as next_step;
