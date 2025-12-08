# TradePassport Production Setup Guide

## Overview
This guide will help you set up TradePassport for production with proper Supabase backend integration, eliminating all localStorage dependencies.

## Step 1: Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Create a new project
3. Note down your:
   - Project ID
   - Anon/Public Key
   - Service Role Key (for admin operations)

## Step 2: Run Database Schema

1. In your Supabase project dashboard, go to **SQL Editor**
2. Copy the contents of `/supabase/schema.sql`
3. Paste and run the SQL script
4. This will create all necessary tables:
   - `users` - User profiles
   - `products` - All products (marketplace + digital)
   - `homepage_sliders` - Homepage slider content
   - `promoted_products` - Promoted products with timeframes
   - `orders` - Customer orders
   - `order_items` - Order line items
   - `cart_items` - Shopping cart
   - `product_images` - Product image gallery
   - `seller_profiles` - Seller verification info
   - `product_reviews` - Product ratings and reviews

## Step 3: Set Up Storage Bucket

1. In Supabase dashboard, go to **Storage**
2. Create a new bucket called `product-images`
3. Set the bucket to **Public** (for product images)
4. Configure CORS settings to allow uploads from your domain

## Step 4: Update Configuration

1. Open `/utils/supabase/info.tsx`
2. Update with your Supabase credentials:
   ```typescript
   export const projectId = 'your-project-id';
   export const publicAnonKey = 'your-anon-key';
   ```

## Step 5: Set Up Admin User

To create an admin user:

1. Sign up through the app
2. In Supabase dashboard, go to **SQL Editor**
3. Run this query to make a user an admin:
   ```sql
   UPDATE users 
   SET is_admin = true 
   WHERE email = 'your-admin-email@example.com';
   ```

## Features Now Production-Ready

### ✅ Product Management
- All products are stored in Supabase database
- New products start with `status = 'pending'`
- Admin approval workflow built-in
- Product images uploaded to Supabase Storage

### ✅ Image Upload
- Images are uploaded to Supabase Storage bucket
- Automatic unique naming with timestamps
- Fallback to data URLs if upload fails
- Support for multiple images per product

### ✅ Admin Panel
- View all pending products
- Approve/reject products with reasons
- Products automatically become visible when approved
- Rejection reasons saved and can be sent to sellers

### ✅ Homepage Management
- Admins can manage slider images and text
- Set promoted products with timeframes
- Mark products as "featured" or "top products"
- All changes saved to database

### ✅ No More localStorage
- All data persists in Supabase database
- No data loss on browser clear
- Multi-device synchronization
- Production-ready data persistence

## Database Schema Highlights

### Products Table
- `status`: pending, published, rejected
- `product_type`: marketplace, book, course, service, subscription
- `promoted_until`: Timestamp for promoted product expiry
- `is_featured`: Boolean for featured products
- `is_top_product`: Boolean for top products section
- `rejection_reason`: Admin feedback for rejected products

### Homepage Sliders Table
- `title`, `subtitle`: Text content
- `image`: Slider image URL
- `cta_text`, `cta_link`: Call-to-action
- `order_index`: Display order
- `is_active`: Show/hide slider

### Promoted Products Table
- `product_id`: Reference to product
- `promotion_start`, `promotion_end`: Timeframe
- `priority`: Display order (higher = first)
- `is_active`: Enable/disable promotion

## API Structure

### Direct Supabase Integration
The app now uses direct Supabase REST API calls through `/lib/supabaseClient.ts`:

- `productsDB` - Product CRUD operations
- `slidersDB` - Homepage slider management
- `promotedProductsDB` - Promoted products management
- `cartDB` - Shopping cart operations
- `ordersDB` - Order management
- `usersDB` - User profile management

### Admin API
Located in `/lib/api.ts`:

```typescript
adminAPI.getPendingProducts() // Get all pending products
adminAPI.approveProduct(id) // Approve a product
adminAPI.rejectProduct(id, reason) // Reject with reason
adminAPI.getSliders() // Get homepage sliders
adminAPI.createSlider(data) // Create new slider
adminAPI.updateSlider(id, data) // Update slider
adminAPI.deleteSlider(id) // Delete slider
adminAPI.getPromotedProducts() // Get active promotions
adminAPI.createPromotedProduct(data) // Create promotion
adminAPI.updatePromotedProduct(id, data) // Update promotion
adminAPI.deletePromotedProduct(id) // Delete promotion
```

## Testing the Setup

### Test Product Submission
1. Log in as a seller
2. Create a new product with image
3. Check Supabase database - product should appear with `status='pending'`
4. Check Storage - image should be uploaded

### Test Admin Approval
1. Log in as admin user
2. Go to Admin Panel
3. View pending products
4. Approve or reject products
5. Approved products should appear in marketplace

### Test Homepage Management
1. Log in as admin
2. Access AdminHomepageManager
3. Add/edit sliders
4. Promote products with timeframes
5. Changes should reflect on homepage immediately

## Row Level Security (RLS)

The database has RLS policies enabled for security:

- Users can only read their own data
- Sellers can only edit their own products
- Admins can manage all products
- Published products are publicly readable
- Cart and orders are user-specific

## Performance Optimization

### Indexes
The schema includes indexes on:
- Product status and seller ID
- Product type and category
- Order status and customer ID
- Cart user ID
- Promoted products active status

### Automatic Timestamps
Tables automatically update `updated_at` on changes using triggers.

## Troubleshooting

### Products not appearing after approval
- Check product `status` is 'published'
- Verify RLS policies are set correctly
- Check API response in browser console

### Images not uploading
- Verify Storage bucket exists and is public
- Check CORS settings in Supabase
- Look for upload errors in console
- Fallback to data URLs is automatic

### Admin panel shows "Backend connection failed"
- Verify Supabase credentials in `/utils/supabase/info.tsx`
- Check user has `is_admin = true` in database
- Ensure database tables exist

### LocalStorage warnings
- These are legacy warnings and can be ignored
- All new data goes to Supabase
- Old localStorage data is not migrated automatically

## Next Steps

1. **Email Notifications**: Set up Supabase email templates for:
   - Product approval/rejection notifications
   - Order confirmations
   - Seller alerts

2. **Webhooks**: Configure Supabase webhooks for:
   - Order processing
   - Payment confirmations
   - Inventory updates

3. **Analytics**: Use Supabase analytics or integrate with:
   - Google Analytics
   - Mixpanel
   - Posthog

4. **Backups**: Enable Supabase automated backups

5. **Monitoring**: Set up error tracking with:
   - Sentry
   - LogRocket
   - Datadog

## Support

For issues:
1. Check Supabase logs in dashboard
2. Review browser console for errors
3. Verify API responses in Network tab
4. Check database tables for data integrity

## Security Checklist

- ✅ RLS policies enabled on all tables
- ✅ API keys properly configured
- ✅ Storage bucket CORS configured
- ✅ Admin users properly designated
- ✅ Product approval workflow active
- ✅ Seller verification process in place

## Deployment

For production deployment:
1. Set environment variables
2. Configure custom domain
3. Enable Supabase Edge Functions (if needed)
4. Set up CDN for images
5. Configure payment gateway credentials
6. Enable SSL/HTTPS
7. Set up backup strategies

Your TradePassport platform is now production-ready! 🚀
