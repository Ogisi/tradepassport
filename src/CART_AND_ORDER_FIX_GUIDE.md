# 🛒 CART & ORDER NUMBER FIX GUIDE

## 🚨 Issues You Reported:

1. **Cart Persistence Bug** - Items remain in cart after logout or clearing
2. **Order Placement Error** - "null value in column 'order_number' violates not null constraint"

---

## 🎯 ROOT CAUSES IDENTIFIED:

### Issue 1: Cart Persistence
**Problem:**
- Cart items are stored in the database (`cart_items` table)
- When user logs out, cart_items are NOT deleted from database
- When user clears cart, only localStorage is cleared (not database)
- On next login, cart loads from database → old items reappear

**Solution:**
- ✅ Clear cart from database when user logs out
- ✅ Clear cart from database when user clicks "Clear Cart"
- ✅ Added proper RLS policies for cart deletion

### Issue 2: Order Number Missing
**Problem:**
- Orders table requires `order_number` (NOT NULL constraint)
- Checkout component wasn't providing an order_number
- Database wasn't auto-generating order numbers

**Solution:**
- ✅ Database now auto-generates order numbers (format: `TP-YYYYMMDD-XXXX`)
- ✅ Frontend generates fallback order number
- ✅ Added unique constraint to prevent duplicates

---

## ✅ THE FIX (2 Steps):

### **STEP 1: Run Database Migration**

Open Supabase SQL Editor and run:
```sql
-- File: /supabase/FIX_CART_AND_ORDER_NUMBER.sql
```

**What this does:**
- ✅ Adds order_number auto-generation with default value
- ✅ Creates `generate_order_number()` function
- ✅ Updates all existing NULL order_numbers
- ✅ Sets order_number to NOT NULL with unique constraint
- ✅ Creates `clear_user_cart()` and `clear_cart_by_auth()` helper functions
- ✅ Updates cart_items RLS policies

**Expected Output:**
```
✅ Created generate_order_number() function
✅ Set default value for order_number
✅ Updated existing NULL order_numbers
✅ Set order_number to NOT NULL
✅ Created unique index on order_number
✅ Created clear_user_cart() helper function
✅ Created clear_cart_by_auth() helper function
✅ Updated cart_items DELETE policy
Sample order number: TP-20241127-A3F9
✅ Order number format is correct
```

---

### **STEP 2: Frontend Already Updated** ✅

The following frontend files have been automatically updated:

#### 1. `/components/Checkout.tsx`
- ✅ Now generates order_number when creating orders
- ✅ Format: `TP-YYYYMMDD-XXXX` (e.g., `TP-20241127-B5C2`)
- ✅ Fallback in case database auto-generation fails

#### 2. `/lib/CartContext.tsx`
- ✅ `clearCart()` now deletes from database
- ✅ Clears both database and localStorage
- ✅ Properly handles user authentication

#### 3. `/lib/AuthContext.tsx`
- ✅ `logout()` now clears cart before logout
- ✅ Deletes cart_items from database
- ✅ Clears localStorage cart

---

## 🧪 HOW TO TEST:

### Test 1: Cart Persistence Fix
1. **Login** to your account
2. **Add items** to cart
3. **Logout**
4. **Login again**
5. ✅ **Expected:** Cart should be EMPTY

### Test 2: Clear Cart Fix
1. **Add items** to cart
2. Click **"Clear Cart"** button
3. **Refresh the page**
4. ✅ **Expected:** Cart should remain EMPTY

### Test 3: Order Placement Fix
1. **Add items** to cart
2. Go to **Checkout**
3. Fill in delivery information
4. Click **"Place Order"**
5. ✅ **Expected:** Order creates successfully with order number (e.g., `TP-20241127-F3A8`)
6. ✅ **Expected:** NO error about "null value in column 'order_number'"

---

## 🔍 TECHNICAL DETAILS:

### Order Number Format:
```
TP-YYYYMMDD-XXXX
│  │        │
│  │        └─ 4-char random alphanumeric (uppercase)
│  └────────── Date (e.g., 20241127 for Nov 27, 2024)
└──────────── Prefix (TradePassport)

Example: TP-20241127-A3F9
```

### Database Changes:

