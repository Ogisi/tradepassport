# Quick Admin Panel Fix ⚡

## The Problem
❌ Admin Panel shows "Access Denied"  
❌ Can't see products  
❌ Need admin user in database

## The Solution (2 Minutes)

### Step 1: Go to Admin Setup
Navigate to: **`?page=admin-setup`**

### Step 2: Disable Email Confirmations (Important!)
1. Open Supabase Dashboard
2. Go to **Authentication → Providers → Email**
3. **Turn OFF** "Confirm email"
4. **Turn ON** "Enable email provider"
5. Click **Save**

### Step 3: Create Admin User
1. Click "Create New Admin User"
2. Fill in:
   - First Name: `Admin`
   - Last Name: `User`
   - Email: `admin@tradepassport.com`
   - Password: `admin123` (min 6 chars)
3. Click "Create Admin User"
4. Wait for success message

### Step 4: Login
1. Go to **`?page=login`**
2. Sign in with:
   - Email: `admin@tradepassport.com`
   - Password: `admin123`

### Step 5: Access Admin Panel
Navigate to: **`?page=admin`**

✅ **You're now an admin!**

---

## Alternative: Make Existing User Admin

Already have an account? Use the SQL method:

1. Go to Supabase → SQL Editor
2. Run this query:
```sql
UPDATE users 
SET "isAdmin" = true 
WHERE email = 'your-email@example.com';
```
3. Sign out and sign in again
4. Navigate to `?page=admin`

---

## Troubleshooting

### "Failed to create admin user"
- ✅ Did you disable email confirmations?
- ✅ Is your Supabase project ID correct in `/utils/supabase/info.tsx`?
- ✅ Did you run the schema.sql file?

### "Can't see products"
- Products need to have `status = 'pending'` to appear
- Try creating a test product from the seller dashboard
- Check database diagnostic: `?page=db-diagnostic`

### Still having issues?
1. Run database diagnostic: `?page=db-diagnostic`
2. Check browser console for errors
3. Verify Supabase connection in project settings

---

## What's Next?

After setting up your admin account:

- ✅ Access Admin Panel at `?page=admin`
- ✅ Approve/reject pending products
- ✅ Create test products from seller dashboard
- ✅ Test the full product approval workflow

## Key URLs

- Admin Setup: `?page=admin-setup`
- Admin Panel: `?page=admin`
- Database Diagnostic: `?page=db-diagnostic`
- Login: `?page=login`
- Seller Dashboard: `?page=dashboard`

---

**Made with ❤️ for TradePassport**
