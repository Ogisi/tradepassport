# Supabase Row-Level Security (RLS) Setup Guide

## Digital Products Table RLS Policy

The error you encountered ("new row violates row-level security policy for table 'digital_products'") occurs because Supabase's RLS policies control who can insert, update, or delete data in your tables.

### Required RLS Policy for Digital Products

To allow verified sellers to upload digital products, you need to set up the following RLS policy in your Supabase dashboard:

#### 1. Navigate to Supabase Dashboard
- Go to your project's Table Editor
- Select the `digital_products` table
- Click on "RLS" or "Policies" tab

#### 2. Create INSERT Policy

**Policy Name:** `Verified sellers can insert digital products`

**Policy Definition (SQL):**
```sql
CREATE POLICY "Verified sellers can insert digital products"
ON digital_products
FOR INSERT
WITH CHECK (
  auth.uid() = publisher_id AND
  EXISTS (
    SELECT 1 FROM seller_profiles
    WHERE seller_profiles.user_id = auth.uid()
    AND seller_profiles.verification_status = 'verified'
  )
);
```

**What this does:**
- Checks that the authenticated user is the publisher (auth.uid() = publisher_id)
- Verifies that the user has a seller profile with status 'verified'
- Only allows inserts when both conditions are true

#### 3. Create SELECT Policy

**Policy Name:** `Users can view their own products and admins can view all`

**Policy Definition (SQL):**
```sql
CREATE POLICY "Users can view their own products"
ON digital_products
FOR SELECT
USING (
  auth.uid() = publisher_id OR
  status = 'approved' OR
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.is_admin = true
  )
);
```

#### 4. Create UPDATE Policy

**Policy Name:** `Sellers can update their own products`

**Policy Definition (SQL):**
```sql
CREATE POLICY "Sellers can update their own products"
ON digital_products
FOR UPDATE
USING (auth.uid() = publisher_id)
WITH CHECK (auth.uid() = publisher_id);
```

#### 5. Create DELETE Policy

**Policy Name:** `Sellers can delete their own products`

**Policy Definition (SQL):**
```sql
CREATE POLICY "Sellers can delete their own products"
ON digital_products
FOR DELETE
USING (auth.uid() = publisher_id);
```

## Testing the Setup

After creating these policies:

1. **Test as Unverified Seller:**
   - Should receive error message: "You must complete seller verification"
   
2. **Test as Verified Seller:**
   - Should be able to upload digital products successfully
   
3. **Test as Regular User:**
   - Can view approved products only
   - Cannot upload products

## Troubleshooting

### If uploads still fail:

1. **Check Authentication:**
   - Make sure user is logged in
   - Verify auth token is being sent with requests
   
2. **Check seller_profiles table:**
   ```sql
   SELECT user_id, verification_status 
   FROM seller_profiles 
   WHERE user_id = 'YOUR_USER_ID';
   ```
   
3. **Check RLS is enabled:**
   - In Supabase dashboard, verify RLS is enabled for digital_products table
   
4. **Check policy order:**
   - Policies are evaluated in order
   - Make sure INSERT policy comes before restrictive policies

## Additional Security Considerations

### Prevent Status Manipulation

Add this policy to prevent users from setting their products to 'approved' directly:

```sql
CREATE POLICY "Sellers cannot approve their own products"
ON digital_products
FOR UPDATE
USING (auth.uid() = publisher_id)
WITH CHECK (
  auth.uid() = publisher_id AND
  (status = OLD.status OR status = 'pending')
);
```

### Admin Override

To allow admins to manage any product:

```sql
CREATE POLICY "Admins can manage all products"
ON digital_products
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.is_admin = true
  )
);
```

## Database Schema Requirements

Make sure your tables have the correct structure:

### seller_profiles table
```sql
CREATE TABLE seller_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  verification_status TEXT CHECK (verification_status IN ('pending', 'verified', 'rejected')) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### digital_products table
```sql
CREATE TABLE digital_products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  publisher_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  product_type TEXT,
  status TEXT CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
  title TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ...
);
```

**Important Note:** The `digital_products` table uses `publisher_id` (not `seller_id`) to reference the user who created the product. This naming convention reflects that digital product creators are "publishers" of books, courses, etc.

## Summary

The fix I implemented in the code:
1. ✅ Checks seller verification status before upload
2. ✅ Provides clear error messages for each verification state
3. ✅ Guides users to complete verification if needed
4. ✅ Handles RLS policy errors gracefully

The Supabase configuration you need:
1. Create RLS policies as shown above
2. Ensure seller_profiles table tracks verification status
3. Test with different user roles to verify security

---

**Note:** After applying these policies, make sure to test the entire flow:
- Unverified seller → should see verification prompt
- Pending seller → should see "waiting for approval" message  
- Verified seller → should be able to upload successfully