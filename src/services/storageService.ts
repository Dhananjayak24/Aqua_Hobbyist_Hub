export interface UploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

export class StorageService {
  private static MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
  private static ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

  public static async uploadImage(file: File): Promise<UploadResult> {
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
