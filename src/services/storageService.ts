import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';

export interface UploadResult {
  success: boolean;
  url?: string;
  storagePath?: string;
  error?: string;
}

export class StorageService {
  private static MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
  private static ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

  // Client-side WebP conversion and compression
  public static async compressImageToWebP(file: File, maxDimension: number = 1600, quality: number = 0.85): Promise<Blob> {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return file;
    }

    return new Promise((resolve) => {
      const img = new Image();
      const reader = new FileReader();

      reader.onload = (e) => {
        img.src = e.target?.result as string;
      };

      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            resolve(blob || file);
          },
          'image/webp',
          quality
        );
      };

      img.onerror = () => resolve(file);
      reader.readAsDataURL(file);
    });
  }

  // Upload image to Supabase Storage bucket or local fallback
  public static async uploadImage(
    file: File,
    options: {
      bucket?: 'listing-media' | 'seller-verification' | 'promotion-media';
      sellerId?: string;
      listingId?: string;
    } = {}
  ): Promise<UploadResult> {
    if (!this.ALLOWED_TYPES.includes(file.type)) {
      return {
        success: false,
        error: 'Invalid file format. Please upload JPG, PNG, or WebP image.',
      };
    }

    if (file.size > this.MAX_FILE_SIZE_BYTES) {
      return {
        success: false,
        error: 'Image is too large. Maximum allowed size is 5MB.',
      };
    }

    const supabase = getSupabaseClient();
    const bucketName = options.bucket || 'listing-media';

    // If Supabase is configured, upload directly to Supabase Object Storage
    if (isSupabaseConfigured() && supabase) {
      try {
        const compressedBlob = await this.compressImageToWebP(file);
        const sellerPath = options.sellerId || 'common';
        const listingPath = options.listingId || 'general';
        const randomId = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
        const filePath = `listings/${sellerPath}/${listingPath}/${randomId}.webp`;

        const { error: uploadError } = await supabase.storage
          .from(bucketName)
          .upload(filePath, compressedBlob, {
            contentType: 'image/webp',
            upsert: false,
          });

        if (uploadError) {
          console.warn('Supabase storage upload error:', uploadError);
          return { success: false, error: uploadError.message };
        }

        const { data: publicUrlData } = supabase.storage
          .from(bucketName)
          .getPublicUrl(filePath);

        return {
          success: true,
          url: publicUrlData.publicUrl,
          storagePath: filePath,
        };
      } catch (err: any) {
        console.warn('Storage upload exception:', err);
        return { success: false, error: err?.message || 'Failed to upload image' };
      }
    }

    // Graceful fallback for Local / Offline development simulation
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve({
          success: true,
          url: reader.result as string,
        });
      };
      reader.onerror = () => {
        resolve({
          success: false,
          error: 'Failed to process the image. Please try again.',
        });
      };
      reader.readAsDataURL(file);
    });
  }
}
