import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';

export interface UploadResult {
  success: boolean;
  url?: string;
  storagePath?: string;
  error?: string;
}

interface CompressedImageResult {
  blob: Blob;
  contentType: string;
  ext: string;
  decoded: boolean;
}

export class StorageService {
  public static readonly MAX_RAW_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB raw phone camera input
  public static readonly MAX_COMPRESSED_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB uploaded ceiling
  private static readonly ALLOWED_TYPES = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/avif',
    'image/heic',
    'image/heif',
  ];
  private static readonly ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.heic', '.heif'];

  private static isHeicFile(file: File): boolean {
    const type = (file.type || '').toLowerCase();
    const name = (file.name || '').toLowerCase();
    return (
      type === 'image/heic' ||
      type === 'image/heif' ||
      name.endsWith('.heic') ||
      name.endsWith('.heif')
    );
  }

  private static isSupportedImage(file: File): boolean {
    const type = (file.type || '').toLowerCase();
    if (type && this.ALLOWED_TYPES.includes(type)) return true;
    const name = (file.name || '').toLowerCase();
    return this.ALLOWED_EXTENSIONS.some((ext) => name.endsWith(ext));
  }

  // Client-side resize + WebP compression using object URLs (memory-safe for 15-20MB phone photos)
  private static async compressImageInternal(
    file: File,
    maxDimension: number = 1600,
    quality: number = 0.82
  ): Promise<CompressedImageResult> {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return {
        blob: file,
        contentType: file.type || 'image/jpeg',
        ext: 'jpg',
        decoded: false,
      };
    }

    return new Promise((resolve) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);

      const cleanup = () => {
        URL.revokeObjectURL(objectUrl);
      };

      img.onload = () => {
        try {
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
          canvas.width = Math.max(1, width);
          canvas.height = Math.max(1, height);
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            cleanup();
            resolve({
              blob: file,
              contentType: file.type || 'image/jpeg',
              ext: 'jpg',
              decoded: false,
            });
            return;
          }

          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          canvas.toBlob(
            (webpBlob) => {
              if (webpBlob && webpBlob.type === 'image/webp') {
                cleanup();
                resolve({
                  blob: webpBlob,
                  contentType: 'image/webp',
                  ext: 'webp',
                  decoded: true,
                });
                return;
              }

              // Fallback to JPEG if browser cannot encode WebP
              canvas.toBlob(
                (jpegBlob) => {
                  cleanup();
                  if (jpegBlob) {
                    resolve({
                      blob: jpegBlob,
                      contentType: 'image/jpeg',
                      ext: 'jpg',
                      decoded: true,
                    });
                  } else {
                    resolve({
                      blob: file,
                      contentType: file.type || 'image/jpeg',
                      ext: 'jpg',
                      decoded: false,
                    });
                  }
                },
                'image/jpeg',
                quality
              );
            },
            'image/webp',
            quality
          );
        } catch {
          cleanup();
          resolve({
            blob: file,
            contentType: file.type || 'image/jpeg',
            ext: 'jpg',
            decoded: false,
          });
        }
      };

      img.onerror = () => {
        cleanup();
        resolve({
          blob: file,
          contentType: file.type || 'image/jpeg',
          ext: 'jpg',
          decoded: false,
        });
      };

      img.src = objectUrl;
    });
  }

  // Public helper kept for backward compatibility
  public static async compressImageToWebP(
    file: File,
    maxDimension: number = 1600,
    quality: number = 0.82
  ): Promise<Blob> {
    const res = await this.compressImageInternal(file, maxDimension, quality);
    return res.blob;
  }

  // Upload image to Supabase Storage bucket or compressed local fallback
  public static async uploadImage(
    file: File,
    options: {
      bucket?: 'listing-media' | 'seller-verification' | 'promotion-media';
      sellerId?: string;
      listingId?: string;
    } = {}
  ): Promise<UploadResult> {
    if (!this.isSupportedImage(file)) {
      return {
        success: false,
        error: 'Unsupported format. Please upload JPG, PNG, WebP, AVIF, or HEIC (iOS) image.',
      };
    }

    if (file.size > this.MAX_RAW_FILE_SIZE_BYTES) {
      return {
        success: false,
        error: 'Photo is larger than 20 MB. Please select a smaller image.',
      };
    }

    // Compress first so high-res phone camera shots (6-20 MB) shrink cleanly before upload
    let compressed = await this.compressImageInternal(file, 1600, 0.82);

    if (this.isHeicFile(file) && !compressed.decoded) {
      return {
        success: false,
        error:
          'This HEIC photo could not be converted in this browser. Please upload a JPG/PNG photo or set phone camera format to Most Compatible.',
      };
    }

    // Second pass at slightly tighter dimensions/quality if still over 5 MB
    if (compressed.blob.size > this.MAX_COMPRESSED_SIZE_BYTES) {
      compressed = await this.compressImageInternal(file, 1200, 0.7);
    }

    if (compressed.blob.size > this.MAX_COMPRESSED_SIZE_BYTES) {
      return {
        success: false,
        error: 'Compressed image still exceeds 5 MB. Please crop or pick a smaller photo.',
      };
    }

    const supabase = getSupabaseClient();
    const bucketName = options.bucket || 'listing-media';

    // If Supabase is configured, upload directly to Supabase Object Storage
    if (isSupabaseConfigured() && supabase) {
      try {
        const sellerPath = options.sellerId || 'common';
        const listingPath = options.listingId || 'general';
        const randomId = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
        const filePath = `listings/${sellerPath}/${listingPath}/${randomId}.${compressed.ext}`;

        const { error: uploadError } = await supabase.storage
          .from(bucketName)
          .upload(filePath, compressed.blob, {
            contentType: compressed.contentType,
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

    // Graceful fallback for Local / Offline development simulation (uses already-compressed blob)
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
      reader.readAsDataURL(compressed.blob);
    });
  }
}
