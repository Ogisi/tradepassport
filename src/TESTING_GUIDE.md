# Testing Guide for TradePassport Fixes

## Overview
This guide will help you test the three critical fixes that were just implemented:
1. **Multiple Product Images** with carousel
2. **Reviews** - posting and display
3. **Admin Panel** - Bank Accounts and Transactions

---

## 🖼️ FIX 1: Multiple Product Images

### What Was Fixed:
- SellerDashboard now accepts multiple file uploads
- Images stored as JSON array in database
- ProductDetail shows carousel with arrows, counter, and thumbnails
- Added extensive debugging logs

### How to Test:

#### Step 1: Upload a Product with Multiple Images
1. Login as a seller (or create seller account)
2. Go to **Seller Dashboard**
3. Click "Add Product" button
4. Fill in product details
5. **IMPORTANT**: In the image upload field:
   - Click "Choose File"
   - Hold **Ctrl** (Windows) or **Cmd** (Mac)
   - Select **3-5 images**
   - You should see "X image(s) selected"
6. Submit the product

#### Step 2: Check Console Logs
After submitting, check browser console (F12) for:
```
📤 Product data being sent to database:
  imagesType: "object"
  imagesLength: 5  ← Should be > 1
  imagesValue: ["url1", "url2", "url3"...]
```

#### Step 3: Approve Product
1. Login as admin
2. Go to **Admin Panel** → **Product Approval** tab
3. Approve your product

#### Step 4: View Product Detail Page
1. Browse to the product detail page
2. **You should see:**
   - ✅ Left/Right arrow buttons on main image
   - ✅ Image counter (e.g., "1 / 5")
   - ✅ Thumbnail grid below main image
   - ✅ Click thumbnails to change main image
   - ✅ Click arrows to navigate

### Debugging:
If images not showing correctly:
1. Go to **Admin Panel** → **Debug** tab
2. Click "Run Tests"
3. Check the "Products Test" section:
   - Images Type should be "object"
   - Is Array should be "Yes"
   - Value should show array of URLs

---

## ⭐ FIX 2: Reviews - Interactive Stars & Display

### What Was Fixed:
- Reviews now show immediately after posting
- Star rating is larger (h-6 instead of h-4)
- Stars have `cursor-pointer` class
- Star hover effects added
- Review count uses actual `reviews.length`
- Reload both reviews and product data after submit

### How to Test:

#### Step 1: Post a Review
1. Login as a customer
2. Go to any product detail page
3. Scroll to **Reviews** tab
4. **Test the stars:**
   - Hover over stars - should change color
   - Click on 3rd star - should show "3/5"
   - Stars should be clickable
5. Type a comment
6. Click "Submit Review"

#### Step 2: Verify Display
After submitting, you should see:
- ✅ "Review submitted successfully!" toast
- ✅ Your review appears immediately in the list
- ✅ Review count updates: "Reviews (1)" → "Reviews (2)"
- ✅ Your name and comment are shown
- ✅ Star rating is displayed

#### Step 3: Check Console
Look for these logs:
```
✅ Loaded reviews: [array of review objects]
📦 Loaded product data: {product object}
```

### Debugging:
If reviews not appearing:
1. Check console for "Error loading reviews"
2. Go to **Admin Panel** → **Debug** tab
3. Click "Run Tests"
4. Check "Reviews Test" section
5. Verify user has `first_name` and `last_name` in database

---

## 🏦 FIX 3: Admin Panel - Bank Accounts & Transactions

### What Was Fixed:
- AdminBankAccounts component properly loads data
- TransactionMonitor component in place
- Both use correct Supabase queries
- Added debug tools

### How to Test Bank Accounts:

#### Step 1: Add Bank Account as Seller
1. Login as a seller
2. Go to **Seller Dashboard** → **Settings** tab
3. Scroll to "Bank Account for Payouts"
4. Fill in:
   - Bank Name: e.g., "First Bank"
   - Account Number: e.g., "1234567890"
   - Account Name: Your name
   - Bank Code: e.g., "011"
5. Click "Save Bank Account"
6. Should see success message

#### Step 2: View in Admin Panel
1. Logout and login as admin
2. Go to **Admin Panel** → **Bank Accounts** tab
3. **You should see:**
   - ✅ The bank account you just added
   - ✅ Seller information
   - ✅ Account details
   - ✅ Created date

