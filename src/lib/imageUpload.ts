// Image upload utilities for Supabase Storage
import { supabase } from './supabaseClient';

export type ProductType = 'marketplace' | 'digital';

export interface ImageUploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

/**
 * Upload an image to Supabase Storage
 * @param file - The image file to upload
 * @param productType - 'marketplace' or 'digital'
 * @param productId - Optional product ID to include in filename
 * @returns Result with URL or error
 */
export async function uploadProductImage(
  file: File,
  productType: ProductType,
  productId?: string
): Promise<ImageUploadResult> {
  try {
    // Validate file
    if (!file) {
      return { success: false, error: 'No file provided' };
    }

    // Check file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return { 
        success: false, 
        error: 'File too large. Maximum size is 5MB. Please compress your image.' 
      };
    }

    // Check file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      return { 
        success: false, 
        error: 'Invalid file type. Please use JPG, PNG, WEBP, or GIF.' 
      };
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 8);
    const fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const fileName = productId 
      ? `${productId}-${timestamp}.${fileExt}`
      : `${timestamp}-${randomStr}.${fileExt}`;
    
    // Construct path with folder structure
    const filePath = `${productType}/${fileName}`;

    console.log('📤 Uploading image:', {
      fileName,
      path: filePath,
      size: `${(file.size / 1024).toFixed(2)} KB`,
      type: file.type,
      productType
    });

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from('product-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false // Don't overwrite existing files
      });

    if (error) {
      console.error('❌ Upload failed:', error);
      return { 
        success: false, 
        error: `Upload failed: ${error.message}` 
      };
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('product-images')
      .getPublicUrl(filePath);

    console.log('✅ Upload successful:', publicUrl);

    return {
      success: true,
      url: publicUrl
    };

  } catch (error) {
    console.error('❌ Upload error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

/**
 * Delete an image from Supabase Storage
 * @param imageUrl - The full public URL of the image
 * @returns Success status
 */
export async function deleteProductImage(imageUrl: string): Promise<boolean> {
  try {
    // Extract the file path from the public URL
    const url = new URL(imageUrl);
    const pathParts = url.pathname.split('/public/product-images/');
    
    if (pathParts.length !== 2) {
      console.error('Invalid image URL format');
      return false;
    }

    const filePath = pathParts[1];

    console.log('🗑️ Deleting image:', filePath);

    const { error } = await supabase.storage
      .from('product-images')
      .remove([filePath]);

    if (error) {
      console.error('❌ Delete failed:', error);
      return false;
    }

    console.log('✅ Image deleted successfully');
    return true;

  } catch (error) {
    console.error('❌ Delete error:', error);
    return false;
  }
}

/**
 * Get all images for a product type
 * @param productType - 'marketplace' or 'digital'
 * @returns Array of image URLs
 */
export async function listProductImages(productType: ProductType): Promise<string[]> {
  try {
    const { data, error } = await supabase.storage
      .from('product-images')
      .list(productType, {
        limit: 100,
        offset: 0,
        sortBy: { column: 'created_at', order: 'desc' }
      });

    if (error) {
      console.error('❌ List failed:', error);
      return [];
    }

    // Convert to public URLs
    const urls = data.map(file => {
      const { data: { publicUrl } } = supabase.storage
        .from('product-images')
        .getPublicUrl(`${productType}/${file.name}`);
      return publicUrl;
    });

    return urls;

  } catch (error) {
    console.error('❌ List error:', error);
    return [];
  }
}

/**
 * Validate if an image URL is from our Supabase Storage
 * @param url - The image URL to validate
 * @returns True if it's from our storage
 */
export function isSupabaseStorageUrl(url: string): boolean {
  try {
    return url.includes('.supabase.co/storage/v1/object/public/product-images/');
  } catch {
    return false;
  }
}

/**
 * Get image dimensions from a File
 * @param file - The image file
 * @returns Promise with width and height
 */
export function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.width, height: img.height });
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };

    img.src = url;
  });
}

/**
 * Generate a preview URL for a File
 * @param file - The image file
 * @returns Object URL for preview
 */
export function generatePreviewUrl(file: File): string {
  return URL.createObjectURL(file);
}

/**
 * Revoke a preview URL to free memory
 * @param url - The object URL to revoke
 */
export function revokePreviewUrl(url: string): void {
  URL.revokeObjectURL(url);
}
