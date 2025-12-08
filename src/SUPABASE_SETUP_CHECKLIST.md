# 📋 Supabase Setup Checklist for TradePassport

This checklist will guide you through setting up your Supabase backend for the TradePassport platform.

---

## ✅ Setup Steps

### 1️⃣ Storage Buckets Setup

**Status:** ⬜ Not Started / 🟡 In Progress / ✅ Complete

Create all required storage buckets for file uploads:

- ⬜ `verification-documents` - Seller ID and utility bill uploads
- ⬜ `product-images` - Marketplace product photos
- ⬜ `digital-products-covers` - Digital product cover images
- ⬜ `digital-products-files` - eBooks, PDFs for download
- ⬜ `course-videos` - Video course content
- ⬜ `homepage-sliders` - Homepage banner images
- ⬜ `avatars` - User profile pictures

**📖 Guide:** See [SUPABASE_STORAGE_SETUP.md](./SUPABASE_STORAGE_SETUP.md)

**⚡ Quick Setup (SQL):**
```sql
-- Copy and paste this into Supabase SQL Editor
INSERT INTO storage.buckets (id, name, public) VALUES
  ('verification-documents', 'verification-documents', true),
  ('product-images', 'product-images', true),
  ('digital-products-covers', 'digital-products-covers', true),
  ('digital-products-files', 'digital-products-files', false),
  ('course-videos', 'course-videos', false),
  ('homepage-sliders', 'homepage-sliders', true),
  ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;
```

---

### 2️⃣ Row Level Security (RLS) Policies

**Status:** ⬜ Not Started / 🟡 In Progress / ✅ Complete

#### Database Tables:

- ⬜ `seller_verification_documents` - RLS policies for verification docs
- ⬜ `seller_profiles` - RLS policies for seller profiles
- ⬜ `products` - RLS policies for product management
- ⬜ `orders` - RLS policies for order access
- ⬜ `digital_products` - RLS policies for digital products

**📖 Guide:** See [SUPABASE_RLS_SETUP.md](./SUPABASE_RLS_SETUP.md)

**⚡ Quick Setup (SQL):**

```sql
-- 1. seller_verification_documents RLS
ALTER TABLE seller_verification_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own verification docs"
ON seller_verification_documents FOR INSERT TO authenticated
WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can view own docs, admins all"
ON seller_verification_documents FOR SELECT TO authenticated
USING (
  auth.uid()::text = user_id 
  OR auth.uid()::text IN (SELECT id FROM users WHERE is_admin = true)
);

CREATE POLICY "Admins can update verification docs"
ON seller_verification_documents FOR UPDATE TO authenticated
USING (auth.uid()::text IN (SELECT id FROM users WHERE is_admin = true))
WITH CHECK (auth.uid()::text IN (SELECT id FROM users WHERE is_admin = true));

-- 2. seller_profiles RLS
ALTER TABLE seller_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own seller profile"
ON seller_profiles FOR ALL TO authenticated
USING (auth.uid()::text = user_id)
WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Admins can manage all seller profiles"
ON seller_profiles FOR ALL TO authenticated
USING (auth.uid()::text IN (SELECT id FROM users WHERE is_admin = true))
WITH CHECK (auth.uid()::text IN (SELECT id FROM users WHERE is_admin = true));
```

---

### 3️⃣ Storage Policies (Optional but Recommended)

**Status:** ⬜ Not Started / 🟡 In Progress / ✅ Complete

Add storage access policies for better security:

- ⬜ Upload policies for authenticated users
- ⬜ View policies for public/purchased content
- ⬜ Delete policies for file owners

**📖 Guide:** See [SUPABASE_STORAGE_SETUP.md](./SUPABASE_STORAGE_SETUP.md) → Storage Policies section

---

### 4️⃣ Test & Verify

**Status:** ⬜ Not Started / 🟡 In Progress / ✅ Complete

Test all features to ensure everything works:

- ⬜ **Seller Verification Upload**
  - Go to Seller Dashboard
  - Upload ID document and utility bill
  - Check if files appear in `verification-documents` bucket
  
- ⬜ **Admin Document Review**
  - Login as admin
  - Go to Admin Panel → Verifications tab
  - Click "View in New Tab" on a verification document
  - Should open document successfully (not 404 error)

- ⬜ **Product Image Upload**
  - Create a new product
  - Upload product images
  - Verify images appear correctly

- ⬜ **Profile Picture Upload**
  - Update user profile
  - Upload avatar
  - Check if image displays correctly

**🔧 Built-in Diagnostic Tool:**
- Go to **Admin Panel → System Tab**
- Click **"Run RLS Diagnostics"**
- This will test all database permissions

---

## 🚨 Common Errors & Solutions

### Error: "Bucket not found"

**Symptoms:** When viewing verification documents, you see `{"statusCode":"404","error":"Bucket not found"}`

**Solution:** 
1. The `verification-documents` bucket doesn't exist
2. Run the SQL script in Step 1️⃣ above
3. Or manually create the bucket in Supabase Dashboard → Storage

---

### Error: "null value in column 'storage_path' violates not-null constraint"

**Symptoms:** Upload fails with database constraint error

**Solution:** 
1. ✅ Fixed in latest code update
2. The app now saves both `document_url` and `storage_path`
3. Pull the latest code changes

---

### Error: "new row violates row-level security policy"

