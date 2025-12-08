# Flutterwave Integration - Testing Guide

## Quick Start Testing

### Step 1: Add Items to Cart
1. Navigate to the Products page
2. Add 1-2 products to your cart
3. Click the cart icon to view cart

### Step 2: Proceed to Checkout
1. Click "Checkout" from the cart page
2. Fill in delivery information:
   - **Full Name**: Test User
   - **Email**: test@example.com
   - **Phone**: +234 800 123 4567
   - **Street**: 123 Test Street
   - **City**: Lagos
   - **Country**: Nigeria (or any country)
   - **Postal Code**: 100001

3. Select a shipping method (DHL Express is pre-selected)
4. Flutterwave should be pre-selected as payment method
5. Review the order total

### Step 3: Place Order & Initialize Payment
1. Click "Place Order & Pay $XXX.XX"
2. Watch the browser console for logs:
   ```
   💳 Initializing Flutterwave payment...
   Order Details: {...}
   ✅ Payment initialized: {...}
   🔗 Redirecting to: https://checkout.flutterwave.com/...
   ```
3. You'll be redirected to Flutterwave's checkout page

### Step 4: Complete Payment on Flutterwave (TEST MODE)

You'll see Flutterwave's payment page with multiple options:

#### Option A: Test Card Payment (Recommended)
1. Click "Pay with Card"
2. Use these **TEST** card details:
   - **Card Number**: `5531 8866 5214 2950`
   - **CVV**: `564`
   - **Expiry**: Any future date (e.g., `12/26`)
   - **PIN**: `3310`
   
3. Click "Pay Now"
4. Complete 3D Secure authentication (test mode)
5. Payment will be successful

#### Option B: Test Bank Transfer
1. Click "Pay with Bank Transfer"
2. Follow the test instructions
3. Mock transfer will be completed instantly

#### Option C: Test USSD
1. Click "Pay with USSD"
2. Select any bank
3. Test USSD code will be shown
4. Payment completes automatically in test mode

### Step 5: Verify Payment & View Order
1. After successful payment, you'll be redirected back to TradePassport
2. URL will contain: `?page=order-confirmation&orderId=xxx&status=successful&transaction_id=xxx`
3. The Order Confirmation page will:
   - Show "Order Confirmed!" message
   - Display "Verifying payment..." loading indicator
   - Then show "Payment verified by Flutterwave" badge (green)
4. Browser console will show:
   ```
   🔍 Verifying payment: {...}
   ✅ Payment verification result: {...}
   ```

## Testing Failed Payments

### Test Card - Insufficient Funds
1. Follow steps 1-3 above
2. At Flutterwave checkout, use:
   - **Card Number**: `5531 8866 5214 2950`
   - **CVV**: `000` (not 564)
3. Payment will fail with "Insufficient funds"
4. User stays on Flutterwave page
5. Can retry with correct details

### Test Card - Declined
1. Follow steps 1-3 above
2. At Flutterwave checkout, use:
   - **Card Number**: `5531 8866 5214 2950`
   - **CVV**: `606`
3. Payment will be declined
4. User stays on Flutterwave page

## Testing Different Currencies

### Change Currency (Future Feature)
Currently defaulted to USD. To test other currencies:
1. Modify Checkout.tsx line ~257 to use different currency
2. Options: NGN, GBP, EUR, CAD, etc.
3. Commission will auto-calculate based on currency

Example:
```typescript
currency: 'NGN', // Nigeria Naira
currency: 'GBP', // British Pound
currency: 'EUR', // Euro
```

## Console Logs to Monitor

### During Checkout:
```
💳 Initializing Flutterwave payment...
Order Details: {
  orderId: "ORD-1234567890",
  amount: 287.45,
  currency: "USD",
  email: "test@example.com",
  name: "Test User"
}
✅ Payment initialized: {
  success: true,
  paymentUrl: "https://checkout.flutterwave.com/...",
  reference: "ORD-1234567890"
}
🔗 Redirecting to: https://checkout.flutterwave.com/...
```

### After Returning from Flutterwave:
```
🔍 Verifying payment: {
  status: "successful",
  txRef: "ORD-1234567890",
  transactionId: "12345"
}
✅ Payment verification result: {
  success: true,
  status: "successful",
  amount: 287.45,
  currency: "USD",
  reference: "ORD-1234567890",
  paymentType: "card"
}
```

