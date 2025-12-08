# Answer: We Use `seller_id` NOT `publisher_id`

## ✅ CONFIRMED: Field Name is `seller_id`

### Reason
We use `seller_id` for consistency across the entire platform:
- **Marketplace products table** uses `seller_id`
- **Digital products table** should also use `seller_id`
- This creates a unified seller experience

### Where It's Used

1. **Application Code** (`PublishDigitalProduct.tsx`):
   ```typescript
   const digitalProductPayload: any = {
     seller_id: user.id,  // ✅ Uses seller_id
     product_type: productType,
     // ... other fields
   };
   ```

2. **Database Migration** (`/FINAL_DIGITAL_PRODUCTS_MIGRATION.sql`):
   ```sql
   CREATE TABLE public.digital_products (
     id UUID PRIMARY KEY,
     seller_id UUID NOT NULL REFERENCES public.users(id),  -- ✅ Uses seller_id
     -- ... other columns
   );
   ```

3. **RLS Policies**:
   ```sql
   CREATE POLICY "digital_products_insert" ON public.digital_products
     FOR INSERT WITH CHECK (
       seller_id = (SELECT id FROM users WHERE auth_id = auth.uid())
     );
   ```

### ⚠️ Old Migration Files to Ignore

Some old migration files may reference `publisher_id` - these are outdated:
- `/supabase/FRESH_MIGRATION_LAUNCH_READY.sql` - Uses `publisher_id` ❌
- `/supabase/IMPROVED_FRESH_MIGRATION.sql` - Uses `publisher_id` ❌
- `/supabase/SAFE_FRESH_START.sql` - Uses `publisher_id` ❌

**Do NOT use these files.** They are inconsistent with the application code.

### ✅ Correct Migration File

**Use:** `/FINAL_DIGITAL_PRODUCTS_MIGRATION.sql`
- Uses `seller_id` consistently
- Matches application code
- Has proper RLS policies
- Includes all necessary indexes

## Summary

| Field Name | Status | Used Where |
|------------|--------|------------|
| `seller_id` | ✅ CORRECT | Application code, new migration |
| `publisher_id` | ❌ OUTDATED | Old migration files only |

**Action:** Always use `seller_id` for both marketplace and digital products.
