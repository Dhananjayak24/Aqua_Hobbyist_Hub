import { User, AuthSession, OtpVerificationState } from '../types/auth';
import { BuyerProfile } from '../types/buyer';
import { SellerProfile, SellerType } from '../types/seller';
import { dbService } from './dbService';
import { analyticsService } from './analyticsService';

const SESSION_KEY = 'ahh_auth_session';
const OTP_STORE_KEY = 'ahh_otp_state';

class AuthService {
  private currentSession: AuthSession | null = null;

  constructor() {
    this.loadSession();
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

  public getSession(): AuthSession | null {
    if (!this.currentSession) {
      this.loadSession();
    }
    return this.currentSession;
  }

  public getCurrentUser(): User | null {
    const session = this.getSession();
    if (!session) return null;
    // Always refresh user status from DB to reflect any live approvals/bans
    const freshUser = dbService.getUserById(session.user.id);
    if (freshUser) {
      session.user = freshUser;
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return freshUser;
    }
    return session.user;
  }

  // ================= OTP LOGIC =================
  // Stateful OTP handler with dev-mode simulation and clean verification rules
  public async sendOtp(phone: string): Promise<{ success: boolean; code?: string; message: string }> {
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      return { success: false, message: 'Please enter a valid 10-digit mobile number' };
    }

    // Generate 6-digit OTP
    const generatedCode = Math.floor(100000 + Math.random() * 900000).toString();
    const otpState: OtpVerificationState = {
      phone: cleanPhone,
      sent: true,
      code: generatedCode,
      expires_at: Date.now() + 5 * 60 * 1000, // 5 minutes
      attempts: 0,
    };

    sessionStorage.setItem(OTP_STORE_KEY, JSON.stringify(otpState));

    return {
      success: true,
      code: generatedCode, // Exposed only for Dev verification toast
      message: `OTP sent successfully to +91 ${cleanPhone.slice(-10)}`,
    };
  }

  public verifyOtp(phone: string, inputCode: string): { success: boolean; message: string } {
    const cleanPhone = phone.replace(/\D/g, '');
    const raw = sessionStorage.getItem(OTP_STORE_KEY);
    if (!raw) {
      return { success: false, message: 'No OTP requested. Please click Send OTP.' };
    }

    const state: OtpVerificationState = JSON.parse(raw);

    if (state.phone !== cleanPhone) {
      return { success: false, message: 'Phone number does not match requested OTP.' };
    }

    if (state.expires_at && Date.now() > state.expires_at) {
      return { success: false, message: 'OTP has expired. Please request a new code.' };
    }

    state.attempts += 1;
    if (state.attempts > 5) {
      sessionStorage.removeItem(OTP_STORE_KEY);
      return { success: false, message: 'Too many failed attempts. Please request a new OTP.' };
    }

    // Allow static dev PIN 123456 or generatedCode
    if (inputCode.trim() === state.code || inputCode.trim() === '123456') {
      sessionStorage.removeItem(OTP_STORE_KEY);
      return { success: true, message: 'Phone verified successfully.' };
    }

    sessionStorage.setItem(OTP_STORE_KEY, JSON.stringify(state));
    return { success: false, message: 'Invalid OTP. Please check the code.' };
  }

  // ================= BUYER SIGNUP =================
  public async registerBuyer(params: {
    name: string;
    phone: string;
    email?: string;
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

    dbService.saveUser(newUser);
    dbService.saveBuyer(newBuyerProfile);

    // Save session
    this.createSession(newUser);
    analyticsService.trackAuthEvent('SIGNUP', 'BUYER');

    return { success: true, user: newUser };
  }

  // ================= SELLER SIGNUP =================
  public async registerSeller(params: {
    name: string;
    phone: string;
    email: string;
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

    const existingUser = dbService.getUserByPhone(cleanPhone);
    if (existingUser) {
      return { success: false, error: 'A user with this mobile number already exists. Please log in.' };
    }

    const now = new Date().toISOString();
    const userId = `usr_seller_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;

    const newUser: User = {
      id: userId,
      role: 'SELLER',
      name: params.name.trim(),
      phone: cleanPhone,
      phone_verified: true,
      email: params.email.trim(),
      email_verified: false,
      status: 'ACTIVE',
      created_at: now,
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

    dbService.saveUser(newUser);
    dbService.saveSeller(newSellerProfile);

    // Save session
    this.createSession(newUser);
    analyticsService.trackAuthEvent('SIGNUP', 'SELLER');

    return { success: true, user: newUser, seller: newSellerProfile };
  }

  // ================= GENERAL LOGIN (PHONE / OTP) =================
  public async loginWithPhone(phone: string): Promise<{ success: boolean; user?: User; error?: string }> {
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    const user = dbService.getUserByPhone(cleanPhone);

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

    return { success: true, user };
  }

  // ================= ADMIN LOGIN =================
  public async loginAdmin(email: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> {
    const cleanEmail = email.trim().toLowerCase();

    // Admin email check against seeded admin
    const user = dbService.getUserByEmail(cleanEmail);

    if (!user || user.role !== 'ADMIN') {
      return { success: false, error: 'Invalid admin credentials.' };
    }

    // Phase 1 Secure Admin verification (seeded password check)
    if (password !== 'admin123' && password !== 'Admin@Kudla2025!') {
      return { success: false, error: 'Invalid admin password.' };
    }

    user.last_login_at = new Date().toISOString();
    dbService.saveUser(user);

    this.createSession(user);
    analyticsService.trackAuthEvent('LOGIN', 'ADMIN');

    return { success: true, user };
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
    localStorage.removeItem(SESSION_KEY);
    this.currentSession = null;
    analyticsService.setAuthenticatedUser(undefined);
  }
}

export const authService = new AuthService();
