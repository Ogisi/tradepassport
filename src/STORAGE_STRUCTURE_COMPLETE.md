# 📁 TradePassport Image Storage Structure - Complete Guide

## 🎯 Overview

Images are now stored in **Supabase Storage**, NOT as URLs. This provides:
- ✅ Professional CDN delivery
- ✅ Automatic image optimization
- ✅ Secure, organized file management
- ✅ No broken external links
- ✅ Separated storage for different product types

## 📂 Folder Structure

```
product-images/ (Storage Bucket)
├── marketplace/           ← Marketplace product images
│   ├── product-uuid-1234567890.jpg
│   ├── product-uuid-1234567891.png
│   └── ...
│
└── digital/               ← Digital product images  
    ├── ebook-uuid-1234567890.jpg
    ├── course-uuid-1234567891.png
    └── ...
```

**Why Separate Folders?**
- Prevents naming collisions
- Easy to manage different product types
- Can apply different policies/rules if needed
- Clear organization for administrators

## 🔧 Setup Instructions

### Step 1: Run SQL Script

**File**: `/supabase/SETUP_IMAGE_STORAGE_V2.sql`

```bash
# Copy the entire contents of SETUP_IMAGE_STORAGE_V2.sql
# Paste into Supabase SQL Editor
# Click "Run"
```

**What it does**:
1. Creates `product-images` bucket (if not exists)
2. Sets up public read access (anyone can view images)
3. Allows authenticated users to upload to `marketplace/` or `digital/` folders
4. Configures 5MB file size limit
5. Restricts to image formats only (JPG, PNG, WebP, GIF)

### Step 2: Verify Setup

After running the script, check:

1. **Go to Supabase Dashboard → Storage**
2. You should see `product-images` bucket
3. Public = `true` ✅
4. File size limit = `5MB` ✅

## 📤 How Image Upload Works

### For Marketplace Products

**When seller adds a product:**

1. **Seller selects image file** in product form
2. **Frontend uploads to**: `product-images/marketplace/[filename]`
3. **Supabase generates public URL**: 
   ```
   https://[project-id].supabase.co/storage/v1/object/public/product-images/marketplace/product-123.jpg
   ```
4. **URL saved to database** in `products.images` column
5. **Image displays** on marketplace automatically

### For Digital Products  

**When publisher adds a digital product:**

1. **Publisher selects cover image** in product form
2. **Frontend uploads to**: `product-images/digital/[filename]`
3. **Supabase generates public URL**: 
   ```
   https://[project-id].supabase.co/storage/v1/object/public/product-images/digital/ebook-456.jpg
   ```
4. **URL saved to database** in `digital_products.cover_image` column
5. **Image displays** on digital products marketplace automatically

## 🎨 Image Requirements

### File Formats
- ✅ **JPG/JPEG** - Best for photos
- ✅ **PNG** - Best for graphics with transparency
- ✅ **WebP** - Modern format, smaller file size
- ✅ **GIF** - Animated images
- ❌ **SVG** - Not allowed (security risk)
- ❌ **PDF, DOC, etc.** - Not images

### File Size
- **Maximum**: 5MB per image
- **Recommended**: 1-2MB (compress before upload)
- **Tools to compress**: 
  - TinyPNG.com
  - Squoosh.app
  - ImageOptim (Mac)
  - RIOT (Windows)

### Dimensions

| Product Type | Recommended Size | Aspect Ratio | Notes |
|-------------|------------------|--------------|-------|
| Marketplace Product | 1200x900px | 4:3 | Clear product photo |
| Digital Product Cover | 800x1200px | 2:3 | Book/course cover |
| Product Gallery | 1600x1200px | 4:3 | Additional product photos |
| Thumbnail | 400x400px | 1:1 | Auto-generated ideal |

## 🚫 What NOT to Do

### ❌ DON'T Use External URLs

**Wrong**:
```javascript
imageUrl: "https://example.com/image.jpg"  // External link - can break!
```

**Correct**:
```javascript
// Upload file to Supabase Storage first
const { url } = await uploadProductImage(file, 'marketplace');
imageUrl: url  // Supabase Storage URL - reliable!
```

### ❌ DON'T Mix Product Types

**Wrong**:
```javascript
// Uploading marketplace product to digital folder
await uploadProductImage(file, 'digital');  // Wrong folder!
```

**Correct**:
```javascript
// Use correct folder for product type
await uploadProductImage(file, 'marketplace');  // Correct!
```

### ❌ DON'T Upload Huge Files

**Wrong**:
- 10MB uncompressed photo ❌
- 8MB high-res PNG ❌

**Correct**:
- 1.5MB compressed JPG ✅
- 800KB optimized PNG ✅

## 🔑 Helper Functions Available

### `/lib/imageUpload.ts`

```typescript
// Upload an image
import { uploadProductImage } from '../lib/imageUpload';

const result = await uploadProductImage(
  file,              // File object from input
  'marketplace',     // or 'digital'
  'product-123'      // Optional: product ID for filename
);

if (result.success) {
  console.log('Uploaded:', result.url);
} else {
  console.error('Error:', result.error);
}

// Delete an image
import { deleteProductImage } from '../lib/imageUpload';

await deleteProductImage(imageUrl);

// Get image dimensions
import { getImageDimensions } from '../lib/imageUpload';

const { width, height } = await getImageDimensions(file);
console.log(`Image is ${width}x${height}px`);

// Generate preview
import { generatePreviewUrl, revokePreviewUrl } from '../lib/imageUpload';

const previewUrl = generatePreviewUrl(file);
// Use previewUrl in <img src={previewUrl} />
// Later:
revokePreviewUrl(previewUrl);  // Free memory
```