### How to Test Transactions:

#### Step 1: Create a Transaction
1. As a customer, add items to cart
2. Complete checkout
3. Order is created

#### Step 2: View in Admin Panel
1. Login as admin
2. Go to **Admin Panel** → **Transactions** tab
3. **You should see:**
   - ✅ List of transactions
   - ✅ Payment status
   - ✅ Amounts
   - ✅ Seller information

### Debugging:
If bank accounts not showing:
1. Go to **Admin Panel** → **Debug** tab
2. Click "Run Tests"
3. Check "Bank Accounts Test" section
4. If count is 0, repeat Step 1 above

If transactions not showing:
1. Check "Transactions Test" in Debug tab
2. Verify orders exist in database
3. Check console for API errors

---

## 🔧 Debug Tab Usage

The new **Debug** tab in Admin Panel is your best friend!

### How to Use:
1. Go to **Admin Panel**
2. Click **Debug** tab
3. Click **"Run Tests"** button
4. Review all sections:
   - **Products Test**: Check image arrays
   - **Reviews Test**: Check review data
   - **Bank Accounts Test**: Check account data
   - **Transactions Test**: Check transaction data

### What to Look For:
- ✅ Count > 0 means data exists
- ❌ Red "Error" means database issue
- Sample data shows structure

---

## 🚨 Common Issues & Solutions

### Issue 1: Images showing as single image
**Cause**: Images not being uploaded as array
**Solution**: 
- Make sure to select MULTIPLE files (Ctrl+Click)
- Check console for "X image(s) selected"
- If still not working, check database column type (should be JSONB)

### Issue 2: Reviews count stays at 0
**Cause**: Review submission not reloading data
**Solution**:
- Check console for "Error submitting review"
- Verify you're logged in
- Check Debug tab → Reviews Test
- Make sure user has first_name and last_name

### Issue 3: Bank accounts not showing
**Cause**: No accounts added yet
**Solution**:
- Add bank account as seller first (see steps above)
- Click "Refresh" button in Bank Accounts tab
- Check Debug tab

### Issue 4: Transactions not showing
**Cause**: No orders/transactions created
**Solution**:
- Create a test order as customer
- Wait for order to process
- Check Debug tab → Transactions Test

---

## 📊 Console Log Reference

### Product Upload:
```javascript
📤 Product data being sent to database:
  imagesType: "object"         // Must be "object" not "string"
  imagesLength: 3              // Must be > 1 for carousel
  imagesValue: Array(3)        // Actual URLs
```

### Product Load:
```javascript
📦 Loaded product data: {...}
📦 Product images: Array(3)
📦 Images type: "object"
📦 Is array? true
📦 Images length: 3
```

### Review Submit:
```javascript
✅ Loaded reviews: Array(2)
📦 Loaded product data: {...}
```

---

## ✅ Success Checklist

Use this checklist to verify everything is working:

### Images:
- [ ] Can select multiple files during upload
- [ ] See "X image(s) selected" message
- [ ] Console shows imagesLength > 1
- [ ] Product detail shows arrow buttons
- [ ] Thumbnail grid appears
- [ ] Can click thumbnails to change image
- [ ] Image counter shows (e.g., "2 / 5")

### Reviews:
- [ ] Stars are clickable
- [ ] Stars show hover effect
- [ ] Rating shows as "X/5"
- [ ] Can type comment
- [ ] Submit shows success toast
- [ ] Review appears immediately
- [ ] Count updates in tab

### Admin Panel:
- [ ] Bank Accounts tab shows accounts
- [ ] Transactions tab shows transactions
- [ ] Debug tab runs tests
- [ ] Refresh buttons work
- [ ] No console errors

---

## 🆘 Still Having Issues?

If you've followed all steps and something still isn't working:

1. **Check browser console** (F12) for errors
2. **Run Debug tests** in Admin Panel → Debug tab
3. **Check FIXES_APPLIED.md** for technical details
4. **Look for red error messages** in console
5. **Verify Supabase connection** in Admin Panel → System tab

Remember: Most issues are related to:
- Not selecting multiple files (for images)
- Database column types (JSONB vs TEXT)
- Missing user data (first_name, last_name)
- No data added yet (for bank accounts/transactions)
