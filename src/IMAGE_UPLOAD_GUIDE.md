# Image Upload Guide for TradePassport

## ✅ Recommended Image Formats & Quality

### For Product Images (Marketplace & Digital Products)

**Recommended Specifications:**
- **Format**: JPG or PNG
- **Size**: 800x600 pixels minimum (4:3 aspect ratio)
- **File Size**: Under 2MB for optimal loading
- **Quality**: High resolution but compressed (use tools like TinyPNG.com)

**Aspect Ratios:**
- **Marketplace Products**: 1:1 (square) or 4:3 (landscape)
- **Digital Products**: 4:3 (landscape) for covers
- **Sliders/Banners**: 16:9 (landscape)

### Best Practices

1. **Use Professional Photos**
   - Well-lit, clear product photos
   - Clean background (white or neutral)
   - Multiple angles if possible

2. **Optimize Before Upload**
   - Use compression tools: TinyPNG, Squoosh.app, or ImageOptim
   - Keep file sizes under 2MB
   - Maintain quality while reducing file size

3. **Image URLs Format**
   - Must be publicly accessible HTTPS URLs
   - Examples of valid URLs:
     - ✅ `https://images.unsplash.com/photo-...`
     - ✅ `https://your-cdn.com/images/product.jpg`
     - ✅ Uploaded to Supabase Storage (see below)
   - Examples of invalid URLs:
     - ❌ `file:///C:/Users/...` (local file paths)
     - ❌ `data:image/...` (base64 - too large for database)
     - ❌ HTTP (not HTTPS)

## 📤 How to Upload Images

### Option 1: Use Supabase Storage (Recommended)

1. **Go to Supabase Dashboard**
2. **Click "Storage" in sidebar**
3. **Create a bucket** (if not exists):
   - Bucket name: `product-images`
   - Make it **Public**
4. **Upload your image**
5. **Copy the public URL** - It will look like:
   ```
   https://your-project.supabase.co/storage/v1/object/public/product-images/your-image.jpg
   ```
6. **Paste this URL** when creating your product

### Option 2: Use an Image Hosting Service

**Free Options:**
- **Imgur** (imgur.com) - Free image hosting
- **ImgBB** (imgbb.com) - Free with direct links
- **Cloudinary** (cloudinary.com) - Free tier available

**Steps:**
1. Upload your image to the service
2. Copy the direct image URL (must end in .jpg, .png, etc.)
3. Paste when creating product

### Option 3: Use Your Own Server/CDN

If you have your own hosting:
1. Upload images to your server
2. Ensure images are publicly accessible
3. Use HTTPS URLs only

## 🖼️ Current Image Issues & Fixes

### Why Images Are Broken

Images might be broken because:
1. ❌ URL is not accessible (private/local file)
2. ❌ URL is HTTP instead of HTTPS
3. ❌ Image was deleted from source
4. ❌ CORS issues (server blocks image loading)

### How to Fix Broken Images

**Quick Fix - Use Placeholders:**
The app will automatically show a placeholder if image fails to load.

**Permanent Fix:**
1. Re-upload image to Supabase Storage (recommended)
2. Update product with new image URL
3. Verify image loads by visiting URL in browser

## 📋 Step-by-Step: Upload Product Image to Supabase

### 1. Prepare Your Image
```
✓ Resize to 800x600px or larger
✓ Compress to under 2MB
✓ Save as JPG or PNG
```

### 2. Upload to Supabase Storage
```sql
-- First, create the storage bucket (run once in SQL Editor):
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true);

-- Set storage policies to allow public access
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'product-images' );

CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'product-images' );
```

### 3. Upload via Dashboard
1. Go to Storage → product-images
2. Click "Upload File"
3. Select your image
4. After upload, click on image
5. Copy the URL

### 4. Use the URL in Your Product
Paste the copied URL into the "Image URL" field when creating a product.

## 🔍 Testing Image URLs

Before adding an image URL to a product, test it:

1. **Open the URL in a new browser tab**
   - If the image loads, it's valid ✅
   - If you see an error, fix the URL ❌

2. **Check the URL format**
   ```
   Valid: https://domain.com/path/to/image.jpg
   Valid: https://domain.com/path/to/image.png
   Valid: https://domain.com/path/to/image.webp
   ```

3. **Verify it's publicly accessible**
   - Try opening in incognito/private browser
   - Should load without login

## 🎨 Recommended Image Sizes

### Product Types

| Product Type | Recommended Size | Aspect Ratio | Max File Size |
|-------------|------------------|--------------|---------------|
| Marketplace Products | 800x800px | 1:1 (square) | 1MB |
| Digital Products (covers) | 800x600px | 4:3 | 500KB |
| Slider Images | 1920x1080px | 16:9 | 2MB |
| Category Images | 600x400px | 3:2 | 500KB |
| Profile Pictures | 400x400px | 1:1 | 200KB |

## 🚀 Quick Setup Script for Supabase Storage

Run this in your Supabase SQL Editor to set up image storage:

```sql
-- Create product images bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

-- Allow anyone to view images
CREATE POLICY "Anyone can view product images"
ON storage.objects FOR SELECT
USING ( bucket_id = 'product-images' );

-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload product images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'product-images' );

-- Allow users to update their own images
CREATE POLICY "Users can update their own images"
ON storage.objects FOR UPDATE
TO authenticated
USING ( bucket_id = 'product-images' );

-- Allow users to delete their own images
CREATE POLICY "Users can delete their own images"
ON storage.objects FOR DELETE
TO authenticated
USING ( bucket_id = 'product-images' );
```

## 📝 Summary

**For best results:**
1. ✅ Use Supabase Storage for hosting images
2. ✅ Optimize images before upload (compress to under 2MB)
3. ✅ Use 800x600px or larger for products
4. ✅ Always use HTTPS URLs
5. ✅ Test URL in browser before adding to product

**Current image quality standards:**
- Minimum: 800x600px
- Recommended: 1200x900px
- Format: JPG (for photos), PNG (for graphics with transparency)
- File size: Under 2MB (1MB preferred)
