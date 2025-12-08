# 🚨 URGENT FIXES REQUIRED FOR TRADEPASSPORT

## Critical Issues Identified

### 1. Edge Function CORS Errors ❌
**Problem**: All Edge Function requests failing with CORS preflight errors
```
Access to fetch at 'https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/health' from origin 'https://bffcfbee-b47f-461f-9c60-22cefc6720e8-v2-figmaiframepreview.figma.site' has been blocked by CORS policy
```

**Root Cause**: Edge Function may not be deployed or has configuration issues

**Solution**: 
- Update `/supabase/functions/server/index.tsx` with explicit CORS headers (✅ DONE)
- **ACTION REQUIRED**: Redeploy the Edge Function to Supabase
- Command: `supabase functions deploy server`

---

### 2. Digital Products Not Showing ❌
**Problem**: Query fails with 400 error
```
rokffndborqhomhtnigc.supabase.co/rest/v1/digital_products?select=*%2Cpublisher%3Ausers%21publisher_id%28...%29 - 400 error
```

**Root Cause**: Table uses `seller_id` but frontend queries for `publisher_id`

**Solution**: Run `/supabase/COMPREHENSIVE_CRITICAL_FIX.sql` (✅ CREATED)
- Renames `seller_id` to `publisher_id` in digital_products table
- Updates all foreign keys and RLS policies
- Migrates status from 'published' to 'approved'

---

### 3. Product Images Not Showing ❌
**Problem**: Products table has mismatched image fields

**Root Cause**: Frontend saves to both `image` (string) and `images` (array), but one may be missing

**Solution**: Included in `/supabase/COMPREHENSIVE_CRITICAL_FIX.sql` (✅ CREATED)
- Ensures both `image` and `images` columns exist
- Migrates data between the two fields
- Syncs existing data

---

### 4. Cannot Place Orders ❌
**Problem**: Order placement depends on Edge Function which is failing

**Root Cause**: `/components/Checkout.tsx` tries to hit Edge Function endpoints that return 401/CORS errors

**Solution**: Two approaches:
#### Option A (Recommended): Direct Supabase Integration
- Bypass Edge Function completely
- Use Supabase client directly for orders
- **ACTION REQUIRED**: Update `/components/Checkout.tsx` to use Supabase database

#### Option B: Fix Edge Function
- Deploy the Edge Function properly
- Ensure JWT authentication works
- More complex, not recommended for Figma Make

---

## 🔧 IMMEDIATE ACTION STEPS

### Step 1: Run Database Migration ✅
Run this in Supabase SQL Editor:
```sql
-- Located at: /supabase/COMPREHENSIVE_CRITICAL_FIX.sql
```

This will:
1. ✅ Rename `seller_id` to `publisher_id` in digital_products
2. ✅ Fix image fields in products table
3. ✅ Update cart_items and orders RLS policies
4. ✅ Migrate status values

### Step 2: Fix Checkout to Use Supabase Directly
The checkout needs to be updated to bypass the Edge Function and work directly with Supabase.

**Current flow (BROKEN):**
```
Checkout → Edge Function /orders → 401/CORS error ❌
```

**New flow (WORKING):**
```
Checkout → Supabase REST API → Insert directly into orders table ✅
```

---

## 📊 Summary

| Issue | Status | Solution File | Action Required |
|-------|--------|---------------|-----------------|
| Digital products not showing | 🟡 Fix Ready | `/supabase/COMPREHENSIVE_CRITICAL_FIX.sql` | Run SQL script |
| Product images not showing | 🟡 Fix Ready | `/supabase/COMPREHENSIVE_CRITICAL_FIX.sql` | Run SQL script |
| Cart/Order policies | 🟡 Fix Ready | `/supabase/COMPREHENSIVE_CRITICAL_FIX.sql` | Run SQL script |
| Edge Function CORS | 🟡 Fix Ready | `/supabase/functions/server/index.tsx` | Deploy function OR bypass |
| Checkout order placement | 🔴 Needs Code | `/components/Checkout.tsx` | Update to use Supabase |

---

## 🎯 RECOMMENDED PATH FORWARD

1. **RUN** `/supabase/COMPREHENSIVE_CRITICAL_FIX.sql` in Supabase SQL Editor
2. **UPDATE** Checkout component to use Supabase database directly (bypassing Edge Function)
3. **TEST** order placement, cart, and digital products display
4. **OPTIONAL** Deploy Edge Function later for advanced features

---

## 📝 Notes

- The Edge Function is optional - Supabase can handle all operations directly
- Using Supabase REST API is simpler and more reliable for Figma Make
- All authentication is already working with Supabase Auth
- RLS policies will handle security at the database level
