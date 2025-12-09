-- =====================================================
-- FIX REVIEWS TABLE AND POLICIES
-- =====================================================
-- This script ensures the reviews table exists with correct structure
-- and has proper RLS policies for authenticated users

-- First, check if reviews table exists and show its structure
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'reviews'
ORDER BY ordinal_position;

-- Create reviews table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.reviews (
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

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON public.reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_digital_product_id ON public.reviews(digital_product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON public.reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON public.reviews(created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "reviews_select_all" ON public.reviews;
DROP POLICY IF EXISTS "reviews_insert_own" ON public.reviews;
DROP POLICY IF EXISTS "reviews_update_own" ON public.reviews;
DROP POLICY IF EXISTS "reviews_delete_own" ON public.reviews;

-- Create RLS Policies

-- Anyone (authenticated or anonymous) can view all reviews
CREATE POLICY "reviews_select_all" ON public.reviews 
    FOR SELECT 
    TO authenticated, anon 
    USING (true);

-- Authenticated users can insert their own reviews
CREATE POLICY "reviews_insert_own" ON public.reviews 
    FOR INSERT 
    TO authenticated 
    WITH CHECK (
        auth.uid() = user_id
    );

-- Users can update their own reviews
CREATE POLICY "reviews_update_own" ON public.reviews 
    FOR UPDATE 
    TO authenticated 
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Users can delete their own reviews
CREATE POLICY "reviews_delete_own" ON public.reviews 
    FOR DELETE 
    TO authenticated 
    USING (auth.uid() = user_id);

-- Grant permissions
GRANT SELECT ON public.reviews TO authenticated, anon;
GRANT INSERT, UPDATE, DELETE ON public.reviews TO authenticated;

-- Show final policies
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
WHERE schemaname = 'public' 
AND tablename = 'reviews';

-- Count existing reviews
SELECT COUNT(*) as total_reviews FROM public.reviews;

-- Show sample reviews if any exist
SELECT 
    r.id,
    r.user_id,
    r.product_id,
    r.rating,
    r.comment,
    r.created_at,
    u.email as user_email,
    u.first_name,
    u.last_name
FROM public.reviews r
LEFT JOIN public.users u ON r.user_id = u.id
ORDER BY r.created_at DESC
LIMIT 5;
