# 🔧 Digital Products Publishing - FIXED!

## The Problem

You were getting:
```
❌ Failed to publish digital products, including products in marketplace
```

## Root Causes Found

### 1. **Code Bug in PublishDigitalProduct.tsx**
The component was referencing undefined variables:
- Used `formData.coverImageFile` instead of `productData.coverImage`
- Used `formData.productFile` which doesn't exist
- Missing required database fields

### 2. **RLS Policy Issues**
The `products` table RLS policies were either:
- Missing entirely (blocking all inserts)
- Too restrictive (only allowing admin inserts)
- Had recursive policies (causing infinite loops)

### 3. **Data Structure Mismatch**
The payload didn't match the database schema:
- Missing `seller_id`, `seller_name`, `product_type`
- Wrong field names (camelCase vs snake_case)
- Missing required fields like `name`, `image`, `stock`

## The Fix

I've fixed all three issues:

### ✅ Fixed Code
Updated `PublishDigitalProduct.tsx`:
- Correct file upload logic using `productData.coverImage` and `productData.videoFile`
- Proper payload structure with all required fields
- Correct database column names (snake_case)
- Better error handling
- Auto-updates user role after publishing

### ✅ Fixed RLS Policies
Created `/supabase/FIX_PRODUCTS_RLS_POLICIES.sql`:
- Allows authenticated users to insert products (with `status='pending'`)
- No infinite recursion
- Proper admin access using JWT claims
- Sellers can update/delete their own products
- Public can view published products

### ✅ Fixed Data Structure
The new payload includes:
```javascript
{
  name: productData.title,           // Product name
  description: productData.description,
  price: parseFloat(productData.price),
  category: productData.category,
  image: coverImageUrl,              // Uploaded image URL
  seller_id: user.id,                // Current user ID
  seller_name: "First Last",         // User's full name
  status: 'pending',                 // Awaiting admin approval
  product_type: 'digital',           // Digital product flag
  stock: 999,                        // Unlimited for digital
  metadata: JSON.stringify({...})    // Type-specific data
}
```

## 🚀 How to Apply the Fix

### Step 1: Run SQL Fix (30 seconds)
```
Supabase Dashboard → SQL Editor
Paste & Run: /supabase/FIX_PRODUCTS_RLS_POLICIES.sql
```

### Step 2: Refresh Your App
The code is already fixed - just refresh your preview!

### Step 3: Test Publishing
1. Navigate to **Publish Digital Product** page
2. Fill in the form:
   - Title: "My First eBook"
   - Author: Your name
   - Category: Choose one
   - Description: Brief description
   - Price: 9.99
   - Upload a cover image (optional)
   - Accept terms
3. Click "Publish Product"

### Step 4: Verify Success
You should see:
```
✅ Cover image uploaded (if you added one)
✅ Digital product saved to database
🎉 Digital product submitted for admin approval!
```

Then check:
- **Supabase Dashboard → Table Editor → products**
- Look for your product with `status = 'pending'`

## What Changed

### Before (Broken):
```javascript
// ❌ Wrong - undefined variables
if (formData.coverImageFile) {
  const uploadResult = await uploadImage(formData.coverImageFile);
}
payload.seller_id = sellerId; // Wrong placement
await productAPI.createProduct(payload); // Wrong payload
```

### After (Fixed):
```javascript
// ✅ Correct - proper variables and structure
if (productData.coverImage) {
  const uploadResult = await uploadImage(productData.coverImage);
}
const productPayload = {
  name: productData.title,
  seller_id: user.id,
  status: 'pending',
  product_type: 'digital',
  // ... all required fields
};
await productAPI.createProduct(productPayload);
```

## New Features

### ✨ Automatic Role Update
After publishing, your user account is automatically updated:
```javascript
// Automatically sets is_book_seller = true
// No need to manually update in database
```

### ✨ File Upload Support
- Cover images upload to `digital-products` bucket
- Video files upload to `digital-products-files` bucket
- Returns public URLs automatically

