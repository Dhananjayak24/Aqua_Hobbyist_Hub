import React, { useState } from 'react';
import { Link, useNavigate, useLocation as useRouterLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from '../../context/LocationContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { StatusBadge } from './StatusBadge';
import { NotificationBell } from './NotificationBell';
import {
  Fish,
  MapPin,
  Heart,
  ShoppingCart,
  User as UserIcon,
  LogOut,
  ChevronDown,
  Shield,
  Store,
  Menu,
  X,
  LogIn,
  Search,
  Plus,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, role, sellerProfile, logout } = useAuth();
  const { selectedLocation, openPicker } = useLocation();
  const { wishlistCount } = useWishlist();
  const { cartCount } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const routerLocation = useRouterLocation();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Marketplace', path: '/search' },
    { name: 'Fish', path: '/fish' },
    { name: 'Accessories', path: '/accessories' },
    { name: 'Food', path: '/food' },
    { name: 'Plants', path: '/plants' },
    { name: 'Services', path: '/services' },
    { name: 'Sellers', path: '/sellers' },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
      setIsMobileMenuOpen(false);
    } else {
      navigate('/search');
    }
  };

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
    showToast({
      type: 'info',
      title: 'Logged Out',
      message: 'You have been successfully logged out.',
    });
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b border-ocean-700/60 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 w-full box-border">
        <div className="flex items-center justify-between h-14 sm:h-16 md:h-20 gap-1 sm:gap-4 w-full min-w-0">
          
          {/* Left Section: Brand Logo & Local Hub Pill */}
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1">
            
            {/* Logo & Brand */}
            <Link
              to="/"
              className="flex items-center gap-1.5 sm:gap-2 group flex-shrink-0 min-w-0"
            >
              <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-cyanGlow via-aqua-500 to-ocean-800 p-0.5 shadow-glow-cyan flex items-center justify-center group-hover:scale-105 transition-transform duration-300 flex-shrink-0">
                <div className="w-full h-full bg-ocean-950 rounded-[10px] flex items-center justify-center">
                  <Fish className="w-4 h-4 sm:w-6 sm:h-6 text-cyanGlow group-hover:rotate-12 transition-transform duration-300" />
                </div>
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1">
                  <span className="font-extrabold text-xs xs:text-sm sm:text-lg md:text-xl tracking-tight text-white font-heading truncate">
                    Aqua<span className="hidden xs:inline"> Hobbyists</span> <span className="text-cyanGlow">Hub</span>
                  </span>
                  <span className="text-[9px] bg-aqua-500/20 text-cyanGlow font-semibold px-1 py-0.2 rounded border border-aqua-500/30 uppercase hidden md:inline-block">
                    DK & Udupi
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-medium tracking-wide hidden sm:block">
                  Free Local Fish & Aquarium Marketplace
                </span>
              </div>
            </Link>

            {/* Location Selector Pill (Truncates cleanly on mobile; never pushes header out) */}
            <button
              type="button"
              onClick={openPicker}
              className="flex items-center gap-1 px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-ocean-850/90 hover:bg-ocean-800 border border-aqua-500/30 text-slate-200 text-[10px] sm:text-xs font-medium transition-all hover:border-cyanGlow hover:shadow-glow-cyan/20 group flex-shrink min-w-0 max-w-[90px] xs:max-w-[120px] sm:max-w-none"
            >
              <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-cyanGlow flex-shrink-0 group-hover:animate-bounce" />
              <span className="truncate font-semibold text-slate-100 max-w-[55px] xs:max-w-[80px] sm:max-w-[140px]">
                {selectedLocation.is_all
                  ? 'All Hubs'
                  : selectedLocation.locality || selectedLocation.taluk || 'All Hubs'}
              </span>
              <ChevronDown className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-slate-400 group-hover:text-cyanGlow transition-colors hidden sm:inline flex-shrink-0" />
            </button>
          </div>

          {/* Desktop Search Bar (Inline on md/lg/xl screens) */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex items-center relative flex-1 max-w-xs lg:max-w-sm xl:max-w-md mx-2"
          >
            <Search className="w-4 h-4 text-cyanGlow absolute left-3 pointer-events-none" />
            <input
              type="text"
              aria-label="Search marketplace products, species and services"
              placeholder="Search Guppies, Bettas, Plants, Gear..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-14 py-1.5 text-xs rounded-xl glass-input placeholder:text-slate-500 focus:ring-1 focus:ring-cyanGlow/50"
            />
            {searchQuery ? (
              <button
                type="submit"
                className="absolute right-1.5 px-2 py-0.5 rounded-lg bg-aqua-500 text-ocean-950 text-[10px] font-bold shadow-sm"
              >
                Go
              </button>
            ) : null}
          </form>

          {/* Navigation Links - Desktop (xl only) */}
          <nav className="hidden xl:flex items-center gap-1">
            {navLinks.slice(0, 5).map((link) => {
              const isActive = routerLocation.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-aqua-500/20 text-cyanGlow border border-aqua-500/40 shadow-glow-cyan/20'
                      : 'text-slate-300 hover:text-white hover:bg-ocean-800/60'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Icons & Controls (Strictly contained, never pushed offscreen) */}
          <div className="flex items-center gap-1 sm:gap-2 md:gap-3 flex-shrink-0">
            
            {/* Tablet Search Toggle (Shown only on tablet sm screens; mobile uses bottom MobileNav) */}
            <button
              type="button"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="hidden sm:flex md:hidden p-1.5 sm:p-2 rounded-xl text-slate-300 hover:text-cyanGlow hover:bg-ocean-800/80 transition-all border border-ocean-700/60 flex-shrink-0"
              title="Search Marketplace"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Notifications Dropdown */}
            <div className="flex-shrink-0">
              <NotificationBell />
            </div>

            {/* Wishlist (Visible on tablet/laptop sm screens; mobile phone uses Account & Hamburger Drawer) */}
            <Link
              to="/account/wishlist"
              className="hidden sm:flex relative p-1.5 sm:p-2 rounded-xl text-slate-300 hover:text-rose-400 hover:bg-ocean-800/80 transition-all border border-ocean-700/60 flex-shrink-0"
              title="Saved Wishlist"
            >
              <Heart className="w-4 h-4 sm:w-5 sm:h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 sm:w-4.5 sm:h-4.5 bg-rose-500 text-white rounded-full text-[9px] sm:text-[10px] font-bold flex items-center justify-center font-mono shadow-glow-rose">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart (Visible on tablet/laptop sm screens; mobile phone prominently uses bottom MobileNav) */}
            <Link
              to="/account/cart"
              className="hidden sm:flex relative p-1.5 sm:p-2 rounded-xl text-slate-300 hover:text-cyanGlow hover:bg-ocean-800/80 transition-all border border-ocean-700/60 flex-shrink-0"
              title="Shopping Cart"
            >
              <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 sm:w-4.5 sm:h-4.5 bg-gradient-to-r from-aqua-500 to-cyanGlow text-ocean-950 rounded-full text-[9px] sm:text-[10px] font-bold flex items-center justify-center font-mono shadow-glow-cyan">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Account / Auth Dropdown */}
            {isAuthenticated ? (
              <div className="relative flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-1 sm:gap-2 p-1 sm:px-3 sm:py-1.5 rounded-xl bg-ocean-850 hover:bg-ocean-800 border border-ocean-700/80 hover:border-cyanGlow/50 transition-all text-xs font-semibold text-white flex-shrink-0"
                  aria-label="User account menu"
                >
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-aqua-500 to-cyanGlow text-ocean-950 flex items-center justify-center font-bold text-xs flex-shrink-0">
                    {user?.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="max-w-[70px] sm:max-w-[100px] truncate hidden sm:inline">
                    {user?.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
                </button>

                {/* Dropdown Menu */}
                {isUserMenuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 rounded-2xl glass-panel-glow border-aqua-500/40 shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2"
                    onMouseLeave={() => setIsUserMenuOpen(false)}
                  >
                    <div className="px-4 py-2 border-b border-ocean-800">
                      <p className="text-xs font-bold text-white truncate">{user?.name}</p>
                      <p className="text-[10px] text-slate-400 font-mono truncate">{user?.phone}</p>
                      <div className="mt-1">
                        <StatusBadge
                          status={user?.role === 'SELLER' ? sellerProfile?.status || 'PENDING' : user?.status || 'ACTIVE'}
                        />
                      </div>
                    </div>

                    <div className="py-1">
                      {role === 'ADMIN' ? (
                        <>
                          <Link
                            to="/admin/dashboard"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2 px-4 py-2 text-xs text-slate-200 hover:bg-ocean-800/80 hover:text-cyanGlow"
                          >
                            <Shield className="w-3.5 h-3.5 text-cyanGlow" />
                            <span>Admin Dashboard</span>
                          </Link>
                          <Link
                            to="/admin/listings"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2 px-4 py-2 text-xs text-slate-200 hover:bg-ocean-800/80 hover:text-cyanGlow"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-cyanGlow" />
                            <span>Listing Moderation</span>
                          </Link>
                        </>
                      ) : role === 'SELLER' ? (
                        <>
                          <Link
                            to="/seller/dashboard"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2 px-4 py-2 text-xs text-slate-200 hover:bg-ocean-800/80 hover:text-cyanGlow"
                          >
                            <Store className="w-3.5 h-3.5 text-cyanGlow" />
                            <span>Seller Dashboard</span>
                          </Link>
                          <Link
                            to="/seller/listings"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2 px-4 py-2 text-xs text-slate-200 hover:bg-ocean-800/80 hover:text-cyanGlow"
                          >
                            <Plus className="w-3.5 h-3.5 text-cyanGlow" />
                            <span>Manage Listings</span>
                          </Link>
                        </>
                      ) : (
                        <Link
                          to="/account"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-xs text-slate-200 hover:bg-ocean-800/80 hover:text-cyanGlow"
                        >
                          <UserIcon className="w-3.5 h-3.5 text-cyanGlow" />
                          <span>Buyer Profile</span>
                        </Link>
                      )}

                      <Link
                        to="/account/wishlist"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-xs text-slate-200 hover:bg-ocean-800/80 hover:text-cyanGlow"
                      >
                        <Heart className="w-3.5 h-3.5 text-rose-400" />
                        <span>Saved Wishlist ({wishlistCount})</span>
                      </Link>

                      <Link
                        to="/account/cart"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-xs text-slate-200 hover:bg-ocean-800/80 hover:text-cyanGlow"
                      >
                        <ShoppingCart className="w-3.5 h-3.5 text-cyanGlow" />
                        <span>My Cart ({cartCount})</span>
                      </Link>
                    </div>

                    <div className="pt-1 border-t border-ocean-800">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2 text-xs text-rose-400 hover:bg-rose-950/40 transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                <Link
                  to="/login"
                  className="px-2 sm:px-3.5 py-1.5 rounded-xl bg-ocean-850 hover:bg-ocean-800 border border-ocean-700 text-slate-200 hover:text-white text-xs font-semibold transition-all flex items-center gap-1 flex-shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5 text-cyanGlow flex-shrink-0" />
                  <span className="hidden xs:inline">Login</span>
                </Link>
                <Link
                  to="/signup"
                  className="px-3 sm:px-4 py-1.5 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 text-xs font-bold transition-all shadow-glow-cyan hidden sm:inline-flex flex-shrink-0"
                >
                  Join Free
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Menu Toggle Button (Guaranteed to be 100% inside screen on right edge) */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-1.5 sm:p-2 rounded-xl text-slate-300 hover:text-white hover:bg-ocean-800/80 border border-ocean-700/60 flex-shrink-0"
              aria-label="Toggle navigation drawer"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

          </div>
        </div>

        {/* Mobile Search Dropdown Bar */}
        {isSearchOpen && (
          <div className="md:hidden py-2.5 border-t border-ocean-800 animate-in fade-in">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-cyanGlow absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search Guppy, Betta, Food, Tank Service..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl glass-input"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-aqua-500 text-ocean-950 text-xs font-bold shadow-glow-cyan flex-shrink-0"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Mobile Full Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-ocean-800 py-4 px-1 space-y-3 animate-in fade-in max-w-full overflow-hidden">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 mb-3">
              <input
                type="text"
                placeholder="Search Guppy, Betta, Food, Plants..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-3 py-2 text-xs rounded-xl glass-input min-w-0"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-aqua-500 text-ocean-950 text-xs font-bold flex-shrink-0"
              >
                Go
              </button>
            </form>

            <div className="grid grid-cols-2 gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-xl bg-ocean-900/80 hover:bg-ocean-850 text-xs font-semibold text-slate-200 border border-ocean-800 flex items-center justify-between min-w-0"
                >
                  <span className="truncate">{link.name}</span>
                  <ArrowRight className="w-3 h-3 text-cyanGlow flex-shrink-0 ml-1" />
                </Link>
              ))}
            </div>

            {/* Quick shortcuts inside mobile drawer */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-ocean-800/80">
              <Link
                to="/account/wishlist"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl bg-ocean-950 hover:bg-ocean-900 text-xs font-semibold text-rose-300 border border-ocean-800 flex items-center justify-between"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <Heart className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
                  <span className="truncate">Wishlist</span>
                </div>
                <span className="text-[10px] font-mono font-bold bg-rose-950/80 text-rose-300 px-1.5 py-0.5 rounded">
                  {wishlistCount}
                </span>
              </Link>
              <Link
                to="/account/cart"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl bg-ocean-950 hover:bg-ocean-900 text-xs font-semibold text-cyanGlow border border-ocean-800 flex items-center justify-between"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <ShoppingCart className="w-3.5 h-3.5 text-cyanGlow flex-shrink-0" />
                  <span className="truncate">Cart</span>
                </div>
                <span className="text-[10px] font-mono font-bold bg-cyan-950 text-cyanGlow px-1.5 py-0.5 rounded">
                  {cartCount}
                </span>
              </Link>
            </div>
          </div>
        )}

      </div>
    </header>
  );
};
