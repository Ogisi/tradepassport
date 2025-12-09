// Comprehensive file upload utilities for Supabase Storage
import { supabase } from './supabaseClient';

export interface UploadResult {
  url: string;
  path: string;
  bucket: string;
}

export type BucketName = 
  | 'product-images'
  | 'digital-products-covers'
  | 'digital-products-files'
  | 'course-videos'
  | 'homepage-sliders'
  | 'avatars'
  | 'verification-documents';

/**
 * Upload a file to Supabase Storage
 * @param file The file to upload
 * @param bucket The storage bucket name
 * @param folder Optional folder within the bucket (typically user ID for organization)
 * @returns Promise with the uploaded file URL and path
 */
export async function uploadFile(
  file: File,
  bucket: BucketName,
  folder?: string
): Promise<UploadResult> {
  try {
    console.log(`📤 Uploading file to ${bucket}:`, file.name);
    
    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const extension = file.name.split('.').pop()?.toLowerCase() || 'bin';
    const sanitizedName = file.name
      .split('.')[0]
      .replace(/[^a-zA-Z0-9]/g, '-')
      .toLowerCase()
      .substring(0, 50);
    
    // Construct file path
    const fileName = `${sanitizedName}-${timestamp}-${randomString}.${extension}`;
    const filePath = folder ? `${folder}/${fileName}` : fileName;
    
    console.log(`📁 File path: ${filePath}, Size: ${file.size} bytes`);
    
    // Upload to Supabase Storage with timeout
    const uploadPromise = supabase.storage
      .from(bucket)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });
    
    // Add 30-second timeout
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Upload timeout after 30 seconds')), 30000)
    );
    
    const { data, error } = await Promise.race([uploadPromise, timeoutPromise]) as any;
    
    if (error) {
      console.error('❌ Upload error:', error);
      throw new Error(`Upload failed: ${error.message}`);
    }
    
    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);
    
    console.log('✅ File uploaded successfully:', publicUrl);
    
    return {
      url: publicUrl,
      path: filePath,
      bucket: bucket
    };
  } catch (error: any) {
    console.error('❌ File upload error:', error);
    throw new Error(error?.message || 'Failed to upload file');
  }
}

/**
 * Upload an image file (validates image type)
 */
export async function uploadImage(
  file: File,
  bucket: BucketName = 'product-images',
  folder?: string
): Promise<UploadResult> {
  // Validate file is an image
  if (!file.type.startsWith('image/')) {
    throw new Error('File must be an image');
  }
  
  // Validate file size (10MB for images)
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    throw new Error('Image must be less than 10MB');
  }
  
  return uploadFile(file, bucket, folder);
}

/**
 * Upload product image (marketplace)
 */
export async function uploadProductImage(
  file: File,
  sellerId: string
): Promise<UploadResult> {
  return uploadImage(file, 'product-images', sellerId);
}

/**
 * Upload digital product cover image
 */
export async function uploadDigitalProductCover(
  file: File,
  sellerId: string
): Promise<UploadResult> {
  return uploadImage(file, 'digital-products-covers', sellerId);
}

/**
 * Upload digital product file (eBook, PDF, etc.)
 */
export async function uploadDigitalProductFile(
  file: File,
  sellerId: string
): Promise<UploadResult> {
  // Validate file type
  const allowedTypes = [
    'application/pdf',
    'application/epub+zip',
    'application/zip',
    'application/x-zip-compressed'
  ];
  
  if (!allowedTypes.includes(file.type)) {
    throw new Error('File must be PDF, EPUB, or ZIP format');
  }
  
  // Validate file size (50MB)
  const maxSize = 50 * 1024 * 1024;
  if (file.size > maxSize) {
    throw new Error('File must be less than 50MB');
  }
  
  return uploadFile(file, 'digital-products-files', sellerId);
}

/**
 * Upload course video
 */
export async function uploadCourseVideo(
  file: File,
  instructorId: string
): Promise<UploadResult> {
  // Validate file type
  if (!file.type.startsWith('video/')) {
    throw new Error('File must be a video');
  }
  
  // Validate file size (500MB)
  const maxSize = 500 * 1024 * 1024;
  if (file.size > maxSize) {
    throw new Error('Video must be less than 500MB');
  }
  
  return uploadFile(file, 'course-videos', instructorId);
}

