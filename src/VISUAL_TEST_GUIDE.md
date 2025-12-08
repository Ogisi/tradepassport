# 👀 Visual Test Guide - What You Should See

## 🧪 Using the API Test Tool

### Step 1: Navigate to Test Page
**URL**: Add `?page=test-apis` to your app URL
Example: `http://localhost:5173/?page=test-apis`

### Step 2: Run Tests
Click the big green button: **"Run API Tests"**

### Step 3: Interpret Results

#### ✅ GOOD - Both APIs Working
```
┌─────────────────────────────────────┐
│ 💳 Payment API Test                 │
│ ✓ Status: Success                   │
│ Payment API working (using mock)    │
│ Payment URL: https://checkout...    │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ 📦 Shipping API Test                │
│ ✓ Status: Success                   │
│ Shipping API working (2 options)    │
│ - DHL Express: $25.00               │
│ - DHL 12:00: $32.50                 │
└─────────────────────────────────────┘
```

#### ⚠️ ACCEPTABLE - Working with Warnings
```
┌─────────────────────────────────────┐
│ 💳 Payment API Test                 │
│ ⚠ Status: Warning                   │
│ Payment responded but check details │
└─────────────────────────────────────┘
```
**What this means**: API is responding but may need configuration tweaks. Check response data shown below the status.

#### ❌ ERROR - Needs Attention
```
┌─────────────────────────────────────┐
│ 💳 Payment API Test                 │
│ ✗ Status: Error                     │
│ HTTP 500: Internal Server Error     │
└─────────────────────────────────────┘
```
**What to do**: 
1. Check if Supabase Edge Function is deployed
2. Look at browser console for detailed error
3. Verify network connectivity

---

## 🛒 Testing Through Checkout

### Step 1: Add to Cart & Checkout
1. Browse products
2. Add items to cart
3. Click "Proceed to Checkout"

### Expected View:
```
┌────────────────────────────────────────┐
│ 🚚 Checkout                            │
│                                        │
│ [Delivery Information Form]            │
│ Name: ___________                      │
│ Email: ___________                     │
│ Country: [Nigeria ▼]                   │
│                                        │
└────────────────────────────────────────┘
```

### Step 2: Enter Address
Fill in:
- Name, Email, Phone ✓
- Street Address ✓
- City ✓
- **Country** (This triggers shipping calculation)

### What Happens Next:
```
┌────────────────────────────────────────┐
│ 🚚 Shipping Method                     │
│ ⏳ Calculating shipping rates...       │
└────────────────────────────────────────┘
```

**After 1-2 seconds**:
```
┌────────────────────────────────────────┐
│ 🚚 Shipping Method                     │
│                                        │
│ ℹ️ Using estimated shipping rates.    │
│                                        │
│ ○ 🚀 DHL Express                       │
│   2-3 business days     $25.00         │
│                                        │
│ ○ 📦 DHL Standard                      │
│   5-7 business days     $20.00         │
│                                        │
└────────────────────────────────────────┘
```

### Step 3: Select Payment & Place Order
```
┌────────────────────────────────────────┐
│ 💳 Payment Method                      │
│                                        │
│ ○ 💳 Flutterwave                       │
│   Naira, Cards, USSD, Bank Transfer   │
│                                        │
│ 🔒 Secure payments powered by FW      │
│                                        │
│ [Place Order - $125.50]                │
└────────────────────────────────────────┘
```

### Step 4: After Clicking "Place Order"
**You'll see (in order)**:
1. Toast: "Creating order..." 🔄
2. Toast: "Order created! Initializing payment..." ✅
3. **EITHER**:
   - Redirect to Flutterwave payment page 🔄
   - **OR** Redirect to order confirmation (if mock mode)

---

## 🖥️ Console Logs (F12 to view)

### Good Checkout Flow Logs:
```
🛒 Starting order placement process...
📦 Creating order in Supabase...
✅ Order created successfully: { id: "...", order_number: "TP-..." }
📦 Creating order items...
✅ Order items created successfully
✅ Cart cleared
💳 Initializing Flutterwave payment...
✅ Payment initialized: { success: true, paymentUrl: "https://..." }
Redirecting to payment page: https://checkout.flutterwave.com/...
```