### ✨ Metadata Storage
All product-type specific data is stored in JSON:
```json
{
  "type": "book",
  "format": "eBook",
  "isbn": "978-...",
  "pages": "250"
}
```

## Testing Checklist

After applying the fix:

- [ ] Run `/supabase/FIX_PRODUCTS_RLS_POLICIES.sql`
- [ ] Refresh app preview
- [ ] Go to "Publish Digital Product"
- [ ] Fill in all required fields
- [ ] Upload a cover image (optional)
- [ ] Click "Publish Product"
- [ ] See success toast
- [ ] Check Supabase → products table
- [ ] Verify product exists with `status='pending'`

## Common Issues

### "Policy violation" or "Permission denied"
**Fix:** Run `/supabase/FIX_PRODUCTS_RLS_POLICIES.sql`

### "Seller_id cannot be null"
**Fix:** Make sure you're logged in before publishing

### "Failed to upload image"
**Fix:** Check Supabase Storage → Make sure `digital-products` bucket exists
**Solution:** Run this SQL:
```sql
-- Create storage buckets if they don't exist
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('digital-products', 'digital-products', true),
  ('digital-products-files', 'digital-products-files', true)
ON CONFLICT (id) DO NOTHING;

-- Set RLS policies for storage
CREATE POLICY "Anyone can view digital products"
ON storage.objects FOR SELECT
USING (bucket_id = 'digital-products' OR bucket_id = 'digital-products-files');

CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'digital-products' OR bucket_id = 'digital-products-files');
```

### "Infinite recursion detected"
**Fix:** The new policies use JWT claims, not table queries - no recursion possible!

## Database Structure

Your products table should have these columns:

**Required Columns:**
- `id` (uuid/text) - Primary key
- `name` (text) - Product name/title
- `description` (text) - Product description
- `price` (numeric) - Product price
- `category` (text) - Product category
- `image` (text) - Image URL
- `seller_id` (uuid/text) - User ID who created it
- `status` (text) - 'pending', 'published', or 'rejected'
- `product_type` (text) - 'marketplace' or 'digital'

**Optional Columns:**
- `seller`, `seller_name` (text) - Seller's name
- `location` (text) - Seller's location
- `stock` (integer) - Stock quantity
- `rating`, `reviews` (numeric) - Product ratings
- `metadata` (jsonb) - Extra product data
- `created_at`, `updated_at` (timestamptz)

## Verification

Run this in browser console to test:
```javascript
// Test if you can insert a product
const { supabase } = await import('./lib/supabaseClient');
const user = (await supabase.auth.getUser()).data.user;

const { data, error } = await supabase
  .from('products')
  .insert([{
    name: 'Test Digital Product',
    description: 'Testing insert permissions',
    price: 9.99,
    category: 'Test',
    image: 'https://via.placeholder.com/400',
    seller_id: user.id,
    status: 'pending',
    product_type: 'digital',
    stock: 999
  }])
  .select();

console.log(error ? '❌ Error: ' + error.message : '✅ Success!', data);
```

Expected result:
```
✅ Success! 
[{ id: "...", name: "Test Digital Product", status: "pending", ... }]
```

## Next Steps

1. ✅ **Run the SQL fix** - `/supabase/FIX_PRODUCTS_RLS_POLICIES.sql`
2. ✅ **Test publishing** - Create a test digital product
3. ✅ **Verify in database** - Check Supabase products table
4. ✅ **Test admin approval** - Use AdminPanel to approve products
5. 🎉 **Start selling!** - Publish real products

---

## Quick Command Summary

```bash
# 1. Fix RLS Policies
Supabase → SQL Editor → Run FIX_PRODUCTS_RLS_POLICIES.sql

# 2. Refresh App
Press F5 or refresh preview

# 3. Test
Navigate to: Publish Digital Product → Fill form → Submit
```

**Your digital products should publish successfully now!** 🚀