/**
 * Upload homepage slider image (admin only)
 */
export async function uploadSliderImage(
  file: File
): Promise<UploadResult> {
  return uploadImage(file, 'homepage-sliders');
}

/**
 * Upload user avatar/profile image
 */
export async function uploadAvatar(
  file: File,
  userId: string
): Promise<UploadResult> {
  // Validate file size (2MB for avatars)
  const maxSize = 2 * 1024 * 1024;
  if (file.size > maxSize) {
    throw new Error('Avatar must be less than 2MB');
  }
  
  return uploadImage(file, 'avatars', userId);
}

/**
 * Upload user profile image (alias for uploadAvatar)
 */
export async function uploadProfileImage(
  file: File,
  userId: string
): Promise<UploadResult> {
  return uploadAvatar(file, userId);
}

/**
 * Upload verification document
 */
export async function uploadVerificationDocument(
  file: File,
  sellerId: string,
  docType?: 'id' | 'utility'
): Promise<UploadResult> {
  // Validate file type (images or PDF)
  const allowedTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'application/pdf'
  ];
  
  if (!allowedTypes.includes(file.type)) {
    throw new Error('File must be an image or PDF');
  }
  
  // Validate file size (10MB)
  const maxSize = 10 * 1024 * 1024;
  if (file.size > maxSize) {
    throw new Error('Document must be less than 10MB');
  }
  
  // Add document type to folder path if provided
  const folder = docType ? `${sellerId}/${docType}` : sellerId;
  
  return uploadFile(file, 'verification-documents', folder);
}

/**
 * Upload multiple files
 */
export async function uploadMultipleFiles(
  files: File[],
  bucket: BucketName,
  folder?: string
): Promise<UploadResult[]> {
  console.log(`📤 Uploading ${files.length} files to ${bucket}...`);
  
  const uploads = files.map(file => uploadFile(file, bucket, folder));
  return Promise.all(uploads);
}

/**
 * Upload multiple images (product gallery)
 */
export async function uploadProductGallery(
  files: File[],
  sellerId: string
): Promise<UploadResult[]> {
  return uploadMultipleFiles(files, 'product-images', sellerId);
}

/**
 * Delete a file from storage
 */
export async function deleteFile(
  bucket: BucketName,
  path: string
): Promise<void> {
  try {
    console.log(`🗑️ Deleting file from ${bucket}:`, path);
    
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path]);
    
    if (error) {
      throw new Error(`Delete failed: ${error.message}`);
    }
    
    console.log('✅ File deleted successfully');
  } catch (error: any) {
    console.error('❌ Delete file error:', error);
    throw new Error(error?.message || 'Failed to delete file');
  }
}

/**
 * Get public URL for a file (for public buckets)
 */
export function getPublicUrl(bucket: BucketName, path: string): string {
  const { data } = supabase.storage
    .from(bucket)
    .getPublicUrl(path);
  
  return data.publicUrl;
}

/**
 * Get signed URL for a private file (for private buckets)
 * @param expiresIn Expiration time in seconds (default: 1 hour)
 */
export async function getSignedUrl(
  bucket: BucketName,
  path: string,
  expiresIn: number = 3600
): Promise<string> {
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresIn);
  
  if (error) {
    throw new Error(`Failed to get signed URL: ${error.message}`);
  }
  
  return data.signedUrl;
}

/**
 * Convert base64 to File
 */
export function base64ToFile(base64: string, filename: string): File {
  const arr = base64.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'application/octet-stream';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  
  return new File([u8arr], filename, { type: mime });
}

/**
 * Compress image before upload (client-side)
 */
export async function compressImage(
  file: File,
  maxWidth: number = 1920,
  maxHeight: number = 1080,
  quality: number = 0.8
): Promise<File> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        
        // Calculate new dimensions
        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Failed to compress image'));
              return;
            }
            
            const compressedFile = new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now()
            });
            
            resolve(compressedFile);
          },
          'image/jpeg',
          quality
        );
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
  });
}

/**
 * Get file size in human-readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}