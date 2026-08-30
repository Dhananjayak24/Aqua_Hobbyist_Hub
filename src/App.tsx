import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { LocationProvider } from './context/LocationContext';
import { WishlistProvider } from './context/WishlistContext';
import { CartProvider } from './context/CartContext';
import { Navbar } from './components/common/Navbar';
import { MobileNav } from './components/common/MobileNav';
import { Footer } from './components/common/Footer';
import { LocationPicker } from './components/common/LocationPicker';
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Public & Marketplace Pages
import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import { SellersDirectoryPage } from './pages/SellersDirectoryPage';
import { SearchPage } from './pages/SearchPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { SellerPublicProfilePage } from './pages/seller/SellerPublicProfilePage';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';
import { AdminLoginPage } from './pages/auth/AdminLoginPage';

// Buyer Pages
import { BuyerAccountPage } from './pages/buyer/BuyerAccountPage';
import { WishlistPage } from './pages/buyer/WishlistPage';
import { CartPage } from './pages/buyer/CartPage';
import { BuyerRequestsPage } from './pages/buyer/BuyerShells';

// Seller Pages
import { SellerDashboardPage } from './pages/seller/SellerDashboardPage';
import { SellerProfilePage } from './pages/seller/SellerProfilePage';
import { SellerListingsPage } from './pages/seller/SellerListingsPage';
import { ListingFormPage } from './pages/seller/ListingFormPage';
import { SellerInventoryPage } from './pages/seller/SellerInventoryPage';
import { SellerRequestsPage } from './pages/seller/SellerShells';

// Admin Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminListingsPage } from './pages/admin/AdminListingsPage';
import { AdminListingReviewPage } from './pages/admin/AdminListingReviewPage';
import { AdminSellersPage } from './pages/admin/AdminSellersPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminSpeciesPage } from './pages/admin/AdminSpeciesPage';
import { AdminLocationsPage } from './pages/admin/AdminLocationsPage';
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage';

// Legal Pages
import {
  PrivacyPolicyPage,
  TermsPage,
  SellerTermsPage,
  BuyerTermsPage,
  CookiePolicyPage,
  RestrictedSpeciesPage,
  ReportListingPage,
} from './pages/legal/LegalPages';

const AppLayout: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin') && location.pathname !== '/admin/login';

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hide standard navbar & footer in admin portal for clean focused workspace */}
      {!isAdminRoute && <Navbar />}
      <LocationPicker />

      <div className="flex-1">
        <Routes>
          {/* Public Marketplace Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/seller/:id" element={<SellerPublicProfilePage />} />
          <Route path="/fish" element={<CategoryPage />} />
          <Route path="/accessories" element={<CategoryPage />} />
          <Route path="/food" element={<CategoryPage />} />
          <Route path="/plants" element={<CategoryPage />} />
          <Route path="/services" element={<CategoryPage />} />
          <Route path="/sellers" element={<SellersDirectoryPage />} />

          {/* Authentication Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Buyer Routes */}
          <Route
            path="/account"
            element={
              <ProtectedRoute allowedRoles={['BUYER', 'SELLER', 'ADMIN']}>
                <BuyerAccountPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account/profile"
            element={
              <ProtectedRoute allowedRoles={['BUYER', 'SELLER', 'ADMIN']}>
                <BuyerAccountPage />
              </ProtectedRoute>
            }
          />
          <Route path="/account/wishlist" element={<WishlistPage />} />
          <Route path="/account/cart" element={<CartPage />} />
          <Route
            path="/account/requests"
            element={
              <ProtectedRoute allowedRoles={['BUYER', 'SELLER', 'ADMIN']}>
                <BuyerRequestsPage />
              </ProtectedRoute>
            }
          />

          {/* Seller Protected Routes */}
          <Route path="/seller" element={<Navigate to="/seller/dashboard" replace />} />
          <Route
            path="/seller/dashboard"
            element={
              <ProtectedRoute allowedRoles={['SELLER', 'ADMIN']}>
                <SellerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seller/profile"
            element={
              <ProtectedRoute allowedRoles={['SELLER', 'ADMIN']}>
                <SellerProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seller/listings"
            element={
              <ProtectedRoute allowedRoles={['SELLER', 'ADMIN']}>
                <SellerListingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seller/listings/new"
            element={
              <ProtectedRoute allowedRoles={['SELLER', 'ADMIN']}>
                <ListingFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seller/listings/edit/:id"
            element={
              <ProtectedRoute allowedRoles={['SELLER', 'ADMIN']}>
                <ListingFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seller/inventory"
            element={
              <ProtectedRoute allowedRoles={['SELLER', 'ADMIN']}>
                <SellerInventoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seller/requests"
            element={
              <ProtectedRoute allowedRoles={['SELLER', 'ADMIN']}>
                <SellerRequestsPage />
              </ProtectedRoute>
            }
          />

          {/* Admin Protected Routes */}
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/listings"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminListingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/listings/review/:id"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminListingReviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/sellers"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminSellersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminUsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminCategoriesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/species"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminSpeciesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/locations"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminLocationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/audit-logs"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminAuditLogsPage />
              </ProtectedRoute>
            }
          />

          {/* Legal Pages */}
          <Route path="/legal/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/legal/terms" element={<TermsPage />} />
          <Route path="/legal/seller-terms" element={<SellerTermsPage />} />
          <Route path="/legal/buyer-terms" element={<BuyerTermsPage />} />
          <Route path="/legal/cookies" element={<CookiePolicyPage />} />
          <Route path="/legal/restricted-species" element={<RestrictedSpeciesPage />} />
          <Route path="/legal/report" element={<ReportListingPage />} />

          {/* 404 Fallback */}
          <Route
            path="*"
            element={
              <div className="min-h-[60vh] flex flex-col items-center justify-center p-4 text-center">
                <div className="w-16 h-16 rounded-2xl bg-ocean-900 border border-ocean-800 text-cyanGlow flex items-center justify-center text-3xl mb-4">
                  404
                </div>
                <h1 className="text-2xl font-bold text-white font-heading">Page Not Found</h1>
                <p className="text-xs text-slate-400 max-w-sm mt-1 mb-6">
                  The page you are looking for might have been moved or removed.
                </p>
                <Navigate to="/" replace />
              </div>
            }
          />
        </Routes>
      </div>

      {/* Global Footer & Mobile Navigation */}
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <MobileNav />}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <LocationProvider>
            <WishlistProvider>
              <CartProvider>
                <AppLayout />
              </CartProvider>
            </WishlistProvider>
          </LocationProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
};
export default App;