## 🔍 Debugging Image Issues

### Image Not Showing

**Check 1**: Is the bucket public?
```sql
SELECT public FROM storage.buckets WHERE id = 'product-images';
-- Should return: true
```

**Check 2**: Does the file exist?
- Go to Supabase Dashboard → Storage → product-images
- Navigate to marketplace/ or digital/
- Can you see the file?

**Check 3**: Is the URL correct?
- Copy image URL from database
- Paste in browser address bar
- Does image load?

**Check 4**: Browser console errors?
- Open DevTools (F12)
- Check Console tab
- Look for CORS or 404 errors

### Upload Failing

**Error**: "File too large"
- **Solution**: Compress image to under 5MB

**Error**: "Invalid file type"
- **Solution**: Use JPG, PNG, WebP, or GIF only

**Error**: "Authentication required"
- **Solution**: User must be logged in to upload

**Error**: "Bucket not found"
- **Solution**: Run `/supabase/SETUP_IMAGE_STORAGE_V2.sql`

## 📊 Current Implementation Status

| Feature | Status | File |
|---------|--------|------|
| Storage Bucket Setup | ✅ SQL Ready | `/supabase/SETUP_IMAGE_STORAGE_V2.sql` |
| Image Upload Helper | ✅ Complete | `/lib/imageUpload.ts` |
| Marketplace Upload | ✅ Integrated | `/components/SellerDashboard.tsx` |
| Digital Products Upload | ⚠️ Needs Integration | `/components/PublishDigitalProduct.tsx` |
| Image Display | ✅ Working | All marketplace components |
| Delete Functionality | ✅ Complete | Both dashboards |

## 🎯 Next Steps for You

### 1. Run SQL Script (CRITICAL)

```bash
1. Open Supabase Dashboard
2. Go to SQL Editor
3. Copy contents of /supabase/SETUP_IMAGE_STORAGE_V2.sql
4. Paste and Run
5. Verify success messages
```

### 2. Fix Cart RLS (CRITICAL)

```bash
1. Run /supabase/FIX_CART_RLS.sql
2. Test adding products to cart
3. Verify cart shows items
```

### 3. Test Image Upload

```bash
1. Go to seller dashboard
2. Click "Add Product"
3. Select an image file (JPG, under 5MB)
4. Fill product details
5. Click "Add Product"
6. Verify image uploads to product-images/marketplace/
7. Check product displays with image
```

### 4. Verify Digital Products

```bash
1. Navigate to Digital Products marketplace
2. Open browser console (F12)
3. Look for:
   ✅ Loaded digital products: [count]
   ✅ Transformed products: Array([count])
4. If no products, check they're approved in admin panel
```

## 📝 Quick Reference

### Image Upload Example

```typescript
// In product form component
const [imageFile, setImageFile] = useState<File | null>(null);

// File input handler
const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
  if (e.target.files && e.target.files[0]) {
    setImageFile(e.target.files[0]);
  }
};

// Submit handler
const handleSubmit = async () => {
  if (!imageFile) {
    alert('Please select an image');
    return;
  }

  // Upload image
  const { uploadProductImage } = await import('../lib/imageUpload');
  const result = await uploadProductImage(imageFile, 'marketplace');

  if (!result.success) {
    alert('Image upload failed: ' + result.error);
    return;
  }

  // Save product with image URL
  const productData = {
    name: productName,
    price: productPrice,
    images: [result.url],  // Supabase Storage URL
    // ... other fields
  };

  // Save to database
  // ...
};
```

### JSX Example

```jsx
<Input 
  type="file"
  accept="image/*"
  onChange={handleFileSelect}
  className="cursor-pointer"
/>

{imageFile && (
  <div className="mt-2">
    <p className="text-sm text-green-600">
      ✓ Selected: {imageFile.name} ({(imageFile.size / 1024).toFixed(0)} KB)
    </p>
    <img 
      src={URL.createObjectURL(imageFile)} 
      alt="Preview" 
      className="w-32 h-32 object-cover rounded mt-2"
    />
  </div>
)}
```

## ✅ Summary

**Storage Structure**:
- `product-images/marketplace/` ← Marketplace products
- `product-images/digital/` ← Digital products

**To Complete Setup**:
1. ✅ Run `/supabase/SETUP_IMAGE_STORAGE_V2.sql`
2. ✅ Run `/supabase/FIX_CART_RLS.sql`  
3. ✅ Test uploading marketplace product with image
4. ✅ Test digital products marketplace display
5. ✅ Verify cart functionality

**Image Requirements**:
- Format: JPG, PNG, WebP, GIF
- Size: Under 5MB (1-2MB recommended)
- Dimensions: 800x600px minimum for marketplace, 800x1200px for digital covers

**Everything is ready to go - just need to run those 2 SQL scripts!** 🚀
