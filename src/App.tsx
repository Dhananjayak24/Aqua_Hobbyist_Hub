import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { LocationProvider } from './context/LocationContext';
import { WishlistProvider } from './context/WishlistContext';
import { CartProvider } from './context/CartContext';
import { NotificationProvider } from './context/NotificationContext';
import { Navbar } from './components/common/Navbar';
import { MobileNav } from './components/common/MobileNav';
import { Footer } from './components/common/Footer';
import { LocationPicker } from './components/common/LocationPicker';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { NetworkStatusBanner } from './components/common/NetworkStatusBanner';
import { PrivacyConsentBanner } from './components/common/PrivacyConsentBanner';
import { AppSyncManager } from './components/common/AppSyncManager';
import { ScrollToTop } from './components/common/ScrollToTop';

// Public & Marketplace Pages
import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import { SellersDirectoryPage } from './pages/SellersDirectoryPage';
import { SearchPage } from './pages/SearchPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { SellerPublicProfilePage } from './pages/seller/SellerPublicProfilePage';
import { SellerBrochurePage } from './pages/seller/SellerBrochurePage';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';
import { AdminLoginPage } from './pages/auth/AdminLoginPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';

// Buyer Pages
import { BuyerAccountPage } from './pages/buyer/BuyerAccountPage';
import { WishlistPage } from './pages/buyer/WishlistPage';
import { CartPage } from './pages/buyer/CartPage';
import { BuyerPurchaseRequestsPage } from './pages/buyer/BuyerPurchaseRequestsPage';
import { BuyerPurchaseRequestDetailPage } from './pages/buyer/BuyerPurchaseRequestDetailPage';

// Seller Pages
import { SellerDashboardPage } from './pages/seller/SellerDashboardPage';
import { SellerProfilePage } from './pages/seller/SellerProfilePage';
import { SellerListingsPage } from './pages/seller/SellerListingsPage';
import { ListingFormPage } from './pages/seller/ListingFormPage';
import { SellerBulkListingPage } from './pages/seller/SellerBulkListingPage';
import { SellerInventoryPage } from './pages/seller/SellerInventoryPage';
import { SellerRequestsPage } from './pages/seller/SellerRequestsPage';
import { SellerRequestDetailPage } from './pages/seller/SellerRequestDetailPage';
import { SellerDemandPage } from './pages/seller/SellerDemandPage';
import { SellerPromotionsPage } from './pages/seller/SellerPromotionsPage';
import { SellerInsightsPage } from './pages/seller/SellerInsightsPage';

// Admin Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminModerationQueuePage } from './pages/admin/AdminModerationQueuePage';
import { AdminListingsPage } from './pages/admin/AdminListingsPage';
import { AdminListingReviewPage } from './pages/admin/AdminListingReviewPage';
import { AdminSellersPage } from './pages/admin/AdminSellersPage';
import { AdminSellerDetailPage } from './pages/admin/AdminSellerDetailPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminRestrictedSpeciesPage } from './pages/admin/AdminRestrictedSpeciesPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminSpeciesPage } from './pages/admin/AdminSpeciesPage';
import { AdminLocationsPage } from './pages/admin/AdminLocationsPage';
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage';
import { AdminPurchaseRequestsPage } from './pages/admin/AdminPurchaseRequestsPage';
import { AdminDemandRequestsPage } from './pages/admin/AdminDemandRequestsPage';
import { AdminAvailabilityRequestsPage } from './pages/admin/AdminAvailabilityRequestsPage';
import { AdminRequestReportsPage } from './pages/admin/AdminRequestReportsPage';
import { AdminAnalyticsHealthPage } from './pages/admin/AdminAnalyticsHealthPage';
import { AdminAnalyticsEventsPage } from './pages/admin/AdminAnalyticsEventsPage';
import { MarketIntelligenceOverviewPage } from './pages/admin/marketIntelligence/MarketIntelligenceOverviewPage';
import { MarketIntelligenceDemandPage } from './pages/admin/marketIntelligence/MarketIntelligenceDemandPage';
import { MarketIntelligenceSearchPage } from './pages/admin/marketIntelligence/MarketIntelligenceSearchPage';
import { MarketIntelligenceSupplyPage } from './pages/admin/marketIntelligence/MarketIntelligenceSupplyPage';
import { MarketIntelligenceGapsPage } from './pages/admin/marketIntelligence/MarketIntelligenceGapsPage';
import { MarketIntelligenceLocationsPage } from './pages/admin/marketIntelligence/MarketIntelligenceLocationsPage';
import { MarketIntelligencePricesPage } from './pages/admin/marketIntelligence/MarketIntelligencePricesPage';
import { MarketIntelligenceFunnelPage } from './pages/admin/marketIntelligence/MarketIntelligenceFunnelPage';
import { MarketIntelligenceTimePage } from './pages/admin/marketIntelligence/MarketIntelligenceTimePage';
import { MarketIntelligenceFoodServicesPage } from './pages/admin/marketIntelligence/MarketIntelligenceFoodServicesPage';
import { MarketIntelligenceDefinitionsPage } from './pages/admin/marketIntelligence/MarketIntelligenceDefinitionsPage';
import { OpportunityOverviewPage } from './pages/admin/opportunities/OpportunityOverviewPage';
import { OpportunityProductsPage } from './pages/admin/opportunities/OpportunityProductsPage';
import { OpportunityVarietiesPage } from './pages/admin/opportunities/OpportunityVarietiesPage';
import { OpportunityLocationsPage } from './pages/admin/opportunities/OpportunityLocationsPage';
import { OpportunityPricesPage } from './pages/admin/opportunities/OpportunityPricesPage';
import { OpportunityFoodPage } from './pages/admin/opportunities/OpportunityFoodPage';
import { OpportunityServicesPage } from './pages/admin/opportunities/OpportunityServicesPage';
import { OpportunityTrendsPage } from './pages/admin/opportunities/OpportunityTrendsPage';
import { OpportunitySupplyGapsPage } from './pages/admin/opportunities/OpportunitySupplyGapsPage';
import { OpportunityDecliningPage } from './pages/admin/opportunities/OpportunityDecliningPage';
import { OpportunityHistoryPage } from './pages/admin/opportunities/OpportunityHistoryPage';
import { OpportunitySettingsPage } from './pages/admin/opportunities/OpportunitySettingsPage';
import { OpportunityMethodologyPage } from './pages/admin/opportunities/OpportunityMethodologyPage';
import { OpportunityReportPage } from './pages/admin/opportunities/OpportunityReportPage';
import { OpportunityDetailPage } from './pages/admin/opportunities/OpportunityDetailPage';