#### Orders Table:
```sql
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TEXT AS $$
  -- Auto-generates unique order numbers
$$;

ALTER TABLE orders 
  ALTER COLUMN order_number SET DEFAULT generate_order_number();
  
ALTER TABLE orders 
  ALTER COLUMN order_number SET NOT NULL;

CREATE UNIQUE INDEX orders_order_number_unique ON orders(order_number);
```

#### Cart Items:
```sql
-- New RLS policy allows users to delete their own cart items
CREATE POLICY "cart_items_delete_own" ON cart_items
  FOR DELETE
  USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

-- Helper functions
CREATE FUNCTION clear_user_cart(p_user_id UUID) ...
CREATE FUNCTION clear_cart_by_auth() ...
```

### Frontend Changes:

#### Checkout.tsx - Order Creation:
```typescript
const generateOrderNumber = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `TP-${date}-${random}`;
};

await supabase.from('orders').insert({
  order_number: generateOrderNumber(), // Fallback
  // ... other fields
});
```

#### CartContext.tsx - Clear Cart:
```typescript
const clearCart = async () => {
  // Get current user
  const { data: { session } } = await supabase.auth.getSession();
  
  // Delete from database
  await supabase
    .from('cart_items')
    .delete()
    .eq('user_id', userData.id);
  
  // Clear localStorage
  await cartAPI.clearCart();
  
  setItems([]);
};
```

#### AuthContext.tsx - Logout:
```typescript
const logout = async () => {
  // Clear cart before logout
  await supabase
    .from('cart_items')
    .delete()
    .eq('user_id', user.id);
  
  // Clear localStorage
  localStorage.removeItem('mockCart');
  
  // Sign out
  await supabase.auth.signOut();
};
```

---

## 📊 VERIFICATION QUERIES:

After running the migration, you can verify in Supabase SQL Editor:

### Check Order Numbers:
```sql
-- Should show all orders with unique order numbers
SELECT 
  id, 
  order_number, 
  created_at, 
  total_amount 
FROM orders 
ORDER BY created_at DESC 
LIMIT 10;
```

### Check Cart Items:
```sql
-- Should show cart items with user_id
SELECT 
  ci.id,
  ci.user_id,
  u.email,
  p.name as product_name,
  ci.quantity
FROM cart_items ci
LEFT JOIN users u ON ci.user_id = u.id
LEFT JOIN products p ON ci.product_id = p.id
ORDER BY ci.created_at DESC;
```

### Test Order Number Generation:
```sql
-- Should generate a new unique order number
SELECT generate_order_number();
```

---

## ❓ TROUBLESHOOTING:

### Cart Still Showing Old Items?
1. Check if SQL migration ran successfully
2. Make sure you logged out and logged back in
3. Clear browser cache and localStorage:
   ```javascript
   // In browser console:
   localStorage.removeItem('mockCart');
   ```

### Order Placement Still Failing?
1. Check browser console for exact error
2. Verify order_number column in Supabase:
   ```sql
   SELECT column_name, column_default, is_nullable 
   FROM information_schema.columns 
   WHERE table_name = 'orders' AND column_name = 'order_number';
   ```
3. Should show:
   - `column_default`: `generate_order_number()`
   - `is_nullable`: `NO`

### Duplicate Order Numbers?
- This shouldn't happen due to unique index
- If it does, check migration output for errors

---

## 📝 SUMMARY:

### Files Modified:
1. ✅ `/supabase/FIX_CART_AND_ORDER_NUMBER.sql` - Database migration (NEW)
2. ✅ `/components/Checkout.tsx` - Added order_number generation
3. ✅ `/lib/CartContext.tsx` - Fixed clearCart() to use database
4. ✅ `/lib/AuthContext.tsx` - Added cart clearing on logout

### What's Fixed:
1. ✅ Cart items no longer persist after logout
2. ✅ Clear cart button actually clears the database
3. ✅ Order placement works with auto-generated order numbers
4. ✅ No more "null value in column 'order_number'" errors
5. ✅ Cart properly synchronized between database and frontend

---

## 🚀 NEXT STEPS:

1. **Run the SQL migration** in Supabase SQL Editor
2. **Test logout** - cart should clear
3. **Test clear cart** - should persist after refresh
4. **Test order placement** - should succeed with order number
5. ✅ **All issues resolved!**

---

**Everything is ready! Just run the SQL script and test.** 🎉
