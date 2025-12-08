# Testing Instructions - Order & Payment Flow

## 🚨 If You're Seeing "Failed to Place Order" or "Failed to Fetch"

### Quick Fix Steps (Do This First!)

1. **Navigate to Quick Fix Panel**:
   - Add `?page=quick-fix` to your URL
   - OR change page to 'quick-fix' in the app

2. **Check the status lights**:
   - 🟢 Backend Server: Should be "ok"
   - 🟢 Auth Token: Should be "ok"  
   - 🟢 Shopping Cart: Can be "empty" (that's fine)

3. **If Backend Server is Red**:
   - Click "Test Backend" button
   - If it fails, the Supabase Edge Function is not deployed or accessible
   - See "Backend Not Working" section below

4. **If Auth Token is Red**:
   - Click "Set Mock Token" button
   - This will allow you to place orders

5. **Try placing an order again**

---

## Testing Pages

### 1. Quick Fix Panel
**URL**: `?page=quick-fix`

Visual status check for:
- Backend connectivity
- Authentication 
- Cart status

Quick action buttons to fix common issues.

### 2. Order Test Suite
**URL**: `?page=test-order`

Comprehensive test that:
- Tests health endpoint
- Creates a test order
- Initializes a test payment
- Shows detailed logs and errors

### 3. Diagnostic Panel  
**URL**: `?page=diagnostics`

Runs full diagnostics on:
- Health check
- Products API
- Orders API
- Payment API
- Admin API
- LocalStorage

---

## Step-by-Step Testing

### Test 1: Backend Connectivity

```
1. Open browser DevTools (F12)
2. Go to Console tab
3. Run: 
   fetch('https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/health')
     .then(r => r.json())
     .then(console.log)

4. Should see: {status: "ok"}
```

**If this fails**: Your Supabase Edge Function is not deployed or not accessible.

### Test 2: Authentication

```
1. In browser console, run:
   localStorage.getItem('authToken')

2. Should see: "mock-jwt-..." or similar

3. If null, run:
   localStorage.setItem('authToken', 'mock-jwt-development-token')
```

### Test 3: Place Order Flow

```
1. Ensure you're logged in (or have mock token set)
2. Add products to cart
3. Go to checkout
4. Fill in ALL required fields:
   - Full Name
   - Email
   - Phone
   - Street Address
   - City (REQUIRED - triggers shipping rates)
   - Country (REQUIRED - select from dropdown)
   
5. Select shipping method (appears after country selected)
6. Select payment currency
7. Click "Place Order"

8. Watch browser console for logs:
   🛒 Starting order placement...
   🔍 Testing backend connectivity...
   ✅ Backend is reachable
   📦 Creating order...
   🔑 Using auth token...
   ✅ Order created successfully
   💳 Initializing Flutterwave payment...
   ✅ Payment initialized successfully
   🔗 Payment URL received
   🚀 Redirecting to Flutterwave...
```

---

## Common Errors & Solutions

### Error: "Failed to fetch"

**What it means**: Cannot connect to the backend API

**Causes**:
1. Supabase Edge Function not deployed
2. CORS issue
3. Network connectivity problem
4. Wrong URL

**Solutions**:
1. Deploy the function:
   ```bash
   supabase functions deploy server
   ```

2. Test the health endpoint manually:
   ```
   https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/health
   ```

3. Check Supabase dashboard - is the function running?

4. Look at Network tab in DevTools - is the request even being sent?

### Error: "Backend server is not responding"

**What it means**: Health check failed

**Solutions**:
1. Check if you have internet connection
2. Try accessing health endpoint directly in browser
3. Check Supabase project status
4. Verify function is deployed

### Error: "Please fill in all required fields"

**What it means**: Form validation failed

**Solutions**:
1. Fill in EVERY field marked with *
2. Make sure to SELECT country from dropdown (don't just type it)
3. City is required
4. Email must be valid format

### Error: "Please select a shipping method"

**What it means**: No shipping method selected

**Solutions**:
1. First select a country (this loads shipping rates)
2. Wait for shipping options to appear
3. Click on one of the shipping options
4. If options don't appear, check console for DHL API errors

### Error: 401 Unauthorized

**What it means**: No auth token or invalid token

**Solutions**:
1. Login to the app
2. OR run in console:
   ```javascript
   localStorage.setItem('authToken', 'mock-jwt-development-token')
   ```

### Error: "Order creation failed"

**What it means**: Backend rejected the order

**Solutions**:
1. Check browser console for detailed error
2. Check Network tab for response body
3. Verify auth token is set
4. Check Supabase function logs:
   ```bash
   supabase functions logs server
   ```

---

## Backend Not Working?

If the Supabase Edge Function is not accessible:

### Option 1: Deploy the Function

```bash
# Make sure you're in the project directory
cd /path/to/tradepassport

# Login to Supabase CLI
supabase login

# Link to your project
supabase link --project-ref rokffndborqhomhtnigc

# Deploy the function
supabase functions deploy server
```

### Option 2: Check Supabase Dashboard

1. Go to https://supabase.com/dashboard
2. Select your project
3. Go to "Edge Functions"
4. Check if "server" function is listed
5. Check deployment status

### Option 3: Enable Deno KV

The function uses Deno KV for storage:

1. Go to Supabase Dashboard
2. Project Settings > Add-ons
3. Enable "Deno KV" if not enabled

---

## Testing Payment Flow

### With Real Flutterwave (if API keys are set)

1. Complete checkout
2. You'll be redirected to Flutterwave
3. Use test card:
   - Card: 4242 4242 4242 4242
   - CVV: 123
   - Expiry: Any future date
   - PIN: 3310
   - OTP: 12345

### With Mock Flutterwave (if API keys not set)

1. Console will show: "⚠️ Using mock payment URL"
2. You'll still be redirected to a mock URL
3. This is normal for development

---

## Console Commands for Debugging

```javascript
// Check auth token
localStorage.getItem('authToken')

// Set mock auth token
localStorage.setItem('authToken', 'mock-jwt-development-token')

// Check cart
JSON.parse(localStorage.getItem('mockCart') || '[]')

// Clear everything
localStorage.clear()

// Test health endpoint
fetch('https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/health')
  .then(r => r.json())
  .then(console.log)

// Test order creation
fetch('https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/orders', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer mock-jwt-development-token'
  },
  body: JSON.stringify({
    customerId: 'test',
    items: [{productId: '1', quantity: 1, price: 100}],
    total: 100
  })
})
.then(r => r.json())
.then(console.log)
.catch(console.error)
```

---

## Network Tab Inspection

1. Open DevTools (F12)
2. Go to Network tab
3. Filter by "make-server"
4. Place an order
5. You should see requests to:
   - `/health` (if connectivity check enabled)
   - `/orders` (POST)
   - `/payments/initialize` (POST)

6. Click on each request to see:
   - **Headers**: Check Authorization is present
   - **Payload**: Check request data
   - **Response**: Check error message if failed
   - **Status**: Should be 200 for success

---

## Success Indicators

### Visual
- ✅ Toast: "Order placed successfully!"
- ✅ Toast: "Redirecting to payment gateway..."
- 🔄 Loading spinner on button
- ➡️ Redirect to Flutterwave

### Console
- All ✅ green checkmarks
- Order ID generated (e.g., "TP-1234567890")
- Payment URL received
- No ❌ red error messages

---

## Still Not Working?

1. **Navigate to**: `?page=test-order`
2. **Click**: "Test Full Order Flow"
3. **Read the output**: It will tell you exactly what's failing
4. **Copy the error message**
5. **Check TROUBLESHOOTING_GUIDE.md** for specific solutions

---

## Production Checklist

Before deploying to production:

- [ ] Supabase Edge Function deployed
- [ ] Deno KV enabled
- [ ] Environment variables set (FLW_*, DHL_*)
- [ ] CORS properly configured
- [ ] Health endpoint accessible
- [ ] Orders API tested
- [ ] Payment API tested
- [ ] All tests passing

---

## Quick Links

- **Quick Fix Panel**: `?page=quick-fix`
- **Order Test Suite**: `?page=test-order`
- **Diagnostics**: `?page=diagnostics`
- **Health Check**: [Click Here](https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/health)
