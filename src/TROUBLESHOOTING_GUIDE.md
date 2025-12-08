# Troubleshooting Guide - Order & Payment Issues

## Problem: "Failed to place order" or "Failed to fetch"

These errors typically indicate a problem with the backend API connection. Here's how to diagnose and fix them:

### Step 1: Access the Test Page

Navigate to: `?page=test-order` or manually change the page state to 'test-order'

**Quick URL**: Add `?page=test-order` to your app URL in the browser

This will load a comprehensive test page that will:
- Test the health endpoint
- Create a test order
- Initialize a test payment
- Show detailed error messages

### Step 2: Common Issues & Solutions

#### Issue: "Failed to fetch" Error

**Cause**: The Supabase Edge Function is not accessible

**Solutions**:

1. **Check if Edge Function is deployed**:
   ```bash
   # In your Supabase project
   supabase functions list
   
   # Deploy the function if needed
   supabase functions deploy server
   ```

2. **Verify the function URL**:
   - Current URL: `https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b`
   - Test in browser: Visit `https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/health`
   - Should return: `{"status":"ok"}`

3. **Check CORS settings**:
   - The function already has CORS enabled (`origin: "*"`)
   - If still having issues, check Supabase dashboard CORS settings

#### Issue: 401 Unauthorized

**Cause**: Auth token is missing or invalid

**Solutions**:

1. **Login first**:
   - Go to login page
   - Login with any email/password
   - Auth token will be stored in localStorage

2. **Check auth token**:
   ```javascript
   // In browser console
   console.log(localStorage.getItem('authToken'));
   ```

3. **Set manual token for testing**:
   ```javascript
   // In browser console
   localStorage.setItem('authToken', 'mock-jwt-development-token');
   ```

#### Issue: 500 Internal Server Error

**Cause**: Backend code error

**Solutions**:

1. **Check Supabase Function logs**:
   ```bash
   supabase functions logs server
   ```

2. **Verify KV store is initialized**:
   - The function uses Deno KV for storage
   - Check if KV is enabled in your Supabase project

3. **Review function code**:
   - Check `/supabase/functions/server/index.tsx`
   - Look for syntax errors or missing dependencies

#### Issue: CORS Error in Console

**Cause**: CORS headers not being sent correctly

**Solutions**:

1. **Redeploy the function**:
   ```bash
   supabase functions deploy server --no-verify-jwt
   ```

2. **Check CORS configuration** in `/supabase/functions/server/index.tsx`:
   ```typescript
   cors({
     origin: "*",
     allowHeaders: ["Content-Type", "Authorization"],
     allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
   })
   ```

### Step 3: Manual API Test

Test the API directly using curl or Postman:

#### Test Health Endpoint:
```bash
curl https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/health
```

Expected response: `{"status":"ok"}`

#### Test Order Creation:
```bash
curl -X POST https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer mock-jwt-development-token" \
  -d '{
    "customerId": "test",
    "items": [{"productId": "1", "quantity": 1, "price": 100, "sellerId": "test"}],
    "total": 100,
    "subtotal": 100,
    "shippingFee": 0,
    "tax": 0
  }'
```

#### Test Payment Initialization:
```bash
curl -X POST https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/payments/initialize \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer mock-jwt-development-token" \
  -d '{
    "amount": 100,
    "currency": "USD",
    "email": "test@example.com",
    "name": "Test User",
    "orderId": "TEST-123",
    "redirectUrl": "https://example.com"
  }'
```

### Step 4: Browser Console Debugging

Open browser DevTools (F12) and check:

1. **Console Tab**: Look for error messages
   - Red errors indicate problems
   - Look for "🛒", "📦", "💳" emoji logs from checkout

2. **Network Tab**: 
   - Filter by "make-server"
   - Check if requests are being sent
   - Click on failed requests to see details
   - Look at:
     - Request Headers (Authorization should be present)
     - Response (error message)
     - Status code

3. **Application Tab**:
   - Go to Local Storage
   - Check for 'authToken' entry

### Step 5: Environment Checklist

Ensure you have:

- [ ] Supabase project created
- [ ] Edge Function deployed
- [ ] CORS enabled in function
- [ ] Auth token stored (login first)
- [ ] Valid Flutterwave API keys (optional for testing)
- [ ] DHL API keys (optional for testing)

### Step 6: Quick Fixes to Try

1. **Clear browser cache and localStorage**:
   ```javascript
   localStorage.clear();
   location.reload();
   ```

2. **Login again**:
   - Navigate to login page
   - Enter any email/password
   - This will set a fresh auth token

3. **Hard refresh**:
   - Press Ctrl+Shift+R (Windows/Linux)
   - Press Cmd+Shift+R (Mac)

4. **Try incognito/private mode**:
   - Rules out browser extension issues

### Step 7: Alternative - Use Mock Mode

If the backend is not available, the app should fallback to mock data. Check if mock mode is working:

1. **Check `lib/api.ts`** - it has fallback mock data
2. **Verify CartContext** - should work with or without backend
3. **Test locally** - add items to cart, they should persist

## Getting More Help

If none of the above works:

1. **Run the diagnostic panel**: Navigate to `?page=diagnostics`
2. **Run the order test**: Navigate to `?page=test-order`
3. **Check all logs**:
   - Browser console
   - Network tab
   - Supabase function logs

4. **Collect debugging info**:
   - What error message do you see?
   - What's in the browser console?
   - What's the network request status?
   - Screenshot of the error

## Quick Reference

### Important URLs

- **Health Check**: `https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/health`
- **Orders API**: `https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/orders`
- **Payment API**: `https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/payments/initialize`
- **Products API**: `https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/products`

### Browser Console Commands

```javascript
// Check auth token
localStorage.getItem('authToken')

// Set mock token
localStorage.setItem('authToken', 'mock-jwt-development-token')

// Test health endpoint
fetch('https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/health')
  .then(r => r.json())
  .then(console.log)

// Clear everything and start fresh
localStorage.clear(); location.reload();
```

## Production Deployment

If you're deploying to production:

1. **Set environment variables** in Supabase:
   ```
   FLW_PUBLIC_KEY=your_flutterwave_public_key
   FLW_SECRET_KEY=your_flutterwave_secret_key
   DHL_API_KEY=your_dhl_api_key
   DHL_API_SECRET=your_dhl_api_secret
   ```

2. **Enable Deno KV** in your Supabase project

3. **Deploy the function**:
   ```bash
   supabase functions deploy server
   ```

4. **Test in production** using the test page

5. **Monitor logs**:
   ```bash
   supabase functions logs server --tail
   ```
