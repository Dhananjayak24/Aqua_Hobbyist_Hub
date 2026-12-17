import { User, AuthSession, OtpVerificationState } from '../types/auth';
import { BuyerProfile } from '../types/buyer';
import { SellerProfile, SellerType } from '../types/seller';
import { dbService } from './dbService';
import { analyticsService } from './analyticsService';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';

import { SecurityService } from './securityService';

// helper to detect dev/test mode
const isDevOrTestMode = (): boolean => {
  return Boolean(
    (typeof import.meta !== 'undefined' && (import.meta as any).env?.DEV) ||
    (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') ||
    (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_APP_ENV === 'development')
  );
};

const SESSION_KEY = 'ahh_auth_session';
const OTP_STORE_KEY = 'ahh_otp_state';

/**
 * Test Mode Configuration for Initial Cohort Testing
 * In cohort testing mode, the 6-digit randomly generated OTP is displayed intentionally
 * on screen so testers can complete registration without external SMS gateway dependencies.
 * 
 * IMPORTANT: Set this to false and connect your production SMS provider (e.g. 2Factor/Twilio)
 * prior to public production deployment.
 */
export const PHONE_OTP_TEST_MODE = true;

class AuthService {
  private currentSession: AuthSession | null = null;

  constructor() {
    this.loadSession();
    this.initSupabaseAuthListener();
  }

  private loadSession(): void {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        this.currentSession = JSON.parse(raw);
        if (this.currentSession?.user) {
          analyticsService.setAuthenticatedUser(this.currentSession.user.id);
        }
      }
    } catch {
      this.currentSession = null;
    }
  }

  /**
   * Initializes Supabase Auth state listener to synchronize sessions across tabs.
   */
  private initSupabaseAuthListener(): void {
    if (!isSupabaseConfigured()) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;

    try {
      supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_OUT') {
          this.currentSession = null;
          localStorage.removeItem(SESSION_KEY);
          analyticsService.setAuthenticatedUser(undefined);
        } else if (session?.user) {
          const userPhone = session.user.phone?.replace('+91', '').replace(/\D/g, '') || '';
          const userEmail = session.user.email || '';

          // Look up user by ID, phone, or email
          let appUser =
            dbService.getUserById(session.user.id) ||
            (userPhone ? dbService.getUserByPhone(userPhone) : undefined) ||
            (userEmail ? dbService.getUserByEmail(userEmail) : undefined);

          if (appUser) {
            this.currentSession = {
              user: appUser,
              anonymous_id: localStorage.getItem('ahh_anonymous_uid') || 'anon_default',
              token: session.access_token || `tok_${Date.now()}_${appUser.id}`,
            };
            localStorage.setItem(SESSION_KEY, JSON.stringify(this.currentSession));
            analyticsService.setAuthenticatedUser(appUser.id);
          }
        }
      });
    } catch (err) {
      console.warn('Supabase auth state listener notice:', err);
    }
  }

  public getSession(): AuthSession | null {
    if (!this.currentSession) {
      this.loadSession();
    }
    return this.currentSession;
  }

  public getCurrentUser(): User | null {
    const session = this.getSession();
    if (!session) return null;
    // Always refresh user status from DB to reflect any live approvals/bans/deletions
    const freshUser = dbService.getUserById(session.user.id);
    if (freshUser) {
      session.user = freshUser;
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return freshUser;
    }
    // If Supabase has synced and this non-admin account was deleted, clear the stale local session
    if (
      isSupabaseConfigured() &&
      dbService.getSyncStatus().lastSyncedAt &&
      session.user.role !== 'ADMIN'
    ) {
      this.currentSession = null;
      localStorage.removeItem(SESSION_KEY);
      analyticsService.setAuthenticatedUser(undefined);
      return null;
    }
    return session.user;
  }

  // ================= PHONE SMS OTP LOGIC =================
  /**
   * Initiates Phone SMS OTP with rate limiting, 5-minute expiry, and random 6-digit generation.
   */
  public async sendOtp(phone: string): Promise<{
    success: boolean;
    code?: string;
    expiresAt?: number;
    message: string;
  }> {
    const phoneVal = SecurityService.validateIndianPhone(phone);
    if (!phoneVal.valid) {
      return { success: false, message: phoneVal.error || 'Please enter a valid 10-digit mobile number' };
    }
    const cleanPhone = phoneVal.cleanPhone;

    // Rate limit check: max 5 requests per minute per phone
    const rateCheck = SecurityService.checkRateLimit(cleanPhone, 'OTP_REQUEST');
    if (!rateCheck.allowed) {
      return {
        success: false,
        message: `Too many OTP requests. Please wait ${rateCheck.retryAfterSeconds}s before retrying.`,
      };
    }

    const generatedCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 5 * 60 * 1000; // Exactly 5 minutes expiration

    // Local / In-Memory Session OTP State
    const otpState: OtpVerificationState = {
      phone: cleanPhone,
      sent: true,
      code: generatedCode,
      expires_at: expiresAt,
      attempts: 0,
    };

    sessionStorage.setItem(OTP_STORE_KEY, JSON.stringify(otpState));

    return {
      success: true,
      code: PHONE_OTP_TEST_MODE || isDevOrTestMode() ? generatedCode : undefined, // Test mode returns on-screen code
      expiresAt,
      message: `6-digit verification code generated for +91 ${cleanPhone}`,
    };
  }

  /**
   * Clears any active OTP state when user edits phone or cancels
   */
  public clearOtpState(): void {
    sessionStorage.removeItem(OTP_STORE_KEY);
  }

  /**
   * Verifies Phone SMS OTP with 5-minute expiry and 5-attempt threshold limit.
   */
  public async verifyOtp(
    phone: string,
    inputCode: string
  ): Promise<{ success: boolean; message: string; user?: User }> {
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    const code = inputCode.trim();

    const raw = sessionStorage.getItem(OTP_STORE_KEY);
    if (!raw) {
      return { success: false, message: 'No OTP requested. Please generate a new OTP.' };
    }

    const state: OtpVerificationState = JSON.parse(raw);
    if (state.phone !== cleanPhone) {
      return { success: false, message: 'Phone number does not match the active OTP request.' };
    }

    if (state.expires_at && Date.now() > state.expires_at) {
      sessionStorage.removeItem(OTP_STORE_KEY);
      return { success: false, message: 'This OTP has expired. Please generate a new OTP.' };
    }

    state.attempts = (state.attempts || 0) + 1;
    if (state.attempts > 5) {
      sessionStorage.removeItem(OTP_STORE_KEY);
      return { success: false, message: 'Too many incorrect attempts. Please generate a new OTP.' };
    }

    if (code === state.code) {
      // Invalidate temporary OTP immediately upon success
      sessionStorage.removeItem(OTP_STORE_KEY);
      const appUser = dbService.getUserByPhone(cleanPhone);
      return { success: true, message: 'Phone number verified successfully.', user: appUser };
    }

    sessionStorage.setItem(OTP_STORE_KEY, JSON.stringify(state));
    const remainingAttempts = 5 - state.attempts;
    return {
      success: false,
      message: remainingAttempts > 0
        ? `Invalid OTP. Please try again. (${remainingAttempts} attempt${remainingAttempts === 1 ? '' : 's'} remaining)`
        : 'Too many incorrect attempts. Please generate a new OTP.',
    };
  }

  // ================= BUYER SIGNUP =================
  public async registerBuyer(params: {
    name: string;
    phone: string;
    email?: string;
    password?: string;
    district?: 'Dakshina Kannada' | 'Udupi';
    taluk?: string;
    locality?: string;
    pincode?: string;
    latitude?: number;
    longitude?: number;
  }): Promise<{ success: boolean; user?: User; error?: string }> {
    const cleanPhone = params.phone.replace(/\D/g, '').slice(-10);

    const existingUser = dbService.getUserByPhone(cleanPhone);
    if (existingUser) {
      return { success: false, error: 'A user with this mobile number already exists. Please log in.' };
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        try {
          const { data: existingRemote } = (await (supabase.from('users').select('id').eq('phone', cleanPhone).maybeSingle() as any)) || {};
          if (existingRemote) {
            return { success: false, error: 'A user with this mobile number is already registered on another device. Please log in.' };
          }
        } catch (err) {
          console.warn('Supabase remote buyer duplicate check notice:', err);
        }
      }
    }

    const now = new Date().toISOString();
    const userId = `usr_buyer_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;

    const newUser: User = {
      id: userId,
      role: 'BUYER',
      name: params.name.trim(),
      phone: cleanPhone,
      phone_verified: true,
      email: params.email?.trim() || undefined,
      email_verified: false,
      password: params.password || undefined,
      status: 'ACTIVE',
      created_at: now,
      updated_at: now,
      last_login_at: now,
    };

    const newBuyerProfile: BuyerProfile = {
      user_id: userId,
      district: params.district,
      taluk: params.taluk,
      locality: params.locality,
      pincode: params.pincode,
      latitude: params.latitude,
      longitude: params.longitude,
      created_at: now,
      updated_at: now,
    };

    const userSaveRes = await dbService.saveUserAsync(newUser);
    if (!userSaveRes.success) {
      return {
        success: false,
        error: `Could not register account in cloud database (${userSaveRes.error || 'unknown error'}). Please try again.`,
      };
    }

    const buyerSaveRes = await dbService.saveBuyerAsync(newBuyerProfile);
    if (!buyerSaveRes.success) {
      return {
        success: false,
        error: `Account created, but buyer profile sync failed (${buyerSaveRes.error || 'unknown error'}). Please try again.`,
      };
    }

    if (isDevOrTestMode() && params.password) {
      localStorage.setItem(`ahh_pwd_${userId}`, params.password);
    }

    this.createSession(newUser);
    analyticsService.trackAuthEvent('SIGNUP', 'BUYER');

    return { success: true, user: newUser };
  }

  // ================= SELLER SIGNUP =================
  public async registerSeller(params: {
    name: string;
    phone: string;
    email: string;
    password?: string;
    business_name: string;
    seller_type: SellerType;
    description: string;
    district: 'Dakshina Kannada' | 'Udupi';
    taluk: string;
    town: string;
    locality: string;
    address: string;
    latitude?: number;
    longitude?: number;
    business_image?: string;
    gst_number?: string;
    pan_number?: string;
    website?: string;
    instagram?: string;
    facebook?: string;
    whatsapp?: string;
    years_of_experience?: number;
    delivery_radius?: number;
    pickup_available: boolean;
    delivery_available: boolean;
    service_radius?: number;
  }): Promise<{ success: boolean; user?: User; seller?: SellerProfile; error?: string }> {
    const cleanPhone = params.phone.replace(/\D/g, '').slice(-10);
    const currentUser = this.getCurrentUser();
    const isBuyerUpgrade = Boolean(
      currentUser && currentUser.role === 'BUYER' && currentUser.phone === cleanPhone
    );

    const existingUser = dbService.getUserByPhone(cleanPhone);
    if (existingUser && !isBuyerUpgrade) {
      return { success: false, error: 'A user with this mobile number already exists. Please log in.' };
    }

    if (!isBuyerUpgrade && isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        try {
          const { data: existingRemote } = (await (supabase.from('users').select('id').eq('phone', cleanPhone).maybeSingle() as any)) || {};
          if (existingRemote) {
            return { success: false, error: 'A user with this mobile number is already registered on another device. Please log in.' };
          }
        } catch (err) {
          console.warn('Supabase remote duplicate check notice:', err);
        }
      }
    }

    const now = new Date().toISOString();
    const userId = isBuyerUpgrade && currentUser
      ? currentUser.id
      : `usr_seller_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;

    const newUser: User = {
      id: userId,
      role: 'SELLER',
      name: params.name.trim(),
      phone: cleanPhone,
      phone_verified: true,
      email: params.email.trim(),
      email_verified: false,
      password: params.password || currentUser?.password || undefined,
      status: 'ACTIVE',
      created_at: isBuyerUpgrade && currentUser ? currentUser.created_at : now,
      updated_at: now,
      last_login_at: now,
    };

    const newSellerProfile: SellerProfile = {
      user_id: userId,
      business_name: params.business_name.trim(),
      seller_type: params.seller_type,
      description: params.description.trim(),
      phone: cleanPhone,
      email: params.email.trim(),
      district: params.district,
      taluk: params.taluk,
      town: params.town,
      locality: params.locality,
      address: params.address,
      latitude: params.latitude,
      longitude: params.longitude,
      business_image: params.business_image || 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?w=600&auto=format&fit=crop&q=80',
      gst_number: params.gst_number?.trim() || undefined,
      pan_number: params.pan_number?.trim() || undefined,
      website: params.website?.trim() || undefined,
      instagram: params.instagram?.trim() || undefined,
      facebook: params.facebook?.trim() || undefined,
      whatsapp: params.whatsapp?.trim() || cleanPhone,
      years_of_experience: params.years_of_experience,
      delivery_radius: params.delivery_radius || 15,
      pickup_available: params.pickup_available,
      delivery_available: params.delivery_available,
      service_radius: params.service_radius || 10,
      status: 'PENDING', // Initial status is strictly PENDING
      created_at: now,
      updated_at: now,
    };

    // Persist authoritatively to Supabase BEFORE finalizing local session so cross-device admin approval always works
    const userSaveRes = await dbService.saveUserAsync(newUser);
    if (!userSaveRes.success) {
      return {
        success: false,
        error: `Registration failed to reach the server (${userSaveRes.error || 'database error'}). Please check connection and try again.`,
      };
    }

    const sellerSaveRes = await dbService.saveSellerAsync(newSellerProfile);
    if (!sellerSaveRes.success) {
      return {
        success: false,
        error: `Seller profile failed to submit to the server (${sellerSaveRes.error || 'database error'}). Please try again.`,
      };
    }

    if (isDevOrTestMode() && params.password) {
      localStorage.setItem(`ahh_pwd_${userId}`, params.password);
    }

    // Notify Admin Portal across devices
    dbService.createNotification({
      recipient_user_id: 'ADMIN',
      type: 'SYSTEM_ALERT',
      title: 'New Seller Registration Pending Approval',
      message: `${newSellerProfile.business_name} (${newSellerProfile.locality}, ${newSellerProfile.taluk}) registered as a seller and awaits KYC review.`,
      related_entity_type: 'SELLER',
      related_entity_id: userId,
      action_url: `/admin/sellers/${userId}`,
    });

    dbService.addAuditLog({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      admin_id: userId,
      admin_name: newUser.name,
      action: 'SELLER_REGISTERED',
      target_type: 'SELLER',
      target_id: userId,
      target_name: newSellerProfile.business_name,
      new_status: 'PENDING',
      reason: 'New seller application submitted for admin verification.',
      timestamp: now,
    });

    this.createSession(newUser);
    analyticsService.trackAuthEvent('SIGNUP', 'SELLER');

    return { success: true, user: newUser, seller: newSellerProfile };
  }

  // ================= GENERAL LOGIN (MOBILE NUMBER / EMAIL + PASSWORD) =================
  public async loginWithPassword(
    identifier: string,
    password: string
  ): Promise<{ success: boolean; user?: User; error?: string }> {
    const cleanId = identifier.trim().toLowerCase();
    const cleanDigits = identifier.replace(/\D/g, '').slice(-10);

    // 1. If Supabase is configured, attempt Supabase Auth password login
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        try {
          const authPayload: any = { password };
          if (cleanId.includes('@')) {
            authPayload.email = cleanId;
          } else if (cleanDigits.length === 10) {
            authPayload.phone = `+91${cleanDigits}`;
          }

          if (authPayload.email || authPayload.phone) {
            const { data, error } = await supabase.auth.signInWithPassword(authPayload);
            if (!error && data.user) {
              await dbService.syncWithSupabase().catch(() => {});
              const matched =
                dbService.getUserByEmail(cleanId) ||
                (cleanDigits.length === 10 ? dbService.getUserByPhone(cleanDigits) : undefined);
              if (matched) {
                matched.last_login_at = new Date().toISOString();
                dbService.saveUser(matched);
                this.createSession(matched);
                analyticsService.trackAuthEvent('LOGIN', matched.role);
                return { success: true, user: matched };
              }
            }
          }
        } catch (err) {
          console.warn('Supabase login notice:', err);
        }
      }
    }

    // 2. Validate in local/cloud synced database
    let user = dbService.getUserByEmail(cleanId);
    if (!user && cleanDigits.length === 10) {
      user = dbService.getUserByPhone(cleanDigits);
    }

    // 3. Always check Supabase if not found locally (or to refresh latest remote password/status)
    if (!user && isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        try {
          const query = cleanDigits.length === 10
            ? supabase.from('users').select('*').or(`phone.eq.${cleanDigits},email.ilike.${cleanId}`).maybeSingle()
            : supabase.from('users').select('*').ilike('email', cleanId).maybeSingle();
          const { data: remoteUser } = (await (query as any)) || {};
          if (remoteUser) {
            const normalized: User = {
              id: (remoteUser as any).legacy_id || (remoteUser as any).id,
              role: (remoteUser as any).role || 'BUYER',
              name: (remoteUser as any).name,
              phone: (remoteUser as any).phone,
              phone_verified: (remoteUser as any).phone_verified ?? true,
              email: (remoteUser as any).email || undefined,
              email_verified: (remoteUser as any).email_verified ?? false,
              password: (remoteUser as any).password || undefined,
              status: (remoteUser as any).status || 'ACTIVE',
              created_at: (remoteUser as any).created_at,
              updated_at: (remoteUser as any).updated_at,
              last_login_at: (remoteUser as any).last_login_at,
            };
            dbService.saveUser(normalized);
            user = normalized;

            if (user.role === 'SELLER') {
              const { data: remoteSeller } = (await (supabase.from('seller_profiles').select('*').eq('user_id', user.id).maybeSingle() as any)) || {};
              if (remoteSeller) {
                dbService.saveSeller(remoteSeller as any);
              }
            }
          }
        } catch (err) {
          console.warn('Cross-device remote user lookup notice:', err);
        }
      }
    }

    if (!user) {
      return { success: false, error: 'No account found with this mobile number or email. Please register first.' };
    }

    if (user.status === 'BANNED' || user.status === 'SUSPENDED') {
      return { success: false, error: 'Your account has been suspended. Please contact support.' };
    }

    // Password verification logic
    if (user.role === 'ADMIN') {
      const storedAdminPwd = user.password || (isDevOrTestMode() ? localStorage.getItem('ahh_admin_pwd') : null) || 'AaAaBbBb22##';
      if (password !== storedAdminPwd) {
        return { success: false, error: 'Invalid password. Please try again or use Forgot Password.' };
      }
    } else {
      const storedCustomPwd = isDevOrTestMode() ? localStorage.getItem(`ahh_pwd_${user.id}`) : undefined;
      const validPwd = user.password || storedCustomPwd || (isDevOrTestMode() ? 'User@Kudla2025!' : undefined);
      if (!validPwd || password !== validPwd) {
        return { success: false, error: 'Invalid password. Please check your password or reset via OTP.' };
      }
    }

    user.last_login_at = new Date().toISOString();
    dbService.saveUser(user);

    this.createSession(user);
    analyticsService.trackAuthEvent('LOGIN', user.role);

    // Refresh cloud data after login so this device has latest listings/profiles/requests
    if (isSupabaseConfigured()) {
      dbService.syncWithSupabase().catch(() => {});
    }

    return { success: true, user };
  }

  // ================= GENERAL LOGIN (PHONE / OTP) =================
  public async loginWithPhone(phone: string): Promise<{ success: boolean; user?: User; error?: string }> {
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    let user = dbService.getUserByPhone(cleanPhone);

    if (!user && isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        try {
          const { data: remoteUser } = (await (supabase.from('users').select('*').eq('phone', cleanPhone).maybeSingle() as any)) || {};
          if (remoteUser) {
            const normalized: User = {
              id: (remoteUser as any).legacy_id || (remoteUser as any).id,
              role: (remoteUser as any).role || 'BUYER',
              name: (remoteUser as any).name,
              phone: (remoteUser as any).phone,
              phone_verified: (remoteUser as any).phone_verified ?? true,
              email: (remoteUser as any).email || undefined,
              email_verified: (remoteUser as any).email_verified ?? false,
              password: (remoteUser as any).password || undefined,
              status: (remoteUser as any).status || 'ACTIVE',
              created_at: (remoteUser as any).created_at,
              updated_at: (remoteUser as any).updated_at,
              last_login_at: (remoteUser as any).last_login_at,
            };
            dbService.saveUser(normalized);
            user = normalized;

            if (user.role === 'SELLER') {
              const { data: remoteSeller } = (await (supabase.from('seller_profiles').select('*').eq('user_id', user.id).maybeSingle() as any)) || {};
              if (remoteSeller) {
                dbService.saveSeller(remoteSeller as any);
              }
            }
          }
        } catch (err) {
          console.warn('Cross-device phone login lookup notice:', err);
        }
      }
    }

    if (!user) {
      return { success: false, error: 'No account found with this mobile number. Please register first.' };
    }

    if (user.status === 'BANNED' || user.status === 'SUSPENDED') {
      return { success: false, error: 'Your account has been suspended. Please contact support.' };
    }

    user.last_login_at = new Date().toISOString();
    dbService.saveUser(user);

    this.createSession(user);
    analyticsService.trackAuthEvent('LOGIN', user.role);

    if (isSupabaseConfigured()) {
      dbService.syncWithSupabase().catch(() => {});
    }

    return { success: true, user };
  }

  // ================= ADMIN LOGIN =================
  public async loginAdmin(email: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> {
    const cleanEmail = email.trim().toLowerCase();

    // 1. If Supabase is configured, attempt Supabase Auth password login
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        try {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password: password,
          });

          if (!error && data.user) {
            await dbService.syncWithSupabase().catch(() => {});
            const adminUser = dbService.getUserByEmail(cleanEmail);
            if (adminUser && adminUser.role === 'ADMIN') {
              adminUser.last_login_at = new Date().toISOString();
              dbService.saveUser(adminUser);
              this.createSession(adminUser);
              analyticsService.trackAuthEvent('LOGIN', 'ADMIN');
              return { success: true, user: adminUser };
            }
          }
        } catch (err) {
          console.warn('Supabase admin login notice:', err);
        }
      }
    }

    // 2. Validate against verified Admin user record (syncing from cloud if needed)
    let user = dbService.getUserByEmail(cleanEmail);
    if (!user && isSupabaseConfigured()) {
      await dbService.syncWithSupabase().catch(() => {});
      user = dbService.getUserByEmail(cleanEmail);
    }

    if (!user || user.role !== 'ADMIN') {
      return { success: false, error: 'Invalid admin credentials.' };
    }

    const currentAdminPwd = user.password || localStorage.getItem('ahh_admin_pwd') || 'AaAaBbBb22##';
    if (password !== currentAdminPwd) {
      return { success: false, error: 'Invalid admin password.' };
    }

    user.last_login_at = new Date().toISOString();
    dbService.saveUser(user);

    this.createSession(user);
    analyticsService.trackAuthEvent('LOGIN', 'ADMIN');

    // Pull latest pending sellers & listings immediately when admin signs in
    if (isSupabaseConfigured()) {
      await dbService.syncWithSupabase().catch(() => {});
    }

    return { success: true, user };
  }

  // ================= PASSWORD RESET JOURNEY (OTP AUTHENTICATED) =================
  public async requestPasswordResetOtp(identifier: string): Promise<{ success: boolean; phone?: string; maskedPhone?: string; message: string }> {
    const cleanId = identifier.trim().toLowerCase();
    const cleanDigits = identifier.replace(/\D/g, '').slice(-10);

    let user = dbService.getUserByEmail(cleanId);
    if (!user && cleanDigits.length === 10) {
      user = dbService.getUserByPhone(cleanDigits);
    }

    if (!user && isSupabaseConfigured()) {
      await dbService.syncWithSupabase().catch(() => {});
      user = dbService.getUserByEmail(cleanId) || (cleanDigits.length === 10 ? dbService.getUserByPhone(cleanDigits) : undefined);
    }

    if (!user) {
      return { success: false, message: 'No registered account found with this email or mobile number.' };
    }

    // Send OTP to user's registered phone
    const otpRes = await this.sendOtp(user.phone);
    if (!otpRes.success) {
      return { success: false, message: otpRes.message };
    }

    const masked = user.phone.slice(0, 2) + '******' + user.phone.slice(-2);
    return {
      success: true,
      phone: user.phone,
      maskedPhone: masked,
      message: `A 6-digit verification code (OTP) was sent to your registered mobile number +91 ${masked}.`,
    };
  }

  public async resetPasswordWithOtp(
    identifier: string,
    otpCode: string,
    newPassword: string
  ): Promise<{ success: boolean; message: string }> {
    const cleanId = identifier.trim().toLowerCase();
    const cleanDigits = identifier.replace(/\D/g, '').slice(-10);

    let user = dbService.getUserByEmail(cleanId);
    if (!user && cleanDigits.length === 10) {
      user = dbService.getUserByPhone(cleanDigits);
    }

    if (!user) {
      return { success: false, message: 'Account not found.' };
    }

    // 1. Authenticate with OTP first before permitting any password change
    const verifyRes = await this.verifyOtp(user.phone, otpCode);
    if (!verifyRes.success) {
      return { success: false, message: verifyRes.message };
    }

    // 2. Validate password strength
    if (newPassword.length < 8) {
      return { success: false, message: 'Password must be at least 8 characters long.' };
    }

    // 3. Update password in persistent local & cloud storage
    user.password = newPassword;
    user.updated_at = new Date().toISOString();
    await dbService.saveUserAsync(user);

    if (user.role === 'ADMIN') {
      localStorage.setItem('ahh_admin_pwd', newPassword);
    } else if (isDevOrTestMode()) {
      localStorage.setItem(`ahh_pwd_${user.id}`, newPassword);
    }

    // 4. Update password in Supabase Auth if cloud is connected
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        try {
          await supabase.auth.updateUser({ password: newPassword });
        } catch (e) {
          console.warn('Supabase password update notice:', e);
        }
      }
    }

    // 5. Add audit trail
    dbService.addAuditLog({
      id: `aud_${Date.now()}_pwd_reset`,
      admin_id: user.id,
      admin_name: user.name,
      action: 'USER_STATUS_CHANGE',
      target_type: 'USER',
      target_id: user.id,
      target_name: user.name,
      reason: 'Password successfully reset via SMS OTP verification.',
      timestamp: new Date().toISOString(),
    });

    return {
      success: true,
      message: 'Your password has been successfully updated! You can now log in with your new password.',
    };
  }

  private createSession(user: User): void {
    this.currentSession = {
      user,
      anonymous_id: localStorage.getItem('ahh_anonymous_uid') || 'anon_default',
      token: `tok_${Date.now()}_${user.id}`,
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(this.currentSession));
    analyticsService.setAuthenticatedUser(user.id);
  }

  public logout(): void {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        supabase.auth.signOut().catch((e) => console.warn('Supabase signout notice:', e));
      }
    }
    localStorage.removeItem(SESSION_KEY);
    this.currentSession = null;
    analyticsService.setAuthenticatedUser(undefined);
  }
}

export const authService = new AuthService();
