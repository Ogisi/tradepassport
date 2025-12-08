# TradePassport Debug Guide

## Current Issues Being Fixed

### Issue 1: Admin Panel Cannot See Pending Products
### Issue 2: Cannot Complete Orders - "Failed to place order"

---

## Step-by-Step Debugging Process

### 1. Check Browser Console

Open your browser's Developer Tools (F12) and look for:

#### For Admin Panel:
```
Expected logs when clicking "Refresh":
🔄 Loading pending products...
Auth token: mock-jwt-development...
🌐 API Call: /admin/pending-products, Token: ...
✅ API Success: /admin/pending-products {...}
✅ Loaded pending products from API: [...]
```

#### For Order Placement:
```
Expected logs when placing order:
📦 Creating order... {...}
✅ Order created: {id: "TP-...", ...}
💳 Initializing Flutterwave payment...
✅ Payment initialized: {...}
🔗 Redirecting to: https://...
```

### 2. Check Authentication Token

**In Browser Console, run:**
```javascript
console.log('Auth Token:', localStorage.getItem('authToken'));
```

**Expected:** Should show a token like `"mock-jwt-development-token"` or actual JWT

**If null/undefined:** Run this to set it:
```javascript
localStorage.setItem('authToken', 'mock-jwt-development-token');
```

### 3. Test Backend Connection Manually

**Test Health Endpoint:**
```bash
curl https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/health
```
**Expected Response:** `{"status":"ok"}`

**Test Admin Endpoint:**
```bash
curl -H "Authorization: Bearer mock-jwt-development-token" \
     https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/admin/pending-products
```
**Expected Response:** `{"products":[...],"total":0}`

**Test Order Creation:**
```bash
curl -X POST \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer mock-jwt-development-token" \
     -d '{"items":[],"total":100,"customerId":"test"}' \
     https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/orders
```

### 4. Check for CORS Errors

**In Browser Console:**
- Look for red text containing "CORS" or "Access-Control-Allow-Origin"
- This means backend is running but CORS is blocking requests

**Fix:** The backend already has CORS enabled. If you see this:
1. Check if the backend function is deployed
2. Verify the API URL is correct
3. Clear browser cache and try again

### 5. Check Network Tab

**In Developer Tools > Network Tab:**

1. **Click "Refresh" in Admin Panel**
   - Look for request to `/admin/pending-products`
   - Click on it to see:
     - **Status Code:** Should be `200 OK`
     - **Response:** Should have JSON with products array
     - **Headers:** Should have Authorization header

2. **Try to Place an Order**
   - Look for request to `/orders` (POST)
   - Check status code and response
   - If it's 401: Authentication issue
   - If it's 500: Backend error (check logs)
   - If it's 404: Wrong endpoint URL

### 6. Check Backend Logs (Supabase Dashboard)

**If you have access to Supabase:**

1. Go to Supabase Dashboard
2. Navigate to Edge Functions > Logs
3. Look for errors when you trigger the actions
4. Common errors:
   - "Invalid JWT" - Authentication issue
   - "KV store error" - Data storage issue
   - "Flutterwave API error" - Payment service issue

---

## Common Issues & Solutions

### Issue: "Failed to place order"

**Possible Causes:**
1. **Authentication token missing**
   ```javascript
   // Check and set token
   if (!localStorage.getItem('authToken')) {
     localStorage.setItem('authToken', 'mock-jwt-development-token');
   }
   ```

2. **Backend not deployed or down**
   - Test health endpoint (see step 3)
   - Redeploy backend function if needed

3. **Order data malformed**
   - Check console for "Creating order..." log
   - Verify orderData has required fields

**Solution Steps:**
1. Check browser console for detailed error
2. Verify auth token exists
3. Test backend health endpoint
4. Check network tab for actual error response
5. Look at backend logs in Supabase

---

### Issue: Admin Panel Shows "No pending products"

**Possible Causes:**
1. **Backend API failing**
   - Check console for "❌ Failed to load pending products"
   - Should show fallback message about localStorage

2. **No products actually pending**
   - Try publishing a new product from seller dashboard
   - Check localStorage: `localStorage.getItem('pending_products')`

3. **API returning empty array**
   - Backend might be working but no data in KV store
   - Need to create/publish products first