**Symptoms:** 403 error when uploading documents

**Solution:**
1. RLS policies are not set up
2. Run the SQL script in Step 2️⃣ above
3. Or use the RLS Checker in Admin Panel → System Tab

---

### Error: "Policy violation" when uploading files

**Symptoms:** Files don't upload to storage

**Solution:**
1. Storage policies are missing
2. See [SUPABASE_STORAGE_SETUP.md](./SUPABASE_STORAGE_SETUP.md) → Storage Policies
3. Add upload policies for authenticated users

---

## 📊 Progress Tracker

| Component | Status | Notes |
|-----------|--------|-------|
| Storage Buckets | ⬜ | 7 buckets to create |
| RLS - Database | ⬜ | 2 main tables |
| Storage Policies | ⬜ | Optional |
| Testing | ⬜ | Use diagnostic tools |

---

## 🔄 Quick Complete Setup (All-in-One SQL)

Run this entire script in your Supabase SQL Editor for complete setup:

```sql
-- ============================================
-- TradePassport Complete Supabase Setup
-- ============================================

-- PART 1: Create Storage Buckets
INSERT INTO storage.buckets (id, name, public) VALUES
  ('verification-documents', 'verification-documents', true),
  ('product-images', 'product-images', true),
  ('digital-products-covers', 'digital-products-covers', true),
  ('digital-products-files', 'digital-products-files', false),
  ('course-videos', 'course-videos', false),
  ('homepage-sliders', 'homepage-sliders', true),
  ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- PART 2: Enable RLS on Tables
ALTER TABLE seller_verification_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE seller_profiles ENABLE ROW LEVEL SECURITY;

-- PART 3: seller_verification_documents Policies
DROP POLICY IF EXISTS "Users can insert own verification docs" ON seller_verification_documents;
CREATE POLICY "Users can insert own verification docs"
ON seller_verification_documents FOR INSERT TO authenticated
WITH CHECK (auth.uid()::text = user_id);

DROP POLICY IF EXISTS "Users can view own docs, admins all" ON seller_verification_documents;
CREATE POLICY "Users can view own docs, admins all"
ON seller_verification_documents FOR SELECT TO authenticated
USING (
  auth.uid()::text = user_id 
  OR auth.uid()::text IN (SELECT id FROM users WHERE is_admin = true)
);

DROP POLICY IF EXISTS "Admins can update verification docs" ON seller_verification_documents;
CREATE POLICY "Admins can update verification docs"
ON seller_verification_documents FOR UPDATE TO authenticated
USING (auth.uid()::text IN (SELECT id FROM users WHERE is_admin = true))
WITH CHECK (auth.uid()::text IN (SELECT id FROM users WHERE is_admin = true));

-- PART 4: seller_profiles Policies
DROP POLICY IF EXISTS "Users can manage own seller profile" ON seller_profiles;
CREATE POLICY "Users can manage own seller profile"
ON seller_profiles FOR ALL TO authenticated
USING (auth.uid()::text = user_id)
WITH CHECK (auth.uid()::text = user_id);

DROP POLICY IF EXISTS "Admins can manage all seller profiles" ON seller_profiles;
CREATE POLICY "Admins can manage all seller profiles"
ON seller_profiles FOR ALL TO authenticated
USING (auth.uid()::text IN (SELECT id FROM users WHERE is_admin = true))
WITH CHECK (auth.uid()::text IN (SELECT id FROM users WHERE is_admin = true));

-- PART 5: Storage Policies for verification-documents
DROP POLICY IF EXISTS "Authenticated users can upload verification docs" ON storage.objects;
CREATE POLICY "Authenticated users can upload verification docs"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'verification-documents');

DROP POLICY IF EXISTS "Public can view verification docs" ON storage.objects;
CREATE POLICY "Public can view verification docs"
ON storage.objects FOR SELECT TO public
USING (bucket_id = 'verification-documents');

-- Success message
DO $$
BEGIN
  RAISE NOTICE '✅ TradePassport Supabase setup complete!';
  RAISE NOTICE '📁 Created 7 storage buckets';
  RAISE NOTICE '🔒 Enabled RLS on 2 tables';
  RAISE NOTICE '✨ Created database and storage policies';
  RAISE NOTICE '';
  RAISE NOTICE '🧪 Next: Test verification document upload in your app';
END $$;
```

---

## 📚 Documentation Files

- 📄 **SUPABASE_STORAGE_SETUP.md** - Detailed storage bucket setup guide
- 📄 **SUPABASE_RLS_SETUP.md** - Detailed RLS policies setup guide
- 📄 **SUPABASE_SETUP_CHECKLIST.md** (this file) - Quick setup checklist

---

## 🆘 Need Help?

1. **Use the RLS Checker Tool**
   - Admin Panel → System Tab → "Run RLS Diagnostics"
   - This will show exactly what's missing

2. **Check Browser Console**
   - Press F12 to open DevTools
   - Look for red errors when uploading files

3. **Check Supabase Logs**
   - Supabase Dashboard → Logs
   - Filter by "Storage" or "Postgres" to see errors

4. **Review Error Messages**
   - All errors are logged with 🔍 emoji for easy searching
   - Look for specific table or bucket names in errors

---

**Last Updated:** December 2024  
**Version:** 1.0  
**Platform:** TradePassport E-commerce Marketplace