### Good Shipping Calculation Logs:
```
🚚 DHL Configuration: { hasApiKey: false, useMockData: true }
🚚 DHL: Getting shipping rates for: { toCountry: "usa", ... }
⚠️ DHL API credentials not configured - using mock rates
✅ Shipping API working (using mock rates - 2 options)
```

### Problem Logs (What NOT to see):
```
❌ Payment initialization failed
❌ DHL Rate API error: 500
❌ Order creation failed: ...
❌ Error getting DHL rates: Network error
```

---

## 📍 Nigeria-Specific Behavior

When you select **Nigeria** as country:
```
┌────────────────────────────────────────┐
│ 🚚 Shipping Method                     │
│                                        │
│ 🇳🇬 Local delivery within Nigeria     │
│                                        │
│ ○ 🏠 Home Delivery                     │
│   3-5 business days     ₦2,500         │
│                                        │
│ ○ 📍 Pickup at Warehouse               │
│   Next business day     ₦1,500         │
│                                        │
└────────────────────────────────────────┘
```

**No DHL rates for Nigeria** - uses local delivery instead!

---

## 💰 Currency Selection

Select different currencies:
```
┌────────────────────────────────────────┐
│ Currency: [USD ▼]                      │
│                                        │
│ Subtotal:        $100.00               │
│ Shipping:        $25.00                │
│ Tax (7.5%):      $7.50                 │
│ ─────────────────────────                │
│ Total:           $132.50               │
└────────────────────────────────────────┘
```

Change to NGN:
```
┌────────────────────────────────────────┐
│ Currency: [NGN ▼]                      │
│                                        │
│ Subtotal:        ₦155,000.00           │
│ Shipping:        ₦38,750.00            │
│ Tax (7.5%):      ₦11,625.00            │
│ ─────────────────────────                │
│ Total:           ₦205,375.00           │
└────────────────────────────────────────┘
```

All currencies should work! ✅

---

## 🎯 Quick Checklist

Use this to verify everything is working:

### API Test Tool
- [ ] Can navigate to `?page=test-apis`
- [ ] "Run API Tests" button works
- [ ] Payment test shows ✅ or ⚠️ (not ❌)
- [ ] Shipping test shows ✅ or ⚠️ (not ❌)
- [ ] Response data is visible
- [ ] Console shows detailed logs

### Checkout Flow
- [ ] Can add items to cart
- [ ] Can navigate to checkout
- [ ] Form fields work properly
- [ ] Selecting country triggers shipping calculation
- [ ] Shipping options appear (2-3 options)
- [ ] Nigeria shows local delivery options
- [ ] Can select shipping method
- [ ] Payment method shows Flutterwave
- [ ] Currency selector works (try USD, NGN, GBP)
- [ ] Prices convert correctly
- [ ] "Place Order" creates order
- [ ] Payment initialization happens
- [ ] No console errors ❌

### Database Verification
- [ ] Order appears in `orders` table
- [ ] Order items appear in `order_items` table
- [ ] Order has correct `total_amount`
- [ ] Order has `shipping_address` JSON
- [ ] Order status is `pending`
- [ ] Payment status is `pending`

---

## 🆘 If Something Doesn't Look Right

### Shipping options not appearing?
1. Make sure country AND city are filled in
2. Wait 2-3 seconds for calculation
3. Should show default rates even on error

### Payment not initializing?
1. Check browser console for errors
2. Verify order was created first
3. Check network tab for API call

### Console full of errors?
1. Screenshot the errors
2. Check which endpoint is failing
3. Verify Supabase Edge Function is deployed

### Everything looks different?
1. Clear browser cache
2. Refresh the page
3. Try in incognito mode

---

## ✨ Success Looks Like

**Perfect flow**:
1. Browse → Add to Cart → Checkout ✅
2. Fill form → See shipping rates ✅
3. Select shipping → Select payment ✅
4. Place order → Payment initializes ✅
5. Order saves to database ✅
6. Redirect to confirmation ✅

**Console shows**:
- Lots of ✅ green checkmarks
- Payment and shipping success messages
- Order creation confirmation
- No ❌ red errors

**Test tool shows**:
- Both APIs with ✅ or ⚠️ status
- Payment URL generated
- Shipping rates returned
- Response data visible

---

That's it! If you see these things, **everything is working correctly**! 🎉