**Solution Steps:**
1. Click "Test Backend" button in Admin Panel
2. Check console for connection status
3. Manually test API endpoint (see step 3)
4. If backend works, publish a test product
5. Check localStorage for pending_products

---

### Issue: Backend Connection Test Fails

**Quick Fix:**
```javascript
// In browser console, test manually:
fetch('https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/health')
  .then(r => r.json())
  .then(d => console.log('✅ Backend online:', d))
  .catch(e => console.error('❌ Backend offline:', e));
```

**If this fails:**
1. Backend function not deployed
2. Backend function crashed
3. Network/firewall blocking requests
4. Wrong API URL

---

## Manual Testing Checklist

### Test 1: Admin Panel Backend Connection
- [ ] Open Admin Panel
- [ ] Click "Test Backend" button
- [ ] See success message
- [ ] Check console for API logs

### Test 2: Admin Panel Load Products
- [ ] Click "Refresh" button
- [ ] See loading spinner
- [ ] Products load OR see localStorage fallback message
- [ ] Check console for detailed logs

### Test 3: Publish Product
- [ ] Go to Seller Dashboard
- [ ] Publish a new product
- [ ] Check console for "Product saved to localStorage"
- [ ] Verify in Admin Panel it appears

### Test 4: Order Placement
- [ ] Add product to cart
- [ ] Go to checkout
- [ ] Fill in all required fields
- [ ] Click "Place Order"
- [ ] Check console for detailed logs
- [ ] Should see order creation and payment init

---

## Enhanced Logging

All components now have enhanced logging:

### Checkout Component
- `📦 Creating order...` - Order creation started
- `✅ Order created:` - Order successfully created
- `💳 Initializing Flutterwave payment...` - Payment starting
- `✅ Payment initialized:` - Payment ready
- `❌ Order creation failed:` - Order failed with details

### Admin Panel
- `🔄 Loading pending products...` - Loading started
- `✅ Loaded X pending products from backend` - Success
- `⚠️ Backend connection failed, using localStorage` - Fallback
- `📁 Loaded pending products from localStorage` - Using cache

### API Layer (lib/api.ts)
- `🌐 API Call:` - Every API request logged
- `✅ API Success:` - Successful responses
- `❌ API Error:` - Failed requests with status

---

## Quick Fixes

### Fix 1: Reset Everything
```javascript
// In browser console:
localStorage.clear();
location.reload();
// Then login again
```

### Fix 2: Force Auth Token
```javascript
localStorage.setItem('authToken', 'mock-jwt-development-token');
console.log('✅ Auth token set');
```

### Fix 3: Check Pending Products in Storage
```javascript
const pending = localStorage.getItem('pending_products');
console.log('Pending products:', pending ? JSON.parse(pending) : 'none');
```

### Fix 4: Test Backend Directly
```javascript
fetch('https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/admin/pending-products', {
  headers: {
    'Authorization': 'Bearer ' + (localStorage.getItem('authToken') || 'mock-jwt-development-token')
  }
})
.then(r => r.json())
.then(d => console.log('✅ API Response:', d))
.catch(e => console.error('❌ API Error:', e));
```

---

## What to Look For

### ✅ Good Signs:
- Seeing emoji prefixed logs (📦, ✅, 💳, etc.)
- Status codes 200 or 201
- JSON responses with data
- "Success" or "initialized" messages

### ❌ Bad Signs:
- Red error messages in console
- Status codes 401, 403, 500
- "Failed" or "Error" messages
- CORS errors
- Network timeout errors

---

## Next Steps After Debugging

1. **If backend works:**
   - Products should load in admin panel
   - Orders should complete successfully
   - Check Supabase dashboard for data

2. **If backend fails:**
   - Verify backend function is deployed
   - Check Supabase function logs
   - Verify environment variables are set
   - Redeploy if needed

3. **If partially works:**
   - Some endpoints work (health check) but others fail
   - Check authentication middleware
   - Verify endpoint routes are correct
   - Check for typos in endpoint URLs

---

## Contact Information

If issues persist after following this guide:
1. Share console logs (full output)
2. Share network tab screenshots
3. Share backend logs from Supabase
4. Provide exact error messages
