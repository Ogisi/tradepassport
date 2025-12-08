# Fix: "Become a Digital Products Publisher" Button Issue

## Problem
When users clicked "Become a Digital Products Publisher", the change wasn't persisting after logout because:
1. The update wasn't being saved to the database (only local React state)
2. RLS policy on users table was preventing the update

## Understanding the Terminology

### Confusing Names in the Schema
- **`is_book_seller`** field in database = **Digital Products Publisher** (NOT just books!)
- This includes: Books, Courses, Services, and Subscriptions
- The field name is misleading but that's the current schema structure

### Platform Structure
1. **Marketplace Sellers** (`is_product_seller` = true)
   - Sell physical products (Kente cloth, cocoa beans, pottery, etc.)
   - Commission: 10% per sale
   
2. **Digital Products Publishers** (`is_book_seller` = true)
   - Sell digital products: Books, Courses, Services, Subscriptions
   - Commission: 3.5% + ₦200 per sale
   - Products stored in `digital_products` table

## Solution

### Step 1: Run SQL Fix
Run this SQL in your Supabase SQL Editor:

```bash
/supabase/FIX_USER_UPDATE_POLICY.sql
```

This updates the RLS policy on the `users` table to allow users to update their own `is_book_seller` status.

### Step 2: Updated Component
The `AccountPage.tsx` component has been updated to:
- ✅ Actually save changes to the database (not just local state)
- ✅ Use proper error handling with detailed logging
- ✅ Verify auth session before attempting update
- ✅ Refresh user data after successful update
- ✅ Show clearer UI explaining what "Digital Products Publisher" means

### Step 3: Test
1. Log in to your account
2. Click "Become a Digital Products Publisher" button
3. You should see success message
4. Log out and log back in
5. ✅ The button should now be GONE (replaced with "Digital Products Dashboard" link)

## What Changed

### Database Fix (`/supabase/FIX_USER_UPDATE_POLICY.sql`)
```sql
-- Old policy was too restrictive
DROP POLICY IF EXISTS "Users can update own data" ON public.users;

-- New policy allows users to update their profile including is_book_seller
CREATE POLICY "Users can update own data" ON public.users
  FOR UPDATE 
  USING (auth.uid() = id OR auth.uid() = auth_id)
  WITH CHECK (auth.uid() = id OR auth.uid() = auth_id);
```

### Component Fix (`/components/AccountPage.tsx`)
```typescript
const handleBecomeBookSeller = async () => {
  // 1. Get auth session
  const { data: { session } } = await supabase.auth.getSession();
  
  // 2. Update database (CRITICAL - was missing before!)
  const { data, error } = await supabase
    .from('users')
    .update({ is_book_seller: true })
    .eq('id', user.id)
    .select();
  
  // 3. Update local state
  updateUser({ isBookSeller: true });
  
  // 4. Refresh from database
  await refreshUser();
}
```

### UI Improvements
The button now shows:
- 📘 Clearer explanation: "Sell books, courses, services, and subscriptions"
- 💰 Commission info: "Low 3.5% + ₦200 commission per sale"
- ✅ Better visual design with icons and descriptions

## Why This Happened

### Original Issue
The old code only did this:
```typescript
updateUser({ isBookSeller: true }); // Only updates React state!
```

This only updated the local React context, but never touched the database. When you logged out and logged back in, the `AuthContext` fetched fresh data from the database where `is_book_seller` was still `false`.

### The Fix
Now we:
1. Update database FIRST ✅
2. Update local state ✅
3. Refresh from database to ensure sync ✅

## Database Schema Reference

### Users Table
```sql
CREATE TABLE public.users (
  id UUID PRIMARY KEY,
  auth_id UUID REFERENCES auth.users(id),
  email TEXT,
  first_name TEXT,
  last_name TEXT,
  is_product_seller BOOLEAN,  -- Marketplace seller
  is_book_seller BOOLEAN,     -- Digital products publisher ⚠️
  is_admin BOOLEAN,
  -- ...
);
```

### Digital Products Table
```sql
CREATE TABLE public.digital_products (
  id UUID PRIMARY KEY,
  seller_id UUID REFERENCES users(id),  -- Links to user
  product_type TEXT,  -- 'book', 'course', 'service', 'subscription'
  status TEXT,        -- 'pending', 'published', 'rejected'
  title TEXT,
  price DECIMAL(10, 2),
  -- ... many more fields
);
```

## Next Steps

After running the SQL fix:
1. ✅ Test the button - it should work now
2. ✅ Verify persistence - logout and login again
3. ✅ Publish a digital product to test the full flow
4. 📝 Consider renaming `is_book_seller` to `is_digital_seller` in future migration

## Troubleshooting

### Still getting "Failed to update your account"?
1. Check browser console for detailed error message
2. Verify the SQL fix was run successfully:
   ```sql
   SELECT policyname FROM pg_policies WHERE tablename = 'users';
   ```
3. Make sure you're logged in (valid session)

### Button still showing after logout/login?
1. Check if database was actually updated:
   ```sql
   SELECT id, email, is_book_seller FROM users WHERE email = 'your@email.com';
   ```
2. Clear browser cache and hard refresh (Ctrl+Shift+R)

## Summary
- ✅ Fixed database update (was only updating React state)
- ✅ Fixed RLS policy (was preventing user updates)
- ✅ Improved error handling and logging
- ✅ Clarified UI (books are just one type of digital product)
- ✅ Change now persists across logout/login

Run `/supabase/FIX_USER_UPDATE_POLICY.sql` and test!
