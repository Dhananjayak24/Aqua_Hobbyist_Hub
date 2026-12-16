import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, UserRole } from '../types/auth';
import { BuyerProfile } from '../types/buyer';
import { SellerProfile, SellerType } from '../types/seller';
import { authService } from '../services/authService';
import { dbService } from '../services/dbService';
import { analyticsService } from '../services/analyticsService';
import { realtimeService } from '../services/realtimeService';
import { isSupabaseConfigured } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  buyerProfile: BuyerProfile | null;
  sellerProfile: SellerProfile | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isSeller: boolean;
  isBuyer: boolean;
  isLoading: boolean;
  loginWithPassword: (identifier: string, password: string) => Promise<{ success: boolean; user?: User; error?: string }>;
  loginWithPhone: (phone: string) => Promise<{ success: boolean; error?: string }>;
  loginAdmin: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  registerBuyer: (params: {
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
  }) => Promise<{ success: boolean; error?: string }>;
  registerSeller: (params: {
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
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  refreshProfiles: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function isSameJson(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [buyerProfile, setBuyerProfile] = useState<BuyerProfile | null>(null);
  const [sellerProfile, setSellerProfile] = useState<SellerProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadUserData = useCallback((currentUser: User | null) => {
    if (!currentUser) {
      setUser((prev) => (prev === null ? prev : null));
      setBuyerProfile((prev) => (prev === null ? prev : null));
      setSellerProfile((prev) => (prev === null ? prev : null));
      analyticsService.setAuthenticatedUser(undefined);
      return;
    }

    setUser((prev) => (isSameJson(prev, currentUser) ? prev : currentUser));

    let sId: string | undefined = undefined;
    if (currentUser.role === 'BUYER') {
      const bProfile = dbService.getBuyerByUserId(currentUser.id) || null;
      setBuyerProfile((prev) => (isSameJson(prev, bProfile) ? prev : bProfile));
    } else {
      setBuyerProfile((prev) => (prev === null ? prev : null));
    }

    if (currentUser.role === 'SELLER') {
      const sProfile = dbService.getSellerByUserId(currentUser.id) || null;
      setSellerProfile((prev) => (isSameJson(prev, sProfile) ? prev : sProfile));
      sId = sProfile?.user_id;
    } else {
      setSellerProfile((prev) => (prev === null ? prev : null));
    }

    analyticsService.setAuthenticatedUser({
      id: currentUser.id,
      role: currentUser.role,
      sellerId: sId,
    });
  }, []);

  const refreshProfiles = useCallback(() => {
    const currentUser = authService.getCurrentUser();
    loadUserData(currentUser);
  }, [loadUserData]);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    loadUserData(currentUser);
    setIsLoading(false);

    const unsubscribe = dbService.subscribe(() => {
      const freshUser = authService.getCurrentUser();
      loadUserData(freshUser);
    });

    return () => {
      unsubscribe();
    };
  }, [loadUserData]);

  useEffect(() => {
    if (!user || user.role !== 'SELLER' || !isSupabaseConfigured()) return;

    const unsubProfile = realtimeService.subscribeToSellerProfileStatus(user.id, () => {
      dbService.syncWithSupabase()
        .then(() => {
          refreshProfiles();
        })
        .catch(() => {});
    });

    return () => {
      unsubProfile();
    };
  }, [user?.id, user?.role, refreshProfiles]);

  const loginWithPassword = async (identifier: string, pass: string) => {
    const res = await authService.loginWithPassword(identifier, pass);
    if (res.success && res.user) {
      loadUserData(res.user);
      return { success: true, user: res.user };
    }
    return { success: false, error: res.error };
  };

  const loginWithPhone = async (phone: string) => {
    const res = await authService.loginWithPhone(phone);
    if (res.success && res.user) {
      loadUserData(res.user);
      return { success: true };
    }
    return { success: false, error: res.error };
  };

  const loginAdmin = async (email: string, pass: string) => {
    const res = await authService.loginAdmin(email, pass);
    if (res.success && res.user) {
      loadUserData(res.user);
      return { success: true };
    }
    return { success: false, error: res.error };
  };

  const registerBuyer = async (params: any) => {
    const res = await authService.registerBuyer(params);
    if (res.success && res.user) {
      loadUserData(res.user);
      return { success: true };
    }
    return { success: false, error: res.error };
  };

  const registerSeller = async (params: any) => {
    const res = await authService.registerSeller(params);
    if (res.success && res.user) {
      loadUserData(res.user);
      return { success: true };
    }
    return { success: false, error: res.error };
  };

  const logout = () => {
    authService.logout();
    loadUserData(null);
  };

  const role = user?.role || null;
  const isAuthenticated = !!user;
  const isAdmin = role === 'ADMIN';
  const isSeller = role === 'SELLER';
  const isBuyer = role === 'BUYER';

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        buyerProfile,
        sellerProfile,
        isAuthenticated,
        isAdmin,
        isSeller,
        isBuyer,
        isLoading,
        loginWithPassword,
        loginWithPhone,
        loginAdmin,
        registerBuyer,
        registerSeller,
        logout,
        refreshProfiles,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
