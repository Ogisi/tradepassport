# Admin Panel Database Connection Fix Guide

## The Problem

You're seeing "Failed to connect to database. Please ensure Supabase is properly configured." in the Admin Panel.

## Quick Diagnostic

**Visit this URL to run automated diagnostics:**
```
?page=db-diagnostic
```

This will test:
1. Supabase configuration (Project ID, API Key)
2. REST API endpoint connectivity
3. Products table accessibility
4. Pending products query
5. Users table and admin user status

## Common Issues & Solutions

### Issue 1: Tables Don't Exist

**Symptom:** Diagnostic shows "relation 'products' does not exist"

**Solution:**
1. Go to your Supabase Dashboard
2. Click on "SQL Editor" in the left sidebar
3. Click "New Query"
4. Copy and paste the entire contents of `/supabase/schema.sql`
5. Click "Run" to execute the SQL
6. Refresh the admin panel

### Issue 2: No Admin Users

**Symptom:** Diagnostic shows "Admin Users: 0"

**Solution A - Update Existing User:**
1. Go to Supabase Dashboard → SQL Editor
2. Run this query (replace with your email):
```sql
UPDATE public.users 
SET is_admin = true 
WHERE email = 'your-email@example.com';
```

**Solution B - Create New Admin User:**
1. Go to Supabase Dashboard → SQL Editor
2. Run this query:
```sql
INSERT INTO public.users (email, first_name, last_name, is_admin, is_product_seller)
VALUES ('admin@tradepassport.com', 'Admin', 'User', true, true);
```

### Issue 3: Row Level Security (RLS) Blocking Access

**Symptom:** You can see the tables but get empty results or permission errors

**Solution - Temporarily Disable RLS for Testing:**
1. Go to Supabase Dashboard → SQL Editor
2. Run this to check RLS policies:
```sql
SELECT schemaname, tablename, policyname 
FROM pg_policies 
WHERE schemaname = 'public';
```

3. If you need to disable RLS temporarily (NOT recommended for production):
```sql
ALTER TABLE public.products DISABLE ROW LEVEL SECURITY;
```

4. Or update the admin policy to be more permissive:
```sql
-- Drop existing admin policy
DROP POLICY IF EXISTS "Admins can manage all products" ON public.products;

-- Create new permissive admin policy
CREATE POLICY "Admins can manage all products" ON public.products
  FOR ALL 
  USING (true)  -- Allow read for all
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.users WHERE auth_id = auth.uid() AND is_admin = true
  ));
```

### Issue 4: Authentication Not Working

**Symptom:** User is logged in to the app but database queries fail

**Solution:**
The issue is that the app's authentication system doesn't sync with Supabase Auth.

**Option A - Use Service Role Key (for admin panel only):**
1. Go to Supabase Dashboard → Settings → API
2. Copy the `service_role` key (⚠️ NEVER expose this publicly!)
3. Update `/utils/supabase/info.tsx`:
```typescript
// Add a separate service role key for admin operations
export const serviceRoleKey = 'your-service-role-key-here';
```

4. Update `/lib/supabaseClient.ts` to use service role for admin queries

**Option B - Simplify RLS Policies:**
Make products table publicly readable for pending status:
```sql
CREATE POLICY "Anyone can read pending products" ON public.products
  FOR SELECT 
  USING (status = 'pending');
```

### Issue 5: Project ID or API Key Wrong

**Symptom:** Diagnostic shows "Project ID: ❌ Missing" or REST endpoint unreachable

**Solution:**
1. Go to Supabase Dashboard → Settings → API
2. Copy your Project URL (it will be like `https://xxxxx.supabase.co`)
3. Extract the project ID (the `xxxxx` part)
4. Copy your `anon` public API key
5. Update `/utils/supabase/info.tsx`:
```typescript
export const projectId = 'your-project-id';
export const publicAnonKey = 'your-anon-public-key';
```

## Step-by-Step Fix Process

### Step 1: Run Diagnostics
1. Navigate to `?page=db-diagnostic`
2. Click "Run Diagnostics"
3. Review all test results

### Step 2: Fix Configuration Issues
- If Project ID is missing → Update `/utils/supabase/info.tsx`
- If API Key is missing → Update `/utils/supabase/info.tsx`

### Step 3: Fix Database Issues
- If tables don't exist → Run `/supabase/schema.sql` in Supabase SQL Editor
- If no admin users → Create admin user with SQL query above

### Step 4: Fix Permission Issues
- If RLS is blocking → Adjust RLS policies or use service role key
- If auth not syncing → Use public read policies for pending products

### Step 5: Test Again
1. Go back to Admin Panel (`?page=admin`)
2. Click "Refresh" button
3. You should now see pending products (if any exist)

## Creating Test Pending Products

If your database is working but you have no pending products to test with:

```sql
INSERT INTO public.products (
  product_type, 
  status, 
  name, 
  description, 
  price, 
  category, 
  seller_name,
  location,
  image
) VALUES 
(
  'marketplace',
  'pending',
  'Test Kente Cloth',
  'This is a test product for admin approval',
  89.99,
  'Fashion',
  'Test Seller',
  'Ghana',
  'https://images.unsplash.com/photo-1758188408858-0f5389c35f50?w=400'
);
```

## Quick URLs

- **Database Diagnostic:** `?page=db-diagnostic`
- **Admin Panel:** `?page=admin`
- **Quick Fix Panel:** `?page=quick-fix`

## Still Having Issues?

If none of these solutions work, check:

1. **Browser Console:** Open DevTools (F12) → Console tab
2. **Network Tab:** Check if requests to Supabase are failing
3. **Supabase Logs:** Dashboard → Logs → Check for errors
4. **Check RLS Policies:** Dashboard → Authentication → Policies

## Common Error Messages

| Error | Likely Cause | Solution |
|-------|-------------|----------|
| "Failed to fetch" | Network/CORS issue | Check Supabase project is active |
| "relation does not exist" | Tables not created | Run schema.sql |
| "HTTP 401" | Auth issue | Check API key, create admin user |
| "HTTP 403" | Permission denied | Adjust RLS policies |
| "[]" (empty array) | No pending products OR RLS blocking | Create test product or fix RLS |

## Recommended Approach

For the fastest fix:

1. **Run the diagnostic tool first** (`?page=db-diagnostic`)
2. **Follow the recommendations** shown at the bottom of the diagnostic results
3. **Start with the simplest solutions** (create admin user, run schema)
4. **Only modify RLS if necessary** (and document what you changed)

---

**Need more help?** Check the browser console for detailed error messages.
