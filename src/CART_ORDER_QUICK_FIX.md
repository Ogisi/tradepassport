# ⚡ QUICK FIX - Cart & Order Issues

## 🚨 Your Problems:
1. Cart items stay after logout ❌
2. "null value in column 'order_number'" error when ordering ❌

---

## ✅ THE FIX (1 Minute):

### Run This SQL Script in Supabase:

```sql
-- Copy and paste from: /supabase/FIX_CART_AND_ORDER_NUMBER.sql
-- Click RUN
```

⏱️ **Takes:** ~10 seconds

---

## 🎉 What's Fixed:

### ✅ Cart Persistence
- Logout now clears cart from database
- "Clear Cart" button actually clears database
- Cart won't magically reappear when you login again

### ✅ Order Placement
- Orders auto-generate unique numbers: `TP-20241127-A3F9`
- No more "null value" errors
- Every order gets a unique tracking number

---

## 🧪 Quick Test:

1. **Login** → Add items to cart → **Logout**
2. **Login** again
3. ✅ Cart should be **EMPTY**

4. Add items → Go to **Checkout** → **Place Order**
5. ✅ Should work **without errors**
6. ✅ Order number should appear (e.g., `TP-20241127-B5F2`)

---

## 📱 Frontend Auto-Updated:

These files were automatically fixed for you:
- ✅ `/components/Checkout.tsx` - Generates order numbers
- ✅ `/lib/CartContext.tsx` - Clears database cart
- ✅ `/lib/AuthContext.tsx` - Clears cart on logout

**You don't need to do anything with the frontend code!**

---

## 🔧 What the SQL Script Does:

1. Creates `generate_order_number()` function
2. Sets default order_number to auto-generate
3. Updates all existing NULL order numbers
4. Creates helper functions for cart clearing
5. Fixes RLS policies for cart deletion

**Total time: Less than 1 minute**

---

## ❓ Still Having Issues?

### Cart Still Shows Old Items:
```sql
-- Run this to manually clear your cart:
DELETE FROM cart_items WHERE user_id = 'YOUR_USER_ID';
```

### Order Still Failing:
```sql
-- Check if order_number is set up correctly:
SELECT column_name, column_default, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'orders' AND column_name = 'order_number';

-- Should show: column_default = generate_order_number(), is_nullable = NO
```

---

**That's it! Run the SQL script and everything will work.** 🚀

---

## 📋 Detailed Guide:
For more technical details, see: `/CART_AND_ORDER_FIX_GUIDE.md`
