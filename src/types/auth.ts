export type UserRole = 'BUYER' | 'SELLER' | 'ADMIN';

export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'BANNED';

export interface User {
  id: string;
  role: UserRole;
  name: string;
  phone: string;
  phone_verified: boolean;
  email?: string;
  email_verified: boolean;
  password?: string;
  status: UserStatus;
  created_at: string;
  updated_at: string;
  last_login_at: string;
}

export interface AuthSession {
  user: User;
  token?: string;
  anonymous_id: string;
}

export interface OtpVerificationState {
  phone: string;
  sent: boolean;
  code?: string; // only in dev simulation
  expires_at?: number;
  attempts: number;
}
