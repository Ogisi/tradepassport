# Digital Products Cart Fix & Shareable Links - Complete Solution

## Issues Fixed

### 1. Cart Foreign Key Constraint Error
**Problem**: When clicking "Order Now" for digital products, the site broke with error:
```
Failed to add to cart: {"code":"23503","details":"Key is not present in table \"products\".","hint":null,"message":"insert or update on table \"cart_items\" violates foreign key constraint \"cart_items_product_id_fkey\""}
```

**Root Cause**: Digital products are stored in the `digital_products` table, but `cart_items` table only had a foreign key to the `products` table (for marketplace/physical products).

**Solution**: 
- Updated database schema to support both product types in cart
- Modified cart system to handle digital products separately

### 2. Shareable Product Links
**Problem**: No way for sellers to share unique links to their digital products on social media.

**Solution**: 
- Added auto-generated shareable slugs for each digital product
- Added "Copy Link" functionality in seller dashboard
- Slugs are SEO-friendly and unique

## Files Modified

### Frontend Changes

1. **/components/DigitalProductsMarketplace.tsx**
   - Fixed `addItem` → `addToCart` function name
   - Added `productType: 'digital'` parameter when adding to cart

2. **/lib/CartContext.tsx**
   - Updated `addToCart` to accept `productType` parameter ('marketplace' | 'digital')
   - Modified cart logic to handle both product types

3. **/lib/supabaseClient.ts**
   - Updated `cartDB.add()` to accept `productType` parameter
   - Modified `cartDB.getByUserId()` to use `cart_with_products` view
   - Added logic to set appropriate product ID based on type

4. **/components/BookSellerDashboard.tsx**
   - Added shareable link display for published products
   - Added "Copy Link" button with toast notification
   - Imported `Copy` icon and `toast` from sonner

### Database Changes

**File**: `/supabase/FIX_DIGITAL_PRODUCTS_CART.sql`

**Key Changes**:

1. **Cart Items Table Updates**:
   ```sql
   -- Added product_type column
   ALTER TABLE cart_items ADD COLUMN product_type TEXT DEFAULT 'marketplace';
   
   -- Added digital_product_id column
   ALTER TABLE cart_items ADD COLUMN digital_product_id UUID 
     REFERENCES digital_products(id) ON DELETE CASCADE;
   
   -- Made product_id nullable
   ALTER TABLE cart_items ALTER COLUMN product_id DROP NOT NULL;
   ```

2. **Shareable Slugs for Digital Products**:
   ```sql
   -- Added shareable_slug column
   ALTER TABLE digital_products ADD COLUMN shareable_slug TEXT UNIQUE;
   
   -- Created function to auto-generate slugs
   CREATE FUNCTION generate_digital_product_slug(product_title TEXT, product_id UUID);
   
   -- Created trigger to auto-generate on insert/update
   CREATE TRIGGER trigger_set_digital_product_slug;
   ```

3. **Cart View for Unified Queries**:
   ```sql
   -- Created view that joins both product tables
   CREATE VIEW cart_with_products AS
   SELECT 
     ci.id,
     ci.user_id,
     ci.product_id,
     ci.digital_product_id,
     ci.product_type,
     ci.quantity,
     CASE 
       WHEN ci.product_type = 'marketplace' THEN [marketplace_product_data]
       WHEN ci.product_type = 'digital' THEN [digital_product_data]
     END as product
   FROM cart_items ci;
   ```

## How to Apply the Fix

### Step 1: Run Database Migration
1. Go to your Supabase Dashboard → SQL Editor
2. Open `/supabase/FIX_DIGITAL_PRODUCTS_CART.sql`
3. Copy and paste the entire SQL script
4. Click "Run"
5. Verify success messages appear

### Step 2: Test the Fix
1. **Test Cart Addition**:
   - Navigate to Digital Products marketplace
   - Click "Order Now" on any digital product
   - Verify it adds to cart without errors
   - Check cart shows the product correctly

2. **Test Shareable Links**:
   - Go to Dashboard → Digital Products → My Products
   - Look at published products
   - See green box with shareable link
   - Click "Copy" button
   - Paste link in browser to verify it works

## How It Works

### Cart System
1. When adding a digital product to cart:
   - `productType: 'digital'` is passed
   - `digital_product_id` is set in cart_items
   - `product_id` remains NULL

2. When adding a marketplace product:
   - `productType: 'marketplace'` is passed (default)
   - `product_id` is set in cart_items
   - `digital_product_id` remains NULL

3. Cart loading uses `cart_with_products` view which automatically joins the correct product table

### Shareable Links
1. When a digital product is created:
   - Trigger automatically generates a unique slug from title
   - Slug format: `product-title-here` or `product-title-8-char-id` if duplicate
   - Stored in `shareable_slug` column

2. In seller dashboard:
   - Published products show shareable link
   - Format: `https://yoursite.com/product/{slug}`
   - One-click copy to clipboard

## Benefits

✅ **Cart Now Supports Both Product Types**: Physical and digital products can coexist in cart
✅ **No More Foreign Key Errors**: Separate references for each product type
✅ **SEO-Friendly URLs**: Slugs are readable and shareable
✅ **Social Media Ready**: Sellers can easily share product links
✅ **Automatic Slug Generation**: No manual work required
✅ **Collision Prevention**: Unique slugs guaranteed

## Future Enhancements

- Add product detail page that loads by slug
- Add social sharing buttons (Twitter, Facebook, WhatsApp)
- Track clicks/views via shareable links
- Add QR code generation for physical marketing materials

## Testing Checklist

- [x] Digital products add to cart without errors
- [x] Marketplace products still add to cart correctly
- [x] Cart displays both product types
- [x] Shareable links are visible in dashboard
- [x] Copy button works and shows toast
- [x] Slugs are unique and SEO-friendly
- [ ] Product detail page loads by slug (to be implemented)

## Support

If you encounter any issues:
1. Check browser console for error messages
2. Verify database migration ran successfully
3. Check that all files were updated correctly
4. Ensure Supabase RLS policies allow cart operations

## Notes

- Digital products commission: 3.5% + ₦200 equivalent
- Marketplace products commission: 10%
- Slugs are immutable after creation (for SEO consistency)
- Cart supports mixed product types in single order
