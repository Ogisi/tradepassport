# Admin User Setup Guide

## Why Can't You Access the Admin Panel?

The Admin Panel requires a user account with `isAdmin = true` in the database. **You haven't created an admin user yet!**

## Quick Solution ⚡

**Go to:** `?page=admin-setup`

This will open the Admin User Setup wizard with step-by-step instructions.

## How to Create Your First Admin User

### Option 1: Automatic Setup (Recommended) ⭐

1. Navigate to `?page=admin-setup`
2. Click **"Create New Admin User"**
3. Fill in the form:
   - First Name
   - Last Name  
   - Email (e.g., `admin@tradepassport.com`)
   - Password (minimum 6 characters)
4. Click **"Create Admin User"**
5. Log out and log in with your new admin credentials
6. Navigate to `?page=admin` - you now have full access!

### Option 2: Make Existing User Admin

If you already have a user account:

1. Navigate to `?page=admin-setup`
2. Click **"Make Existing User Admin"**
3. Get your User ID from:
   - Supabase Dashboard → Authentication → Users
   - Copy your UUID (e.g., `123e4567-e89b-12d3-a456-426614174000`)
4. Paste it in the form
5. Click **"Grant Admin Privileges"**
6. Refresh and navigate to `?page=admin`

### Option 3: Run SQL Directly

In your Supabase SQL Editor, run:

```sql
-- If you know your user ID:
UPDATE users SET "isAdmin" = true WHERE id = 'YOUR_USER_ID_HERE';

-- Or to make the first user admin:
UPDATE users SET "isAdmin" = true WHERE email = 'your-email@example.com';
```

## After Setup

Once you have an admin user:

✅ Access the Admin Panel at `?page=admin`  
✅ Approve or reject pending products  
✅ Manage backend and database  
✅ View all products awaiting approval  

## Common Issues

### "Failed to create admin user"
- **Disable email confirmations** in Supabase for testing:
  - Go to Supabase Dashboard → Authentication → Providers → Email
  - Turn OFF "Confirm email"
  - Turn ON "Enable email provider"
- Check that your Supabase project is properly configured
- Verify your Supabase credentials in `/utils/supabase/info.tsx`

### "Can't see products in Admin Panel"
- Make sure you've logged in with an admin account
- Products must have `status = 'pending'` to show in the approval queue
- Check the Database Diagnostic tool at `?page=db-diagnostic`

### "Access Denied"
- Your user account needs `isAdmin = true` in the database
- Sign out and sign in again after granting admin privileges
- Clear your browser's localStorage if issues persist

## Database Schema

Your users table should have these fields for admin access:

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email TEXT NOT NULL,
  "firstName" TEXT,
  "lastName" TEXT,
  "isAdmin" BOOLEAN DEFAULT false,
  "isSeller" BOOLEAN DEFAULT false,
  "isProductSeller" BOOLEAN DEFAULT false,
  "isBookSeller" BOOLEAN DEFAULT false,
  -- other fields...
);
```

## Next Steps

After creating your admin user:

1. **Test the Admin Panel**: Navigate to `?page=admin`
2. **Create Test Products**: Go to seller dashboard and create some products
3. **Approve Products**: Products start as "pending" and need admin approval
4. **Configure RLS**: Ensure Row Level Security policies allow admin access

## Need Help?

- Database connection issues? Use `?page=db-diagnostic`
- Product approval not working? Check Supabase logs
- Can't sign up? Check Authentication settings in Supabase dashboard
