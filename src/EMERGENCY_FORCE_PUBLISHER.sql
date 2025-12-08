-- EMERGENCY: Force yourself to be a Digital Products Publisher
-- Use this ONLY if the normal flow isn't working
-- This bypasses the UI and directly sets your status in the database

-- ⚠️ IMPORTANT: Replace 'your@email.com' with your actual email address!

-- Step 1: Force update your user to be a digital products publisher
UPDATE public.users 
SET 
    is_book_seller = true,
    auth_id = id,  -- Ensure auth_id is set for RLS
    updated_at = NOW()
WHERE email = 'your@email.com';

-- Step 2: Verify the update worked
SELECT 
    id,
    email,
    first_name,
    is_product_seller as marketplace_seller,
    is_book_seller as digital_publisher,
    auth_id,
    updated_at
FROM public.users 
WHERE email = 'your@email.com';

-- Step 3: Check your roles
DO $$
DECLARE
    v_is_book_seller BOOLEAN;
    v_is_product_seller BOOLEAN;
    v_email TEXT := 'your@email.com';  -- ⚠️ Change this!
BEGIN
    SELECT is_book_seller, is_product_seller 
    INTO v_is_book_seller, v_is_product_seller
    FROM public.users 
    WHERE email = v_email;
    
    RAISE NOTICE '========================================';
    RAISE NOTICE 'User Status Check for: %', v_email;
    RAISE NOTICE '========================================';
    
    IF v_is_book_seller THEN
        RAISE NOTICE '✅ Digital Products Publisher: ENABLED';
        RAISE NOTICE '   You can sell: Books, Courses, Services, Subscriptions';
        RAISE NOTICE '   Commission: 3.5%% + ₦200 per sale';
    ELSE
        RAISE NOTICE '❌ Digital Products Publisher: DISABLED';
    END IF;
    
    IF v_is_product_seller THEN
        RAISE NOTICE '✅ Marketplace Seller: ENABLED';
        RAISE NOTICE '   You can sell: Physical products';
        RAISE NOTICE '   Commission: 10%% per sale';
    ELSE
        RAISE NOTICE '❌ Marketplace Seller: DISABLED';
    END IF;
    
    RAISE NOTICE '========================================';
    
    IF v_is_book_seller AND v_is_product_seller THEN
        RAISE NOTICE '🎉 You have MULTIPLE ROLES!';
        RAISE NOTICE '   Dashboard will show tabs for both';
    ELSIF v_is_book_seller THEN
        RAISE NOTICE '📚 You have ONE ROLE: Digital Products';
        RAISE NOTICE '   Dashboard will show Digital Products Dashboard';
    ELSIF v_is_product_seller THEN
        RAISE NOTICE '📦 You have ONE ROLE: Marketplace';
        RAISE NOTICE '   Dashboard will show Marketplace Dashboard';
    ELSE
        RAISE NOTICE '🛍️ You are a BUYER only';
        RAISE NOTICE '   Dashboard will show Account page';
    END IF;
    
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Next steps:';
    RAISE NOTICE '1. Log out completely from the app';
    RAISE NOTICE '2. Clear browser cache (Ctrl+Shift+R)';
    RAISE NOTICE '3. Close all browser tabs';
    RAISE NOTICE '4. Open new tab and log in again';
    RAISE NOTICE '5. Go to Dashboard - should work now!';
    RAISE NOTICE '========================================';
END $$;

-- Expected Output:
-- ================
-- Row should show:
--   - email: your@email.com
--   - marketplace_seller: true or false
--   - digital_publisher: true  ← This should be TRUE
--   - auth_id: [some UUID that matches id]
--   - updated_at: [current timestamp]
--
-- Then you should see notices like:
-- ✅ Digital Products Publisher: ENABLED
-- 📚 You have ONE ROLE: Digital Products
-- Dashboard will show Digital Products Dashboard
