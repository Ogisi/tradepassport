-- ===================================
-- FIX: ADMIN APPROVAL RLS POLICIES
-- ===================================
-- This script adds RLS policies to allow admin users to approve/reject products
-- Run this in your Supabase SQL Editor

-- Step 1: Add admin update policy for PRODUCTS table
CREATE POLICY "products_update_admin" ON public.products
    FOR UPDATE TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE users.id = auth.uid() 
            AND users.is_admin = true
        )
    );

-- Step 2: Add admin update policy for DIGITAL_PRODUCTS table
CREATE POLICY "digital_products_update_admin" ON public.digital_products
    FOR UPDATE TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE users.id = auth.uid() 
            AND users.is_admin = true
        )
    );

-- Step 3: Verify policies were created
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE tablename IN ('products', 'digital_products')
AND policyname LIKE '%admin%'
ORDER BY tablename, policyname;

-- Success message
DO $$
BEGIN
    RAISE NOTICE '✅ Admin approval RLS policies created successfully!';
    RAISE NOTICE 'Admins can now approve/reject products and digital products';
END $$;
