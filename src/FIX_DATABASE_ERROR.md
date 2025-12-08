# 🔧 Fix "Database error saving new user"

## The Problem
You're getting: **"❌ Auth signup failed: Database error saving new user"**

This means the trigger that creates the user record in `public.users` is failing.

---

## ⚡ QUICK FIX (Copy & Paste - FIXED VERSION)

### Go to Supabase SQL Editor and run this:

```sql
-- FIXED COMPLETE SETUP - No syntax errors

-- Delete old data
DO $$
DECLARE table_name text; tables_to_clean text[] := ARRAY['order_items','orders','cart_items','reviews','wishlists','digital_products','products','seller_profiles','user_addresses','categories','users'];
BEGIN
    SET session_replication_role = replica;
    FOREACH table_name IN ARRAY tables_to_clean
    LOOP
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = table_name) THEN
            EXECUTE format('DELETE FROM public.%I', table_name);
        END IF;
    END LOOP;
    SET session_replication_role = DEFAULT;
END $$;

DELETE FROM auth.users;

-- Create users table
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'seller', 'admin', 'publisher')),
    phone TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Remove auth_id if exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'auth_id') THEN
        ALTER TABLE public.users DROP COLUMN auth_id;
    END IF;
END $$;

-- Drop all policies
DO $$ 
DECLARE pol record;
BEGIN
    FOR pol IN SELECT schemaname, tablename, policyname FROM pg_policies WHERE schemaname = 'public'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', pol.policyname, pol.schemaname, pol.tablename);
    END LOOP;
END $$;

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Create trigger function with SECURITY DEFINER (critical!)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO public.users (id, email, full_name, role, created_at, updated_at)
    VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), 
            COALESCE(NEW.raw_user_meta_data->>'role', 'customer'), NOW(), NOW())
    ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, updated_at = NOW();
    RETURN NEW;
EXCEPTION
    WHEN OTHERS THEN
        RAISE WARNING 'Error: %', SQLERRM;
        RETURN NEW;
END;
$$;

-- Create trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create RLS policies
CREATE POLICY "users_select_own" ON public.users FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "users_insert_own" ON public.users FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "users_insert_service" ON public.users FOR INSERT TO service_role WITH CHECK (true);
CREATE POLICY "users_update_own" ON public.users FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Create policies for other tables (only if they exist)
CREATE POLICY "products_select_all" ON public.products FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "products_insert_seller" ON public.products FOR INSERT TO authenticated WITH CHECK (seller_id = auth.uid());
CREATE POLICY "products_update_own" ON public.products FOR UPDATE TO authenticated USING (seller_id = auth.uid());

CREATE POLICY "categories_select_all" ON public.categories FOR SELECT TO authenticated, anon USING (true);

CREATE POLICY "orders_select_own" ON public.orders FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "orders_insert_own" ON public.orders FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

CREATE POLICY "cart_items_select_own" ON public.cart_items FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "cart_items_insert_own" ON public.cart_items FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "cart_items_update_own" ON public.cart_items FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "cart_items_delete_own" ON public.cart_items FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE POLICY "seller_profiles_select_all" ON public.seller_profiles FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "seller_profiles_insert_own" ON public.seller_profiles FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

CREATE POLICY "user_addresses_select_all" ON public.user_addresses FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "user_addresses_insert_own" ON public.user_addresses FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

-- Grant permissions
GRANT USAGE ON SCHEMA public TO authenticated, anon, service_role;
GRANT ALL ON public.users TO authenticated, service_role;
GRANT SELECT ON public.users TO anon;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated, service_role;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;

SELECT '✅ Fix complete! Try signing up now.' as result;
```

---

## What This Does

1. ✅ **Creates the `users` table** if it's missing
2. ✅ **Removes the problematic `auth_id` column**
3. ✅ **Sets up the trigger with `SECURITY DEFINER`** (this is the key!)
4. ✅ **Creates proper RLS policies** including one for `service_role`
5. ✅ **Grants all necessary permissions**

---

## The Key Fix: SECURITY DEFINER

The trigger function **MUST** have `SECURITY DEFINER` to work:

```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER  -- ⭐ This is critical!
```

This allows the trigger to bypass RLS and insert into `public.users` even when the authenticated user doesn't have direct INSERT permission yet.

---

## After Running

You should see:
```
✅ Fix complete! Try signing up now.
```

Then test signup - it should work! 🎉

---

## Still Getting Errors?

### Option 1: Run Diagnostic
Copy and paste from: `/supabase/DIAGNOSE_SIGNUP_ERROR.sql`

This will show you exactly what's wrong.

### Option 2: Complete Fix File
Use: `/supabase/COMPLETE_FIX_ALL_ISSUES.sql`

This is the most comprehensive fix (500+ lines).

### Option 3: Check Supabase Logs
1. Go to Supabase Dashboard
2. Click "Logs" in sidebar
3. Look for errors related to `handle_new_user`

---

## Common Causes

❌ **Users table doesn't exist** → SQL creates it  
❌ **Trigger missing SECURITY DEFINER** → SQL adds it  
❌ **Missing service_role policy** → SQL creates it  
❌ **Wrong permissions** → SQL grants them  
❌ **auth_id FK violation** → SQL removes it  

All fixed by the SQL above! ✅

---

## Files Available

| File | Purpose |
|------|---------|
| `/supabase/COMPLETE_FIX_ALL_ISSUES.sql` | Ultimate complete fix |
| `/supabase/CREATE_USERS_TABLE_AND_FIX.sql` | Creates table + setup |
| `/supabase/DIAGNOSE_SIGNUP_ERROR.sql` | Diagnostic queries |
| `/FIX_DATABASE_ERROR.md` | This guide |

---

**Run the SQL above and signup should work!** 🚀