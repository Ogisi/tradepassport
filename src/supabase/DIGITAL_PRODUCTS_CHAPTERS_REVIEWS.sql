-- =====================================================
-- DIGITAL PRODUCTS: CHAPTERS & REVIEWS TABLES
-- =====================================================
-- This migration adds support for:
-- 1. Course chapters with video uploads
-- 2. Digital product reviews and ratings
-- =====================================================

-- Create course_chapters table
CREATE TABLE IF NOT EXISTS public.course_chapters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    digital_product_id UUID NOT NULL REFERENCES public.digital_products(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    duration TEXT,
    order_number INTEGER NOT NULL DEFAULT 1,
    video_url TEXT,
    is_free_preview BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT unique_order_per_product UNIQUE (digital_product_id, order_number)
);

-- Create digital_product_reviews table
CREATE TABLE IF NOT EXISTS public.digital_product_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    digital_product_id UUID NOT NULL REFERENCES public.digital_products(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    user_name TEXT NOT NULL,
    user_email TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL,
    helpful_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Prevent duplicate reviews from same user on same product
    CONSTRAINT unique_user_product_review UNIQUE (digital_product_id, user_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_course_chapters_product_id ON public.course_chapters(digital_product_id);
CREATE INDEX IF NOT EXISTS idx_course_chapters_order ON public.course_chapters(digital_product_id, order_number);
CREATE INDEX IF NOT EXISTS idx_digital_product_reviews_product_id ON public.digital_product_reviews(digital_product_id);
CREATE INDEX IF NOT EXISTS idx_digital_product_reviews_user_id ON public.digital_product_reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_digital_product_reviews_rating ON public.digital_product_reviews(rating);

-- Enable Row Level Security
ALTER TABLE public.course_chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.digital_product_reviews ENABLE ROW LEVEL SECURITY;

-- RLS Policies for course_chapters

-- Anyone can view chapters
CREATE POLICY "course_chapters_select_all" ON public.course_chapters 
    FOR SELECT TO authenticated, anon 
    USING (true);

-- Only the course owner can insert chapters
CREATE POLICY "course_chapters_insert_own" ON public.course_chapters 
    FOR INSERT TO authenticated 
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.digital_products 
            WHERE id = course_chapters.digital_product_id 
            AND (publisher_id = auth.uid() OR seller_id = auth.uid())
        )
    );

-- Only the course owner can update their chapters
CREATE POLICY "course_chapters_update_own" ON public.course_chapters 
    FOR UPDATE TO authenticated 
    USING (
        EXISTS (
            SELECT 1 FROM public.digital_products 
            WHERE id = course_chapters.digital_product_id 
            AND (publisher_id = auth.uid() OR seller_id = auth.uid())
        )
    );

-- Only the course owner can delete their chapters
CREATE POLICY "course_chapters_delete_own" ON public.course_chapters 
    FOR DELETE TO authenticated 
    USING (
        EXISTS (
            SELECT 1 FROM public.digital_products 
            WHERE id = course_chapters.digital_product_id 
            AND (publisher_id = auth.uid() OR seller_id = auth.uid())
        )
    );

-- RLS Policies for digital_product_reviews

-- Anyone can view reviews
CREATE POLICY "digital_product_reviews_select_all" ON public.digital_product_reviews 
    FOR SELECT TO authenticated, anon 
    USING (true);

-- Authenticated users can insert their own reviews
CREATE POLICY "digital_product_reviews_insert_own" ON public.digital_product_reviews 
    FOR INSERT TO authenticated 
    WITH CHECK (user_id = auth.uid());

-- Users can update their own reviews
CREATE POLICY "digital_product_reviews_update_own" ON public.digital_product_reviews 
    FOR UPDATE TO authenticated 
    USING (user_id = auth.uid());

-- Users can delete their own reviews
CREATE POLICY "digital_product_reviews_delete_own" ON public.digital_product_reviews 
    FOR DELETE TO authenticated 
    USING (user_id = auth.uid());

-- Create updated_at trigger function if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_proc WHERE proname = 'handle_updated_at'
    ) THEN
        CREATE OR REPLACE FUNCTION public.handle_updated_at()
        RETURNS TRIGGER AS $func$
        BEGIN
            NEW.updated_at = NOW();
            RETURN NEW;
        END;
        $func$ LANGUAGE plpgsql;
    END IF;
END $$;

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS set_updated_at_course_chapters ON public.course_chapters;
CREATE TRIGGER set_updated_at_course_chapters 
    BEFORE UPDATE ON public.course_chapters 
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_digital_product_reviews ON public.digital_product_reviews;
CREATE TRIGGER set_updated_at_digital_product_reviews 
    BEFORE UPDATE ON public.digital_product_reviews 
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Grant permissions
GRANT SELECT ON public.course_chapters TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.course_chapters TO authenticated;

GRANT SELECT ON public.digital_product_reviews TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.digital_product_reviews TO authenticated;

-- Success message
DO $$
BEGIN
    RAISE NOTICE '✅ Course chapters and reviews tables created successfully!';
    RAISE NOTICE '✅ Tables created: course_chapters, digital_product_reviews';
    RAISE NOTICE '✅ Indexes created for better performance';
    RAISE NOTICE '✅ RLS policies enabled';
END $$;
