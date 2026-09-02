import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from '../../context/LocationContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { dbService } from '../../services/dbService';
import { DistrictName } from '../../types/location';
import {
  ShieldCheck,
  Compass,
  Save,
  Heart,
  ShoppingCart,
  LogOut,
  ArrowRight,
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

export const BuyerAccountPage: React.FC = () => {
  const { user, buyerProfile, refreshProfiles, logout } = useAuth();
  const { selectedLocation, setLocation } = useLocation();
  const { wishlistCount } = useWishlist();
  const { cartCount, cartTotal } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const currentBuyer = buyerProfile || (user ? dbService.getBuyerByUserId(user.id) : null);

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [district, setDistrict] = useState<DistrictName>(
    currentBuyer?.district || (selectedLocation.district === 'Udupi' ? 'Udupi' : 'Dakshina Kannada')
  );
  const [taluk, setTaluk] = useState(
    currentBuyer?.taluk || (selectedLocation.taluk && selectedLocation.taluk !== 'ALL' ? selectedLocation.taluk : 'Mangalore')
  );
  const [locality, setLocality] = useState(
    currentBuyer?.locality || (selectedLocation.locality && !selectedLocation.is_all && !selectedLocation.locality.startsWith('All ') ? selectedLocation.locality : 'Kadri')
  );
  const [pincode, setPincode] = useState(currentBuyer?.pincode || selectedLocation.pincode || '');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email || '');
    }
    if (currentBuyer) {
      if (currentBuyer.district) setDistrict(currentBuyer.district);
      if (currentBuyer.taluk) setTaluk(currentBuyer.taluk);
      if (currentBuyer.locality) setLocality(currentBuyer.locality);
      if (currentBuyer.pincode) setPincode(currentBuyer.pincode);
    }
  }, [user, currentBuyer]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSaving(true);
    // Update user
    const updatedUser = {
      ...user,
      name: name.trim(),
      email: email.trim() || undefined,
      updated_at: new Date().toISOString(),
    };
    dbService.saveUser(updatedUser);

    // Update buyer profile
    const updatedBuyer = {
      user_id: user.id,
      district,
      taluk: taluk.trim(),
      locality: locality.trim(),
      pincode: pincode.trim(),
      updated_at: new Date().toISOString(),
      created_at: currentBuyer?.created_at || new Date().toISOString(),
    };
    dbService.saveBuyer(updatedBuyer);

    // Sync global location context
    setLocation({
      district,
      taluk: taluk.trim(),
      locality: locality.trim(),
      pincode: pincode.trim(),
    });

    refreshProfiles();
    setIsSaving(false);

    showToast({
      type: 'success',
      title: 'Preferences Saved',
      message: 'Your account preferences and default location have been saved.',
    });

    navigate('/', { replace: true });
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    showToast({
      type: 'info',
      title: 'Logged Out',
      message: 'You have been logged out of your account.',
    });
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-ocean-800">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-aqua-500 to-cyanGlow text-ocean-950 flex items-center justify-center font-extrabold text-xl shadow-glow-cyan">
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-white font-heading">{user?.name}</h1>
                <span className="text-[10px] bg-aqua-950 text-cyanGlow px-2 py-0.5 rounded border border-aqua-500/30 font-mono font-bold">
                  BUYER / HOBBYIST
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Member of Aqua Hobbyists Hub • Dakshina Kannada & Udupi
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-ocean-900 hover:bg-rose-950/40 text-slate-300 hover:text-rose-300 border border-ocean-700 text-xs font-semibold transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Shortcuts Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/account/requests"
            className="p-4 rounded-2xl glass-panel border border-aqua-500/30 hover:border-cyanGlow transition-all flex items-center justify-between group bg-aqua-950/20"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-ocean-900 text-cyanGlow group-hover:scale-105 transition-transform">
                <span className="text-xl">🐟</span>
              </div>
              <div>
                <h4 className="font-bold text-white text-xs">Purchase Requests</h4>
                <span className="text-[10px] text-cyanGlow font-mono font-bold">
                  {user ? dbService.getPurchaseRequests({ buyerId: user.id }).length : 0} Direct Inquiries
                </span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyanGlow" />
          </Link>

          <Link
            to="/account/wishlist"
            className="p-4 rounded-2xl glass-panel border border-ocean-800 hover:border-aqua-500/40 transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-ocean-900 text-rose-400 group-hover:scale-105 transition-transform">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-white text-xs">Saved Wishlist</h4>
                <span className="text-[10px] text-cyanGlow font-mono font-bold">{wishlistCount} Saved Products</span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyanGlow" />
          </Link>

          <Link
            to="/account/cart"
            className="p-4 rounded-2xl glass-panel border border-ocean-800 hover:border-aqua-500/40 transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-ocean-900 text-cyanGlow group-hover:scale-105 transition-transform">
                <ShoppingCart className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-white text-xs">Cart & Staging</h4>
                <span className="text-[10px] text-cyanGlow font-mono font-bold">{cartCount} Items (₹{cartTotal})</span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyanGlow" />
          </Link>

          <Link
            to="/search"
            className="p-4 rounded-2xl glass-panel border border-ocean-800 hover:border-aqua-500/40 transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-ocean-900 text-emerald-400 group-hover:scale-105 transition-transform">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-white text-xs">Local Discovery</h4>
                <span className="text-[10px] text-slate-400">Explore Nearby Stock</span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyanGlow" />
          </Link>
        </div>

        {/* Profile Settings Form */}
        <form onSubmit={handleSaveProfile} className="glass-panel-glow rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-ocean-800">
            <div>
              <h2 className="text-lg font-bold text-white font-heading">
                Default Location & Buyer Settings
              </h2>
              <p className="text-xs text-slate-400">
                Your preferred coastal hub is used to sort listings by distance and show nearby breeders.
              </p>
            </div>
            <ShieldCheck className="w-5 h-5 text-cyanGlow" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                placeholder="you@domain.com"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Phone Number (Verified)
              </label>
              <input
                type="text"
                value={user?.phone || ''}
                disabled
                className="w-full px-3 py-2 text-xs rounded-xl glass-input bg-ocean-900/60 font-mono text-slate-400 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                District
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value as DistrictName)}
                className="w-full px-3 py-2 text-xs rounded-xl glass-input"
              >
                <option value="Dakshina Kannada">Dakshina Kannada</option>
                <option value="Udupi">Udupi</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Taluk / Town
              </label>
              <input
                type="text"
                value={taluk}
                onChange={(e) => setTaluk(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                placeholder="e.g. Mangalore, Manipal, Puttur"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Locality / Area
              </label>
              <input
                type="text"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                placeholder="e.g. Kadri, Bejai, Syndicate Circle"
              />
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3">
            <Link
              to="/"
              className="px-4 py-2.5 rounded-xl bg-ocean-850 hover:bg-ocean-800 text-slate-300 text-xs font-semibold border border-ocean-700 transition-colors"
            >
              Back to Storefront
            </Link>
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow text-ocean-950 font-bold text-xs shadow-glow-cyan flex items-center gap-1.5 transition-all hover:scale-105 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving...' : 'Save & Return to Storefront'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