// Admin Monetization Pages (Phase 8)
import { MonetizationOverviewPage } from './pages/admin/monetization/MonetizationOverviewPage';
import { MonetizationRequestsPage } from './pages/admin/monetization/MonetizationRequestsPage';
import { MonetizationActivePage } from './pages/admin/monetization/MonetizationActivePage';
import { MonetizationExpiredPage } from './pages/admin/monetization/MonetizationExpiredPage';
import { MonetizationFeaturedSellersPage } from './pages/admin/monetization/MonetizationFeaturedSellersPage';
import { MonetizationSponsoredListingsPage } from './pages/admin/monetization/MonetizationSponsoredListingsPage';
import { MonetizationAdsPage } from './pages/admin/monetization/MonetizationAdsPage';
import { MonetizationRevenuePage } from './pages/admin/monetization/MonetizationRevenuePage';
import { MonetizationPerformancePage } from './pages/admin/monetization/MonetizationPerformancePage';
import { MonetizationSettingsPage } from './pages/admin/monetization/MonetizationSettingsPage';
import { MonetizationReportPage } from './pages/admin/monetization/MonetizationReportPage';

// Legal Pages
import {
  PrivacyPolicyPage,
  TermsPage,
  SellerTermsPage,
  BuyerTermsPage,
  CookiePolicyPage,
  RestrictedSpeciesPage,
  ReportListingPage,
  PromotionTermsPage,
  AdvertisingDisclosurePage,
} from './pages/legal/LegalPages';

