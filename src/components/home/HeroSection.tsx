import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLocation } from '../../context/LocationContext';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { VideoBackground } from '../common/VideoBackground';
import {
  Search,
  MapPin,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Store,
  Users,
  Compass,
} from 'lucide-react';
import { analyticsService } from '../../services/analyticsService';

export const HeroSection: React.FC = () => {
  const { selectedLocation, openPicker, detectGpsLocation, isDetectingGps } = useLocation();
  const { isAuthenticated, role } = useAuth();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      analyticsService.track('SEARCH', {
        metadata: { query: searchQuery.trim(), location: selectedLocation.locality },
      });
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/search');
    }
  };

  const handleExploreNearMe = async () => {
    const res = await detectGpsLocation();
    if (res.success) {
      showToast({
        type: 'success',
        title: 'Location Matched',
        message: res.message,
      });
      navigate('/search');
    } else {
      // If outside DK/Udupi or permission denied, open the picker modal
      openPicker();
      showToast({
        type: 'warning',
        title: 'Outside Service Area',
        message: 'You are currently outside Dakshina Kannada & Udupi. Please select a town from the dropdown.',
      });
    }
  };

  return (
    <section className="relative min-h-[88vh] flex items-center justify-center pt-8 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden isolate">
      {/* Background Video / Aquatic Backdrop */}
      <VideoBackground
        videoUrl="/assets/banner_video.mp4"
        posterUrl="/assets/other ornamental fishes.jpg"
        overlayOpacity="bg-gradient-to-b from-ocean-950/60 via-ocean-950/30 to-ocean-950/80"
      />

      <div className="max-w-5xl mx-auto w-full text-center relative z-10 space-y-8">
        
        {/* Local Pill */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-ocean-900/90 border border-cyanGlow/40 shadow-glow-cyan/20 backdrop-blur-xl animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="w-2 h-2 rounded-full bg-emeraldAqua animate-ping" />
          <span className="text-xs sm:text-sm font-semibold text-cyanGlow">
            Dakshina Kannada & Udupi’s Local Aquatic Network
          </span>
          <button
            type="button"
            onClick={openPicker}
            className="flex items-center gap-1 text-xs text-slate-300 hover:text-white bg-ocean-800/80 px-2 py-0.5 rounded-full border border-aqua-500/20"
          >
            <MapPin className="w-3 h-3 text-cyanGlow" />
            <span>
              {selectedLocation.is_all
                ? 'All Coastal Hubs'
                : selectedLocation.locality || selectedLocation.taluk || 'All Coastal Hubs'}
            </span>
          </button>
        </div>

        {/* Hero Title */}
        <div className="space-y-4">
          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-tight font-heading">
            Your Local Fish Community,{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyanGlow via-aqua-400 to-emeraldAqua">
              All in One Place.
            </span>
          </h1>

          <p className="max-w-3xl mx-auto text-sm sm:text-base md:text-lg text-slate-300 leading-relaxed">
            Find ornamental fish, aquarium gear, live food, aquatic plants & maintenance services near you across <strong className="text-white font-semibold">Dakshina Kannada & Udupi</strong>, or list your own fish and products for free if you’re a seller.
          </p>

          <p className="text-xs sm:text-sm text-cyanGlow font-medium">
            No listing fees • More fish • More hobbyists • More coastal connections
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto">
          <form
            onSubmit={handleSearch}
            className="relative flex items-center shadow-2xl shadow-cyan-950/40 w-full"
          >
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 sm:w-5 sm:h-5 absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-cyanGlow" />
              <input
                type="text"
                aria-label="Search Guppies, Bettas, Plants, Fish Food, Tank Maintenance in Mangalore & Udupi"
                placeholder="Search Guppies, Bettas, Plants, Food, Maintenance..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 sm:pl-12 pr-20 sm:pr-28 py-3.5 sm:py-4 rounded-2xl glass-input text-xs sm:text-base placeholder:text-slate-400 focus:ring-2 focus:ring-cyanGlow/50 shadow-inner"
              />
            </div>
            <button
              type="submit"
              className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-xs sm:text-sm transition-all shadow-glow-cyan flex items-center gap-1 sm:gap-1.5 flex-shrink-0"
            >
              <span>Search</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </form>

          {/* Quick Filter Tags */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-3 text-xs text-slate-300">
            <span className="text-slate-400 font-medium">Popular:</span>
            {['Show Guppies', 'Halfmoon Bettas', 'Fancy Goldfish', 'Neocaridina Shrimp', 'Planted Tanks'].map(
              (tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setSearchQuery(tag);
                    navigate(`/search?q=${encodeURIComponent(tag)}`);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-ocean-900/60 hover:bg-ocean-800 border border-ocean-700/60 text-slate-300 hover:text-cyanGlow transition-colors"
                >
                  {tag}
                </button>
              )
            )}
          </div>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            type="button"
            onClick={handleExploreNearMe}
            disabled={isDetectingGps}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-base shadow-glow-cyan transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60"
          >
            <Compass className={`w-5 h-5 text-ocean-950 ${isDetectingGps ? 'animate-spin' : ''}`} />
            <span>{isDetectingGps ? 'Locating Near You...' : 'Explore Near Me'}</span>
          </button>

          {!isAuthenticated && (
            <>
              <Link
                to="/signup?role=seller"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-ocean-900/90 hover:bg-ocean-800 text-emerald-300 font-bold text-base border border-emerald-400/40 hover:border-emerald-400 shadow-sm transition-all transform hover:-translate-y-0.5"
              >
                <Sparkles className="w-5 h-5 text-emerald-400" />
                <span>Sell for Free</span>
              </Link>

              <Link
                to="/signup?role=buyer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-ocean-900/60 hover:bg-ocean-850 text-slate-200 font-semibold text-sm border border-ocean-700 hover:border-aqua-500/40 transition-all"
              >
                <Users className="w-4 h-4 text-aqua-400" />
                <span>Join the Community</span>
              </Link>
            </>
          )}

          {isAuthenticated && role === 'ADMIN' && (
            <>
              <Link
                to="/admin/dashboard"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-ocean-900/90 hover:bg-ocean-800 text-cyanGlow font-bold text-base border border-cyan-500/40 hover:border-cyan-400 shadow-sm transition-all transform hover:-translate-y-0.5"
              >
                <ShieldCheck className="w-5 h-5 text-cyanGlow" />
                <span>Admin Command Center</span>
              </Link>

              <Link
                to="/search"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-ocean-900/60 hover:bg-ocean-850 text-slate-200 font-semibold text-sm border border-ocean-700 hover:border-aqua-500/40 transition-all"
              >
                <Store className="w-4 h-4 text-aqua-400" />
                <span>Browse Marketplace</span>
              </Link>
            </>
          )}

          {isAuthenticated && role === 'SELLER' && (
            <>
              <Link
                to="/seller/listings/new"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-ocean-900/90 hover:bg-ocean-800 text-emerald-300 font-bold text-base border border-emerald-400/40 hover:border-emerald-400 shadow-sm transition-all transform hover:-translate-y-0.5"
              >
                <Sparkles className="w-5 h-5 text-emerald-400" />
                <span>+ List New Specimen</span>
              </Link>

              <Link
                to="/seller/dashboard"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-ocean-900/60 hover:bg-ocean-850 text-slate-200 font-semibold text-sm border border-ocean-700 hover:border-aqua-500/40 transition-all"
              >
                <Store className="w-4 h-4 text-aqua-400" />
                <span>Seller Dashboard</span>
              </Link>
            </>
          )}

          {isAuthenticated && role === 'BUYER' && (
            <>
              <Link
                to="/signup?role=seller"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-ocean-900/90 hover:bg-ocean-800 text-emerald-300 font-bold text-base border border-emerald-400/40 hover:border-emerald-400 shadow-sm transition-all transform hover:-translate-y-0.5"
              >
                <Sparkles className="w-5 h-5 text-emerald-400" />
                <span>Register as Breeder / Seller</span>
              </Link>

              <Link
                to="/account"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-ocean-900/60 hover:bg-ocean-850 text-slate-200 font-semibold text-sm border border-ocean-700 hover:border-aqua-500/40 transition-all"
              >
                <Users className="w-4 h-4 text-aqua-400" />
                <span>My Account & Requests</span>
              </Link>
            </>
          )}
        </div>

        {/* Value Highlights Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 max-w-4xl mx-auto border-t border-ocean-800/60">
          <div className="flex items-center justify-center sm:justify-start gap-3 p-3 rounded-xl bg-ocean-900/40 border border-ocean-800/50">
            <ShieldCheck className="w-6 h-6 text-emerald-400 flex-shrink-0" />
            <div className="text-left">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Zero Listing Fees</h4>
              <p className="text-[11px] text-slate-400">100% free for local breeders & shops</p>
            </div>
          </div>

          <div className="flex items-center justify-center sm:justify-start gap-3 p-3 rounded-xl bg-ocean-900/40 border border-ocean-800/50">
            <MapPin className="w-6 h-6 text-cyanGlow flex-shrink-0" />
            <div className="text-left">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Dakshina Kannada & Udupi</h4>
              <p className="text-[11px] text-slate-400">Mangalore, Manipal, Puttur, Bantwal & beyond</p>
            </div>
          </div>

          <div className="flex items-center justify-center sm:justify-start gap-3 p-3 rounded-xl bg-ocean-900/40 border border-ocean-800/50">
            <Store className="w-6 h-6 text-indigo-400 flex-shrink-0" />
            <div className="text-left">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Verified Breeders</h4>
              <p className="text-[11px] text-slate-400">Authentic local stock & direct farm pickups</p>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
