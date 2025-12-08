# Quick Test Guide - Payment & Orders Fix

## What Was Fixed

✅ **Flutterwave Payment** - Now works directly without backend API  
✅ **Seller Orders** - Now appear immediately in seller dashboard

---

## Test Instructions

### Test 1: Complete an Order with Flutterwave Payment

1. **Login as a buyer** (or create new account)
2. **Browse products** and add one to cart
3. **Go to checkout** 
4. Fill in shipping details:
   - Full Name
   - Email
   - Phone
   - Complete address
5. Select a shipping method (DHL rates will load)
6. **Click "Place Order"** button
7. **Flutterwave payment modal** should appear
8. Use Flutterwave test card:
   ```
   Card Number: 5531886652142950
   CVV: 564
   Expiry: 09/32
   PIN: 3310
   OTP: 12345
   ```
9. Complete payment
10. You should be redirected to **Order Confirmation** page
11. Check that payment status shows as **"Paid"**

### Test 2: View Order in Seller Dashboard

1. **Login as the seller** who owns the product
2. Go to **Seller Dashboard**
3. You should see:
   - ✅ Order count increased in stats
   - ✅ Recent order in dashboard overview
   - ✅ Order details (product name, quantity, amount)
4. Click on **"Orders"** tab
5. You should see:
   - ✅ Complete order details
   - ✅ Customer name and email
   - ✅ Product name and quantity
   - ✅ Order status and payment status

### Test 3: Check Console Logs

Open browser console (F12) and look for these messages:

**During Checkout:**
```
🛒 Starting order placement process...
✅ Order created successfully
💳 Initializing Flutterwave payment...
📥 Loading Flutterwave script...
✅ Flutterwave script loaded successfully
```

**After Payment:**
```
💳 Payment callback received: {status: 'successful', ...}
✅ Payment status updated to paid
```

**In Seller Dashboard:**
```
📦 Loaded seller orders: 1
```

---

## Flutterwave Test Cards

### Successful Payment
```
Card: 5531886652142950
CVV: 564
Expiry: 09/32
PIN: 3310
OTP: 12345
```

### Failed Payment
```
Card: 5531886652142950
CVV: 564
Expiry: 09/32
PIN: 3310
OTP: 54321 (wrong OTP)
```

---

## Expected Results

### ✅ What Should Work:

1. **Order Creation**: Order appears in database with 'pending' payment status
2. **Payment Modal**: Flutterwave modal opens with order details
3. **Payment Processing**: Test card payment goes through
4. **Status Update**: Order payment_status changes to 'paid'
5. **Seller Dashboard**: Order appears immediately with correct details
6. **Order Items**: Multiple items per order display correctly
7. **Cart Clearing**: Cart empties after successful order

### ❌ What to Check If It Doesn't Work:

1. **Console Errors**: Check browser console for error messages
2. **Flutterwave Script**: Look for "Failed to load Flutterwave script" message
3. **Network Tab**: Check if Supabase API calls are succeeding
4. **Supabase Tables**: Verify data in 'orders' and 'order_items' tables

---

## Database Verification

After placing an order, check Supabase tables:

### orders table
```sql
SELECT 
  id,
  buyer_name,
  buyer_email,
  total_amount,
  status,
  payment_status,
  created_at
FROM orders
ORDER BY created_at DESC
LIMIT 1;
```

### order_items table
```sql
SELECT 
  oi.*,
  o.buyer_name,
  o.payment_status
FROM order_items oi
JOIN orders o ON oi.order_id = o.id
WHERE oi.seller_id = 'YOUR_SELLER_ID'
ORDER BY oi.created_at DESC;
```

---

## Common Issues & Solutions

### Issue: "Payment modal doesn't appear"
**Solution:** 
- Check console for Flutterwave script errors
- Verify internet connection
- Try refreshing the page

### Issue: "Order created but payment status still pending"
**Solution:**
- Payment might have failed or been cancelled
- Check Flutterwave callback was received
- Manually update payment status in Supabase if needed

### Issue: "Orders not showing in seller dashboard"
**Solution:**
- Verify seller_id is set correctly in order_items
- Check browser console for query errors
- Refresh the seller dashboard page

---

## Success Indicators

✅ Order ID generated  
✅ Flutterwave modal appeared  
✅ Payment completed successfully  
✅ Redirected to order confirmation  
✅ Payment status shows "Paid"  
✅ Order appears in seller dashboard  
✅ All order details are correct  
✅ Cart is empty after checkout  

---

## Notes

- Currently using **TEST** Flutterwave keys
- All payments are in **sandbox mode**
- No real money is charged
- Replace with LIVE keys before production
