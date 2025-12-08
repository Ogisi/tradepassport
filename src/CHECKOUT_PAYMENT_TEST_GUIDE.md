# Checkout & Flutterwave Payment Testing Guide

## Overview
This guide provides step-by-step instructions to test the order placement and Flutterwave payment integration.

## Quick Test Steps

### 1. Add Products to Cart
1. Navigate to the Products page
2. Click "Add to Cart" on any product
3. Verify the cart counter updates in the header
4. View your cart to confirm items are there

### 2. Proceed to Checkout
1. Click "Proceed to Checkout" from the cart
2. Fill in all required delivery information:
   - Full Name
   - Email Address
   - Phone Number
   - Street Address
   - City (required for shipping rates)
   - Country (required - select from dropdown)
   - Postal Code

### 3. Select Shipping & Payment
1. Select a shipping method (DHL Express or DHL Standard)
2. Choose payment currency (USD, NGN, GBP, etc.)
3. Confirm Flutterwave is selected as payment method

### 4. Place Order
1. Click "Place Order & Pay $XX.XX"
2. Monitor the browser console for detailed logs:
   ```
   🛒 Starting order placement process...
   📦 Creating order...
   🔑 Using auth token...
   📡 Order API response status: 200
   ✅ Order created successfully
   💳 Initializing Flutterwave payment...
   💳 Payment Request Details
   📡 Payment API response status: 200
   ✅ Payment initialized successfully
   🔗 Payment URL received
   🚀 Redirecting to Flutterwave...
   ```

### 5. Complete Payment
1. You will be redirected to Flutterwave's payment page
2. Use Flutterwave test credentials:
   - **Test Card Number**: 4242 4242 4242 4242
   - **CVV**: Any 3 digits
   - **Expiry**: Any future date
   - **PIN**: 3310
   - **OTP**: 12345

3. Complete the payment
4. You'll be redirected back to the order confirmation page

## Console Logging

The system now includes comprehensive console logging at every step:

### Order Creation Logs
```javascript
🛒 Starting order placement process...
📦 Creating order... {orderData}
🔑 Using auth token: mock-jwt-development...
📡 Order API response status: 200
✅ Order created successfully: {order}
```

### Payment Initialization Logs
```javascript
💳 Initializing Flutterwave payment...
💳 Payment Request Details: {paymentPayload}
📡 Payment API response status: 200
✅ Payment initialized successfully: {paymentData}
🔗 Payment URL received: https://checkout.flutterwave.com/...
🚀 Redirecting to Flutterwave...
```

### Error Logs
```javascript
❌ Order creation failed: {status, error}
❌ Payment initialization failed: {status, error}
❌ Order placement failed: {error}
```

## Common Issues & Solutions

### Issue 1: "Please fill in all required fields"
**Solution**: Make sure to fill in:
- Full Name
- Email
- Phone
- Street Address
- City
- Country (from dropdown)

### Issue 2: "Please select a shipping method"
**Solution**: 
- Make sure you've selected a country first (this loads shipping rates)
- Click on one of the shipping options that appear
- If no rates appear, check the console for DHL API errors

### Issue 3: "Order creation failed (401)"
**Solution**:
- The authentication token might be missing
- Try logging in again
- Check browser console for "🔑 Using auth token" message
- If using mock token, ensure it's set correctly

### Issue 4: "Payment initialization failed"
**Solution**:
- Check if Flutterwave API keys are configured correctly
- Look for "⚠️ Using mock payment URL" warning
- The system will use a mock URL if Flutterwave API fails
- This is normal in development mode

### Issue 5: Cart not clearing after order
**Solution**:
- Check console for cart clearing logs
- The cart clears before redirect to payment gateway
- If payment is cancelled, items remain in cart

## Test Data

### Test User Information
```json
{
  "fullName": "Test User",
  "email": "test@example.com",
  "phone": "+1234567890",
  "street": "123 Test Street",
  "city": "Lagos",
  "state": "Lagos State",
  "country": "nigeria",
  "postalCode": "100001"
}
```

### Flutterwave Test Cards
```
Successful Payment:
- Card: 4242 4242 4242 4242
- CVV: 123
- Expiry: 12/25
- PIN: 3310
- OTP: 12345

Failed Payment (for testing):
- Card: 4000 0000 0000 0002
```

## API Endpoints Being Called

1. **Create Order**: `POST /orders`
   - Headers: Authorization Bearer token
   - Body: Order data with items, shipping, payment info

2. **Initialize Payment**: `POST /payments/initialize`
   - Headers: Authorization Bearer token
   - Body: Payment data with amount, currency, customer info

3. **Create Shipment** (background): `POST /shipping/create`
   - Called after order creation
   - Non-blocking - doesn't affect order completion

## Diagnostic Panel

Access the Diagnostic Panel to test all APIs:
1. Navigate to `/diagnostic` or click the diagnostic link
2. Click "Run Diagnostics"
3. Review all test results including:
   - Health check
   - Products API
   - Orders API
   - **Payment API** (NEW)
   - Admin API
   - LocalStorage

## Success Indicators

### Visual Indicators
- ✅ Success toast: "Order placed successfully!"
- ✅ Success toast: "Redirecting to payment gateway..."
- 🔄 Loading spinner on Place Order button
- ➡️ Redirect to Flutterwave payment page

### Console Indicators
- All logs showing ✅ green checkmarks
- Order ID generated (e.g., "TP-1234567890")
- Payment URL received
- No ❌ red error messages

## Backend Configuration

### Flutterwave Environment Variables
The following should be set in Supabase Edge Function:
```bash
FLW_PUBLIC_KEY=FLWPUBK_TEST-xxxx
FLW_SECRET_KEY=FLWSECK_TEST-xxxx
FLW_ENCRYPTION_KEY=FLWSECK_TESTxxxx
```

Current status: Using test credentials hardcoded in the service (development mode)

### DHL Configuration
```bash
DHL_API_KEY=your_dhl_api_key
DHL_API_SECRET=your_dhl_api_secret
```

## Troubleshooting Checklist

- [ ] User is logged in (or mock token is set)
- [ ] All required fields are filled
- [ ] Country is selected from dropdown
- [ ] Shipping method is selected
- [ ] Items are in cart
- [ ] Browser console shows detailed logs
- [ ] No CORS errors in console
- [ ] Network tab shows 200 responses
- [ ] Auth token is present in requests

## Next Steps After Testing

1. **Test Payment Success Flow**
   - Complete payment on Flutterwave
   - Verify redirect to order confirmation
   - Check order status in seller dashboard

2. **Test Payment Cancellation**
   - Cancel payment on Flutterwave
   - Verify cart items remain
   - Check order status

3. **Test Multiple Currencies**
   - Try NGN, USD, GBP, GHS
   - Verify commission calculations
   - Check payment amounts

4. **Test Error Handling**
   - Try invalid card numbers
   - Test network failures
   - Verify error messages

## Support

If you encounter issues:
1. Check browser console for detailed error logs
2. Review this guide's Common Issues section
3. Run the Diagnostic Panel
4. Check `/PRODUCTION_SETUP_GUIDE.md` for configuration
5. Review `/FLUTTERWAVE_INTEGRATION.md` for payment details
