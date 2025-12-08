# Critical Product Image Fix - Test Plan

## 🔧 Bug Fixed
**Issue**: Product images were not being saved to order_items table, causing orders to show fallback images instead of actual product photos.

**Root Cause**: Code was checking for non-existent `product.image` field instead of correct `product.images` array.

**Fix**: Updated `Checkout.tsx` line 328 to use `product.images[0]` instead of `product.image`.

---

## 📋 Testing Checklist

### Test 1: Verify Cart Data Structure ✅
**Purpose**: Ensure cart items have product images in the correct format.

**Steps**:
1. Log in to TradePassport
2. Add a product to cart (any product with an image)
3. Open browser DevTools Console (F12)
4. Look for the log: `📝 Sample cart item:`

**Expected Output**:
```javascript
{
  id: "xxx-xxx-xxx",
  productId: "xxx-xxx-xxx",
  quantity: 1,
  product: {
    id: "xxx",
    name: "Product Name",
    price: 99.99,
    images: ["https://images.unsplash.com/..."],  // ← Array of URLs
    seller_id: "xxx",
    // ... other fields
  }
}
```

**✅ Pass Criteria**: 
- `product.images` is an array
- `product.images[0]` contains a valid image URL
- No `product.image` field (that field doesn't exist)

---

### Test 2: Verify Order Item Image Mapping 🧪
**Purpose**: Ensure image_url is correctly extracted during order creation.

**Steps**:
1. Continue from Test 1 with item in cart
2. Proceed to Checkout
3. Fill in all required shipping information
4. Click "Place Order"
5. Watch the browser console

**Expected Console Logs**:
```
📦 Creating order items...
📝 Cart items for order: [...]
📝 Mapped order item: {
  "order_id": "xxx-xxx-xxx",
  "product_id": "xxx-xxx-xxx",
  "product_name": "Actual Product Name",
  "quantity": 1,
  "price": 99.99,
  "subtotal": 99.99,
  "image_url": "https://images.unsplash.com/..."  // ← Should be ACTUAL URL, not null
}
📝 All order items to insert: [...]
✅ Order items created successfully
```

**✅ Pass Criteria**: 
- `image_url` is NOT null
- `image_url` contains the actual product image URL
- Same URL as `product.images[0]` from cart data

**❌ Fail Criteria**:
- `image_url: null`
- `image_url: undefined`

---

### Test 3: Order Confirmation Page Display 🎯
**Purpose**: Verify product images appear on order confirmation page.

**Steps**:
1. After placing order from Test 2
2. You should be redirected to Order Confirmation page
3. Scroll to "Order Items" section (right sidebar on desktop)

**Expected Display**:
- Each product should show its ACTUAL image
- Images should NOT be generic fallback images
- Product names should match what you ordered

**Visual Check**:
```
┌─────────────────────────────────┐
│ Order Items                     │
├─────────────────────────────────┤
│ [Actual  ] Product Name    $99  │  ← Real product photo
│  Product  Qty: 1                │
│   Photo                         │
└─────────────────────────────────┘
```

**✅ Pass Criteria**: 
- Product images match what you added to cart
- No generic/placeholder images shown

**❌ Fail Criteria**:
- Showing fallback image: `photo-1758188408858-0f5389c35f50`
- Showing placeholder/generic images
- Broken image icons

---

### Test 4: Orders Page History Display 📜
**Purpose**: Ensure product images persist in order history.

**Steps**:
1. Navigate to "My Orders" or "Orders" page
2. Find the order you just placed (should be at top)
3. Expand or view order details

**Expected Display**:
- Order shows product images correctly
- Images match the original products
- No fallback images

**✅ Pass Criteria**: 
- Real product images displayed
- Consistent with what was ordered

---

### Test 5: Database Verification 🗄️
**Purpose**: Confirm image_url is saved correctly in database.

**Steps**:
1. Go to Supabase Dashboard
2. Navigate to Table Editor
3. Open `order_items` table
4. Find the order items from your test order
5. Check the `image_url` column

**Expected Database Values**:
```
| id  | product_name      | image_url                           | price | quantity |
|-----|-------------------|-------------------------------------|-------|----------|
| xxx | Handwoven Kente   | https://images.unsplash.com/photo...| 89.99 | 1        |
```

**✅ Pass Criteria**: 
- `image_url` column contains valid URLs
- URLs match product images from products table
- No NULL values in `image_url`

**❌ Fail Criteria**:
- `image_url` is NULL
- `image_url` is empty string

---

## 🔍 Debugging Guide

### If images are still NULL:

1. **Check cart data first**:
   ```javascript
   // In console, look for:
   📝 Sample cart item:
   // Verify product.images exists and has values
   ```

2. **Check product in database**:
   - Go to Supabase → Table Editor → products
   - Find the product you're testing
   - Verify `images` column has values: `["https://..."]`
   - If empty, the product doesn't have an image

3. **Check order item mapping**:
   ```javascript
   // In console during checkout:
   📝 Mapped order item:
   // If image_url is null here, product.images was empty
   ```

4. **Verify fix was applied**:
   - Open `/components/Checkout.tsx`
   - Go to line 328
   - Should see: `image_url: item.product?.images?.[0] || null`
   - Should NOT see: `image_url: item.product?.image || ...`

---

## 🐛 Known Edge Cases

### Case 1: Product with no images
**Scenario**: Product in database has empty `images` array
**Expected**: `image_url` will be null, fallback image used
**Status**: This is CORRECT behavior

### Case 2: Product with multiple images
**Scenario**: Product has `images: ["url1", "url2", "url3"]`
**Expected**: Order item gets `url1` (first image)
**Status**: Working as designed

### Case 3: Legacy products with single image field
**Scenario**: Old products might have `image` (singular) field
**Expected**: Won't work with current fix (need schema migration)
**Workaround**: Update products to use `images` array

---

## 📊 Success Metrics

After fix is verified, you should see:
- ✅ 100% of order confirmations show real product images
- ✅ 0% fallback images in order_items (except products with no images)
- ✅ Orders page displays actual product photos
- ✅ Database `order_items.image_url` contains valid URLs

---

## 🚀 Next Actions After Verification

1. **If tests pass**: Mark issue as RESOLVED ✅
2. **If tests fail**: Check debugging guide above
3. **Backend CORS**: Still needs fixing for payment processing
4. **Payment flow**: Test complete checkout with Flutterwave after CORS fix

---

## 📝 Related Files Modified

- `/components/Checkout.tsx` - Line 328 (image_url mapping fix)
- `/ORDER_ISSUES_FIX.md` - Updated documentation
- `/CRITICAL_IMAGE_FIX_TEST_PLAN.md` - This file

---

## 💡 Technical Details

### Database Schema:
```sql
-- products table
images TEXT[] DEFAULT '{}'  -- Array of image URLs

-- order_items table  
image_url TEXT  -- Single URL (first image from product)
```

### Data Flow:
```
products.images[0]  →  cart_items.product.images[0]  →  order_items.image_url
    Array              Array in join                   Single URL
```

### Fix Code:
```typescript
// BEFORE (WRONG):
image_url: item.product?.image || item.product?.images?.[0] || null
//         ^^^^^^^^^^^^^^^^^ This field doesn't exist!

// AFTER (CORRECT):
image_url: item.product?.images?.[0] || null
//         ^^^^^^^^^^^^^^^^^^^^^^^^ Gets first image from array
```

---

**Test Date**: _______________________  
**Tester**: _______________________  
**Result**: ☐ Pass  ☐ Fail  ☐ Partial  
**Notes**: _______________________