const AppLayout: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin') && location.pathname !== '/admin/login';
  const isBrochureRoute = location.pathname.startsWith('/brochure');
  const hideGlobalChrome = isAdminRoute || isBrochureRoute;

  return (
    <div className="flex flex-col min-h-screen w-full max-w-full overflow-x-hidden box-border">
      {/* Hide standard navbar & footer in admin portal and standalone digital brochure */}
      {!hideGlobalChrome && <Navbar />}
      {!isBrochureRoute && <LocationPicker />}

      <main className="flex-1 w-full max-w-full overflow-x-hidden box-border">
        <Routes>
          {/* Public Marketplace Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/seller/:id" element={<SellerPublicProfilePage />} />
          <Route path="/brochure/:id" element={<SellerBrochurePage />} />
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
          <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />

          {/* Buyer Routes */}
          <Route
            path="/account"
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
                <BuyerPurchaseRequestsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account/requests/:id"
            element={
              <ProtectedRoute allowedRoles={['BUYER', 'SELLER', 'ADMIN']}>
                <BuyerPurchaseRequestDetailPage />
              </ProtectedRoute>
            }
          />

          {/* Seller Routes */}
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
            path="/seller/listings/bulk"
            element={
              <ProtectedRoute allowedRoles={['SELLER', 'ADMIN']}>
                <SellerBulkListingPage />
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
          <Route
            path="/seller/requests/:id"
            element={
              <ProtectedRoute allowedRoles={['SELLER', 'ADMIN']}>
                <SellerRequestDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seller/demand"
            element={
              <ProtectedRoute allowedRoles={['SELLER', 'ADMIN']}>
                <SellerDemandPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seller/promotions"
            element={
              <ProtectedRoute allowedRoles={['SELLER', 'ADMIN']}>
                <SellerPromotionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seller/insights"
            element={
              <ProtectedRoute allowedRoles={['SELLER', 'ADMIN']}>
                <SellerInsightsPage />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          {/* Phase 8 Monetization & Advertising Routes */}
          <Route
            path="/admin/monetization"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MonetizationOverviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/monetization/requests"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MonetizationRequestsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/monetization/active"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MonetizationActivePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/monetization/expired"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MonetizationExpiredPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/monetization/featured-sellers"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MonetizationFeaturedSellersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/monetization/sponsored-listings"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MonetizationSponsoredListingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/monetization/ads"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MonetizationAdsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/monetization/revenue"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MonetizationRevenuePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/monetization/performance"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MonetizationPerformancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/monetization/settings"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MonetizationSettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/monetization/report"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MonetizationReportPage />
              </ProtectedRoute>
            }
          />
          {/* Phase 7 Opportunity Engine Routes */}
          <Route
            path="/admin/opportunities"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <OpportunityOverviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/opportunities/products"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <OpportunityProductsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/opportunities/varieties"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <OpportunityVarietiesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/opportunities/locations"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <OpportunityLocationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/opportunities/prices"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <OpportunityPricesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/opportunities/food"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <OpportunityFoodPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/opportunities/services"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <OpportunityServicesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/opportunities/trends"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <OpportunityTrendsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/opportunities/supply-gaps"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <OpportunitySupplyGapsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/opportunities/declining"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <OpportunityDecliningPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/opportunities/history"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <OpportunityHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/opportunities/settings"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <OpportunitySettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/opportunities/methodology"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <OpportunityMethodologyPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/opportunities/report"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <OpportunityReportPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/opportunities/:id"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <OpportunityDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/market-intelligence"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MarketIntelligenceOverviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/market-intelligence/demand"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MarketIntelligenceDemandPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/market-intelligence/search"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MarketIntelligenceSearchPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/market-intelligence/supply"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MarketIntelligenceSupplyPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/market-intelligence/gaps"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MarketIntelligenceGapsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/market-intelligence/locations"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MarketIntelligenceLocationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/market-intelligence/prices"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MarketIntelligencePricesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/market-intelligence/funnel"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MarketIntelligenceFunnelPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/market-intelligence/time"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MarketIntelligenceTimePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/market-intelligence/food-services"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MarketIntelligenceFoodServicesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/market-intelligence/definitions"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <MarketIntelligenceDefinitionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/analytics/health"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminAnalyticsHealthPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/analytics/events"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminAnalyticsEventsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/purchase-requests"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminPurchaseRequestsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/demand-requests"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDemandRequestsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/availability-requests"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminAvailabilityRequestsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/request-reports"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminRequestReportsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/moderation"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminModerationQueuePage />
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
            path="/admin/sellers/:id"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminSellerDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminReportsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/restricted-species"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminRestrictedSpeciesPage />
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
          <Route path="/legal/report-listing" element={<ReportListingPage />} />
          <Route path="/legal/promotion-terms" element={<PromotionTermsPage />} />
          <Route path="/legal/advertising-disclosure" element={<AdvertisingDisclosurePage />} />

          {/* 404 Fallback */}
          <Route
            path="*"
            element={
              <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-ocean-900 flex items-center justify-center text-2xl mb-4 border border-ocean-700">
                  🐟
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
      </main>

      {/* Global Footer & Mobile Navigation */}
      {!hideGlobalChrome && <Footer />}
      {!hideGlobalChrome && <MobileNav />}

      {/* Network Offline Status, Cloud Auto-Sync & Privacy Transparency Banners */}
      <NetworkStatusBanner />
      <AppSyncManager />
      {!hideGlobalChrome && <PrivacyConsentBanner />}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
        <ToastProvider>
          <AuthProvider>
            <NotificationProvider>
              <LocationProvider>
                <WishlistProvider>
                  <CartProvider>
                    <AppLayout />
                  </CartProvider>
                </WishlistProvider>
              </LocationProvider>
            </NotificationProvider>
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
};
export default App;