## Commission Testing

### Test Marketplace Product Commission (10%)
1. Add a regular product to cart (e.g., Kente Cloth - $89.99)
2. Complete checkout
3. Commission: $8.99 (10%)
4. Seller receives: $81.00

### Test Book Commission (3.5% + ₦200)
1. Navigate to Books Marketplace
2. Add a book to cart
3. Complete checkout
4. Commission calculated as:
   - 3.5% of price
   - Plus ₦200 converted to USD (~$0.13)
5. Example: $20 book = $0.70 (3.5%) + $0.13 (₦200) = $0.83 commission

## API Endpoint Testing

### Manual Payment Initialization Test
```bash
curl -X POST https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/payments/initialize \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer mock-jwt-development-token" \
  -d '{
    "amount": 100.00,
    "currency": "USD",
    "email": "test@example.com",
    "name": "Test User",
    "phone": "+234 800 000 0000",
    "orderId": "TEST-ORD-001",
    "redirectUrl": "http://localhost:3000/order-confirmation",
    "metadata": {
      "test": true
    }
  }'
```

### Manual Payment Verification Test
```bash
curl -X GET https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/payments/verify/TRANSACTION_ID \
  -H "Authorization: Bearer mock-jwt-development-token"
```

### Commission Calculator Test
```bash
curl -X POST https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/payments/calculate-commission \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 100.00,
    "currency": "USD",
    "isBook": false
  }'
```

## Common Issues & Solutions

### Issue: "Payment initialization failed"
**Solution**: 
- Check browser console for detailed error
- Verify test credentials are correctly configured
- Ensure internet connection is stable
- Try refreshing the page and starting over

### Issue: "Payment verification failed"
**Solution**:
- Check that transaction_id is in URL
- Verify you completed the payment on Flutterwave
- Check browser console for specific error
- Order is still created - payment can be verified manually

### Issue: Not redirected back to site
**Solution**:
- Check redirect URL in console logs
- Ensure no popup blockers are active
- Manually copy the callback URL from Flutterwave page
- Paste it in browser to return to site

### Issue: "Mock payment URL" shown
**Solution**:
- This means Flutterwave API call failed
- Check API credentials in flutterwave_service.tsx
- Verify Flutterwave account is active
- Check network connectivity

## Test Checklist

- [ ] Products can be added to cart
- [ ] Checkout page loads with cart items
- [ ] All required fields validate correctly
- [ ] Order is created in database
- [ ] Payment initialization succeeds
- [ ] Redirected to Flutterwave checkout
- [ ] Test card payment completes successfully
- [ ] Redirected back to TradePassport
- [ ] Payment verification succeeds
- [ ] Order confirmation displays correctly
- [ ] Payment verified badge shows
- [ ] Cart is cleared after successful order
- [ ] Order appears in Orders page
- [ ] Console logs show no errors

## Going Live - Production Checklist

Before using real payments:
- [ ] Replace test keys with live Flutterwave keys
- [ ] Move API keys to environment variables
- [ ] Test with small real transactions
- [ ] Set up webhook endpoint (if not already done)
- [ ] Configure webhook URL in Flutterwave dashboard
- [ ] Enable fraud detection rules
- [ ] Set up payment monitoring/alerts
- [ ] Test refund process
- [ ] Configure seller payout schedule
- [ ] Document payment reconciliation process
- [ ] Train support team on payment issues
- [ ] Set up customer payment FAQ

## Support Resources

- **Flutterwave Test Dashboard**: https://dashboard.flutterwave.com/dashboard/test
- **API Documentation**: https://developer.flutterwave.com/docs
- **Test Cards**: https://developer.flutterwave.com/docs/test-cards
- **Support**: developers@flutterwavego.com

## Test Data Summary

### Test Card (Success):
```
Card: 5531 8866 5214 2950
CVV: 564
Expiry: 12/26 (any future date)
PIN: 3310
```

### Test Card (Insufficient Funds):
```
Card: 5531 8866 5214 2950
CVV: 000
```

### Test Card (Declined):
```
Card: 5531 8866 5214 2950
CVV: 606
```

### Test User Details:
```
Name: Test User
Email: test@example.com
Phone: +234 800 123 4567
Address: 123 Test Street, Lagos, Nigeria, 100001
```

---

**Happy Testing! 🚀**

If you encounter any issues, check the browser console first for detailed error messages.
