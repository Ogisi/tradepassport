-- ================================================================
-- Fix Cart System to Support Digital Products
-- ================================================================
-- This script fixes the cart system to handle both marketplace products
-- and digital products from separate tables
-- Run this in your Supabase SQL Editor
-- ================================================================

-- Step 1: Add product_type and digital_product_id columns to cart_items
ALTER TABLE public.cart_items 
ADD COLUMN IF NOT EXISTS product_type TEXT DEFAULT 'marketplace' CHECK (product_type IN ('marketplace', 'digital'));

ALTER TABLE public.cart_items 
ADD COLUMN IF NOT EXISTS digital_product_id UUID REFERENCES public.digital_products(id) ON DELETE CASCADE;

-- Step 2: Make the products foreign key optional (nullable) for digital products
ALTER TABLE public.cart_items 
ALTER COLUMN product_id DROP NOT NULL;

-- Step 3: Drop the old foreign key constraint and recreate it as optional
ALTER TABLE public.cart_items 
DROP CONSTRAINT IF EXISTS cart_items_product_id_fkey;

ALTER TABLE public.cart_items 
ADD CONSTRAINT cart_items_product_id_fkey 
FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;

-- Step 4: Add a check constraint to ensure either product_id or digital_product_id is set
ALTER TABLE public.cart_items 
ADD CONSTRAINT cart_items_product_check 
CHECK (
  (product_type = 'marketplace' AND product_id IS NOT NULL AND digital_product_id IS NULL) OR
  (product_type = 'digital' AND digital_product_id IS NOT NULL AND product_id IS NULL)
);

-- Step 5: Update unique constraint to handle both product types
ALTER TABLE public.cart_items 
DROP CONSTRAINT IF EXISTS cart_items_user_id_product_id_key;

-- Add separate unique constraints for each product type
CREATE UNIQUE INDEX IF NOT EXISTS cart_items_marketplace_unique 
ON public.cart_items(user_id, product_id) 
WHERE product_type = 'marketplace';

CREATE UNIQUE INDEX IF NOT EXISTS cart_items_digital_unique 
ON public.cart_items(user_id, digital_product_id) 
WHERE product_type = 'digital';

-- Step 6: Add a shareable_slug column to digital_products for unique links
ALTER TABLE public.digital_products 
ADD COLUMN IF NOT EXISTS shareable_slug TEXT UNIQUE;

-- Step 7: Create function to generate unique slug from title
CREATE OR REPLACE FUNCTION generate_digital_product_slug(product_title TEXT, product_id UUID)
RETURNS TEXT AS $$
DECLARE
  base_slug TEXT;
  final_slug TEXT;
  counter INTEGER := 0;
BEGIN
  -- Create base slug from title (lowercase, replace spaces with hyphens, remove special chars)
  base_slug := regexp_replace(lower(product_title), '[^a-z0-9]+', '-', 'g');
  base_slug := trim(both '-' from base_slug);
  
  -- Start with base slug
  final_slug := base_slug;
  
  -- If slug exists, append ID suffix
  WHILE EXISTS (SELECT 1 FROM public.digital_products WHERE shareable_slug = final_slug AND id != product_id) LOOP
    counter := counter + 1;
    final_slug := base_slug || '-' || substr(product_id::TEXT, 1, 8);
    EXIT; -- Only try once with ID
  END LOOP;
  
  RETURN final_slug;
END;
$$ LANGUAGE plpgsql;

-- Step 8: Create trigger to auto-generate slug on insert/update
CREATE OR REPLACE FUNCTION set_digital_product_slug()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.shareable_slug IS NULL OR NEW.shareable_slug = '' THEN
    NEW.shareable_slug := generate_digital_product_slug(NEW.title, NEW.id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_set_digital_product_slug ON public.digital_products;
CREATE TRIGGER trigger_set_digital_product_slug
  BEFORE INSERT OR UPDATE OF title ON public.digital_products
  FOR EACH ROW
  EXECUTE FUNCTION set_digital_product_slug();

-- Step 9: Generate slugs for existing digital products
UPDATE public.digital_products 
SET shareable_slug = generate_digital_product_slug(title, id)
WHERE shareable_slug IS NULL;

-- Step 10: Add index for slug lookups
CREATE INDEX IF NOT EXISTS idx_digital_products_slug 
ON public.digital_products(shareable_slug);

-- Step 11: Update RLS policies for cart_items to handle digital products
DROP POLICY IF EXISTS "Users can insert their own cart items" ON public.cart_items;
CREATE POLICY "Users can insert their own cart items" ON public.cart_items
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = cart_items.user_id 
      AND auth_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can view their own cart" ON public.cart_items;
CREATE POLICY "Users can view their own cart" ON public.cart_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = cart_items.user_id 
      AND auth_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can update their own cart items" ON public.cart_items;
CREATE POLICY "Users can update their own cart items" ON public.cart_items
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = cart_items.user_id 
      AND auth_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can delete their own cart items" ON public.cart_items;
CREATE POLICY "Users can delete their own cart items" ON public.cart_items
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = cart_items.user_id 
      AND auth_id = auth.uid()
    )
  );

-- Step 12: Create view for easy cart querying with product details from both tables
CREATE OR REPLACE VIEW public.cart_with_products AS
SELECT 
  ci.id,
  ci.user_id,
  ci.product_id,
  ci.digital_product_id,
  ci.product_type,
  ci.quantity,
  ci.created_at,
  ci.updated_at,
  CASE 
    WHEN ci.product_type = 'marketplace' THEN 
      jsonb_build_object(
        'id', p.id,
        'name', p.name,
        'price', p.price,
        'image', p.image,
        'seller', p.seller_name,
        'category', p.category,
        'type', 'marketplace'
      )
    WHEN ci.product_type = 'digital' THEN
      jsonb_build_object(
        'id', dp.id,
        'name', dp.title,
        'price', dp.price,
        'image', dp.cover_image,
        'seller', dp.author,
        'category', dp.category,
        'type', dp.product_type,
        'shareable_slug', dp.shareable_slug
      )
    ELSE NULL
  END as product
FROM public.cart_items ci
LEFT JOIN public.products p ON ci.product_id = p.id
LEFT JOIN public.digital_products dp ON ci.digital_product_id = dp.id;

-- Step 13: Grant permissions on the view
GRANT SELECT ON public.cart_with_products TO authenticated;

-- ================================================================
-- VERIFICATION
-- ================================================================
-- Run these queries to verify the changes

-- Check cart_items structure
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'cart_items' 
ORDER BY ordinal_position;

-- Check digital_products has shareable_slug
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'digital_products' 
AND column_name = 'shareable_slug';

-- View sample slugs
SELECT id, title, shareable_slug 
FROM public.digital_products 
LIMIT 5;

-- ================================================================
-- SUCCESS MESSAGE
-- ================================================================
DO $$ 
BEGIN 
  RAISE NOTICE 'Cart system updated successfully!';
  RAISE NOTICE 'Digital products now have shareable slugs.';
  RAISE NOTICE 'Cart can now handle both marketplace and digital products.';
END $$;
