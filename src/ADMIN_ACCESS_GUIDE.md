# TradePassport Admin Access Guide

## 🚨 Problem: Can't Access Admin Panel

If you're seeing "Access Denied" when trying to access the Admin Panel, follow these steps:

---

## ✅ Solution: 3 Easy Methods

### **Method 1: Use the Admin Diagnostic Tool (Easiest)**

1. **Log in** to your TradePassport account
2. Scroll to the **bottom of any page** (footer)
3. Click **"Admin Diagnostic"** (blue text in the footer)
4. On the diagnostic page, click **"Make Me Admin"** button
5. Click **"Refresh Data"**
6. Click **"Try Admin Panel"**

✅ You should now have admin access!

---

### **Method 2: Run SQL in Supabase (Most Reliable)**

1. Go to your **Supabase Dashboard**
2. Navigate to **SQL Editor**
3. Run this SQL command (replace with YOUR email):

```sql
-- Make yourself admin
UPDATE public.users 
SET is_admin = true
WHERE email = 'your-email@example.com';

-- Verify it worked
SELECT id, email, first_name, last_name, is_admin 
FROM public.users 
WHERE email = 'your-email@example.com';
```

4. You should see `is_admin: true` in the results
5. **Log out and log back in** to your TradePassport account
6. Try accessing the admin panel again

---

### **Method 3: Use the SQL File**

1. Open `/supabase/make-user-admin.sql` in this project
2. Replace `'your-email@example.com'` with your actual email
3. Copy the entire SQL script
4. Go to **Supabase Dashboard** → **SQL Editor**
5. Paste and run the script
6. **Log out and log back in**

---

## 🔍 Debugging Steps

### **Check if you're an admin:**

**Option A: Use Admin Diagnostic Tool**
- Click "Admin Diagnostic" in the footer
- Look at the "Database User Record" section
- Check if `is_admin = TRUE` is shown in green

**Option B: Run SQL Query**
```sql
SELECT id, email, is_admin, is_product_seller, is_book_seller 
FROM public.users 
WHERE email = 'your-email@example.com';
```

### **Common Issues:**

1. **"Access Denied" but SQL shows is_admin = true**
   - Solution: Click "Refresh Data" in Admin Diagnostic
   - OR: Log out and log back in
   - The frontend state needs to refresh

2. **SQL returns no results**
   - Your user doesn't exist in the database
   - Try signing up again or check the email spelling

3. **RLS (Row Level Security) errors**
   - Make sure you ran the main schema SQL first: `/supabase/schema.sql`
   - Then run: `/supabase/storage-and-verification-setup.sql`

---

## 📋 Complete Setup Checklist

If you're setting up TradePassport from scratch:

### **Step 1: Database Setup**
```sql
-- Run in Supabase SQL Editor (in this order):
1. /supabase/schema.sql
2. /supabase/storage-and-verification-setup.sql
3. /supabase/make-user-admin.sql (after editing with your email)
```

### **Step 2: Create Your Account**
1. Go to TradePassport
2. Click "Sign Up"
3. Create your account with the SAME email you used in the SQL

### **Step 3: Verify Admin Access**
1. Click "Admin Diagnostic" in footer
2. Verify `is_admin = TRUE` shows in green
3. Click "Try Admin Panel"
4. You should see the Admin Panel dashboard

---

## 🎯 Accessing the Admin Panel

Once you're an admin, you can access the panel via:

1. **Footer Link**: Scroll to bottom → Click "Admin Panel" (green shield icon)
2. **Direct URL**: Navigate to `/admin` page (click "Try Admin Panel" in diagnostic)
3. **Header**: If logged in as admin, you'll see admin options

---

## 🔐 What the Admin Panel Does

- ✅ Approve/reject pending products
- ✅ View all products (marketplace + digital)
- ✅ Manage homepage content (sliders, promotions)
- ✅ View user statistics
- ✅ Review seller verification documents
- ✅ Promote products

---

## 💡 Pro Tips

1. **Always log out and back in** after changing admin status
2. **Use the diagnostic tool** to verify changes before testing
3. **Check browser console** for any error messages (F12 → Console)
4. **Multiple admins**: You can make multiple users admin by running the SQL for each email

---

## 🆘 Still Having Issues?

If none of these methods work:

1. Open browser console (F12)
2. Go to Admin Diagnostic page
3. Take a screenshot of:
   - The "Auth Context" section
   - The "Database User Record" section
   - Any red error messages
4. Check the console for error messages

### Common Console Errors:

**"Failed to fetch user data"**
- Your database connection isn't working
- Check Supabase credentials in environment

**"Row Level Security policy violation"**
- RLS policies aren't set up correctly
- Re-run `/supabase/schema.sql`

**"User not found"**
- User record doesn't exist in database
- The auto-user-creation trigger might not be working
- Manually create user with SQL or sign up again

---

## 📞 Quick Reference

- **Admin Panel Access**: Footer → "Admin Panel" or `/admin`
- **Diagnostic Tool**: Footer → "Admin Diagnostic" or `/admin-diagnostic`
- **Setup Guide**: Footer → "Setup Admin" or `/admin-setup-guide`

---

## ✨ Success!

Once you see the Admin Panel with tabs for "Product Approval", "Promoted Products", and "Homepage Content", you're all set! 🎉

You can now:
- Approve seller products
- Manage the marketplace
- Configure homepage sliders
- View platform analytics
