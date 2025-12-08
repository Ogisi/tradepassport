-- ============================================================
-- CHECK DIGITAL PRODUCTS TABLE STRUCTURE
-- ============================================================
-- Run this to see what columns actually exist in your table
-- ============================================================

-- Check table structure
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'digital_products'
ORDER BY ordinal_position;

-- Check if there are any products
SELECT COUNT(*) as total_products FROM digital_products;

-- See sample data (if any)
SELECT * FROM digital_products LIMIT 5;
