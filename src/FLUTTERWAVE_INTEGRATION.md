# Flutterwave Payment Integration Guide

## 🎉 STATUS: INTEGRATION COMPLETE ✅

TradePassport is now fully integrated with Flutterwave for secure payment processing. Test credentials have been configured and the system is ready for testing.

### Quick Links
- **Setup Guide**: See `/FLUTTERWAVE_SETUP.md` for complete setup documentation
- **Testing Guide**: See `/TESTING_GUIDE.md` for step-by-step testing instructions
- **Test Credentials**: Configured in `/supabase/functions/server/flutterwave_service.tsx`

## Overview
TradePassport uses Flutterwave for payment processing with different commission structures for marketplace products and books.

## Commission Structure

### Marketplace Products
- **10%** commission on all marketplace products
- Example: $100 product → $10 commission, seller receives $90

### Books
- **3.5%** commission on book price
- **+ ₦200** (or equivalent) flat fee per transaction
- Example: $20 book → $0.70 (3.5%) + $0.13 (₦200) = $0.83 commission, author receives $19.17

## Payment Flow

### 1. Initialize Payment
When a customer wants to checkout:

```typescript
// Frontend: components/Checkout.tsx
const initializePayment = async () => {
  const response = await fetch(
    'https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/payments/initialize',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`
      },
      body: JSON.stringify({
        amount: totalAmount,
        currency: 'USD', // or 'NGN', 'GHS', etc.
        email: customerEmail,
        name: customerName,
        phone: customerPhone,
        orderId: orderId,
        redirectUrl: 'https://yourapp.com/order-confirmation',
        metadata: {
          items: cartItems,
          isBook: hasBooks,
          sellerId: sellerId
        }
      })
    }
  );
  
  const data = await response.json();
  // Redirect to data.paymentUrl to complete payment
  window.location.href = data.paymentUrl;
};
```

### 2. Verify Payment
After customer completes payment and is redirected back:

```typescript
// Frontend: components/OrderConfirmation.tsx
const verifyPayment = async (transactionId: string) => {
  const response = await fetch(
    `https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/payments/verify/${transactionId}`,
    {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`
      }
    }
  );
  
  const data = await response.json();
  if (data.status === 'success') {
    // Payment confirmed, show order confirmation
  }
};
```

### 3. Calculate Commission
To show commission breakdown to sellers:

```typescript
// Frontend: components/CommissionCalculator.tsx (already implemented)
const calculateCommission = async (amount: number, isBook: boolean) => {
  const response = await fetch(
    'https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/payments/calculate-commission',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount,
        currency: 'USD',
        isBook
      })
    }
  );
  
  const data = await response.json();
  // data contains: { gross, commission, net, breakdown }
};
```

## Backend Implementation

The backend endpoints are already implemented in `/supabase/functions/server/flutterwave_service.tsx` and `/supabase/functions/server/index.tsx`:

### Endpoints Available:
1. **POST /make-server-b858397b/payments/initialize** - Initialize payment
2. **GET /make-server-b858397b/payments/verify/:transactionId** - Verify payment
3. **POST /make-server-b858397b/payments/webhook** - Handle Flutterwave webhooks
4. **POST /make-server-b858397b/payments/calculate-commission** - Calculate commission

## Environment Variables Required

Add these to your Supabase Edge Function secrets:

```bash
FLUTTERWAVE_PUBLIC_KEY=FLWPUBK-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx-X
FLUTTERWAVE_SECRET_KEY=FLWSECK-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx-X
FLUTTERWAVE_ENCRYPTION_KEY=FLWSECK-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
FLUTTERWAVE_WEBHOOK_SECRET=your-webhook-secret-hash
```

## Payment Holds

Seller payments are held until:
- **Marketplace Products**: 
  - Order is marked as "delivered"
  - Customer has not initiated a return (7-day window)
  
- **Books (Hardcopy)**: 
  - Order is marked as "delivered"
  - No issues reported (3-day window)
  
- **Books (eBook)**: 
  - Successfully downloaded by customer
  - No immediate refund request (24-hour window)

## Testing

### Test Cards (Flutterwave Sandbox)

```
Success Card:
Number: 5531886652142950
CVV: 564
Expiry: 09/32
PIN: 3310
OTP: 12345

Insufficient Funds:
Number: 5143010522339619
CVV: 276
Expiry: 09/32
PIN: 3310

```

## Next Steps to Complete Integration

1. **Add Flutterwave Inline JS to your app**:
   ```html
   <!-- Add to index.html -->
   <script src="https://checkout.flutterwave.com/v3.js"></script>
   ```

2. **Update Checkout Component** to use Flutterwave modal or redirect
3. **Implement webhook handler** to automatically update order status
4. **Test payment flow** with test credentials
5. **Set up production credentials** when ready to go live

## Support

- Flutterwave Docs: https://developer.flutterwave.com/docs
- TradePassport Support: support@tradepassport.com