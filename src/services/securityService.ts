/**
 * Aqua Hobbyists Kudla — Security, Rate Limiting & Input Sanitization Service
 * Phase 10 Production Hardening
 */

export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export class SecurityService {
  /**
   * Rate limits an action by identifier key (e.g. phone number, session ID, IP/user ID).
   */
  public static checkRateLimit(
    key: string,
    action: 'OTP_REQUEST' | 'PURCHASE_REQUEST' | 'SEARCH' | 'ANALYTICS_EVENT' | 'LOGIN_ATTEMPT'
  ): { allowed: boolean; retryAfterSeconds: number } {
    const configs: Record<string, RateLimitConfig> = {
      OTP_REQUEST: { maxRequests: 3, windowMs: 60 * 1000 }, // Max 3 OTPs per minute per phone
      PURCHASE_REQUEST: { maxRequests: 10, windowMs: 60 * 1000 }, // Max 10 inquiries per minute
      SEARCH: { maxRequests: 40, windowMs: 60 * 1000 }, // Max 40 searches per minute
      ANALYTICS_EVENT: { maxRequests: 120, windowMs: 60 * 1000 }, // Max 120 events per minute
      LOGIN_ATTEMPT: { maxRequests: 5, windowMs: 60 * 1000 }, // Max 5 login tries per minute
    };

    const config = configs[action] || { maxRequests: 30, windowMs: 60 * 1000 };
    const compositeKey = `${action}:${key}`;
    const now = Date.now();

    const record = rateLimitStore.get(compositeKey);

    if (!record || now > record.resetTime) {
      rateLimitStore.set(compositeKey, { count: 1, resetTime: now + config.windowMs });
      return { allowed: true, retryAfterSeconds: 0 };
    }

    if (record.count >= config.maxRequests) {
      const retryAfter = Math.ceil((record.resetTime - now) / 1000);
      return { allowed: false, retryAfterSeconds: Math.max(1, retryAfter) };
    }

    record.count += 1;
    return { allowed: true, retryAfterSeconds: 0 };
  }

  /**
   * Sanitizes text strings to remove dangerous HTML, javascript: schemes, and script tags.
   */
  public static sanitizeText(input?: string, maxLength: number = 2000): string {
    if (!input || typeof input !== 'string') return '';

    return input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<[^>]+>/g, '') // Strip all HTML tags
      .replace(/javascript:/gi, '')
      .replace(/on\w+=/gi, '') // Strip inline event handlers
      .trim()
      .slice(0, maxLength);
  }

  /**
   * Validates and bounds monetary price amounts (INR).
   */
  public static validatePrice(price: any): { valid: boolean; price: number; error?: string } {
    const num = Number(price);
    if (isNaN(num) || num < 0) {
      return { valid: false, price: 0, error: 'Price cannot be negative.' };
    }
    if (num > 10000000) {
      return { valid: false, price: 0, error: 'Price exceeds maximum allowable limit.' };
    }
    return { valid: true, price: Math.round(num * 100) / 100 };
  }

  /**
   * Validates inventory stock quantity.
   */
  public static validateStock(stock: any): { valid: boolean; stock: number; error?: string } {
    const num = parseInt(String(stock), 10);
    if (isNaN(num) || num < 0) {
      return { valid: false, stock: 0, error: 'Stock quantity must be zero or positive.' };
    }
    if (num > 100000) {
      return { valid: false, stock: 0, error: 'Stock quantity exceeds maximum limit.' };
    }
    return { valid: true, stock: num };
  }

  /**
   * Validates an Indian 10-digit mobile number.
   */
  public static validateIndianPhone(phone: string): { valid: boolean; cleanPhone: string; error?: string } {
    const clean = (phone || '').replace(/\D/g, '').slice(-10);
    if (clean.length !== 10 || !/^[6-9]\d{9}$/.test(clean)) {
      return {
        valid: false,
        cleanPhone: clean,
        error: 'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.',
      };
    }
    return { valid: true, cleanPhone: clean };
  }

  /**
   * Validates Indian 6-digit postal PIN code.
   */
  public static validatePincode(pincode?: string): boolean {
    if (!pincode) return true;
    return /^[1-9][0-9]{5}$/.test(pincode.trim());
  }

  /**
   * Validates Coastal Karnataka geographic bounds.
   */
  public static validateCoastalCoordinates(lat?: number, lon?: number): boolean {
    if (lat === undefined || lon === undefined) return true;
    // Bounds for Dakshina Kannada & Udupi region: Lat 12.4 to 14.2, Lon 74.5 to 75.8
    return lat >= 12.0 && lat <= 14.5 && lon >= 74.0 && lon <= 76.5;
  }
}
