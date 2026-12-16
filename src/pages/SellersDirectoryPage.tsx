import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dbService } from '../services/dbService';
import { SellerProfile, SELLER_TYPE_LABELS } from '../types/seller';
import { StatusBadge } from '../components/common/StatusBadge';
import { analyticsService } from '../services/analyticsService';
import {
  MapPin,
  Search,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
} from 'lucide-react';

export const SellersDirectoryPage: React.FC = () => {
  const [sellers, setSellers] = useState<SellerProfile[]>([]);
  const [selectedDistrict, setSelectedDistrict] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    const loadApproved = () => setSellers(dbService.getApprovedSellers());
    loadApproved();
    const unsub = dbService.subscribe(loadApproved);
    dbService.syncWithSupabase().catch(() => {});
    return unsub;
  }, []);

  const filteredSellers = sellers.filter((s) => {
    const matchDistrict = selectedDistrict === 'ALL' || s.district === selectedDistrict;
    const matchType = selectedType === 'ALL' || s.seller_type === selectedType;
    const matchSearch =
      !searchQuery ||
      s.business_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.locality.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.taluk.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchDistrict && matchType && matchSearch;
  });

  const handleContactClick = (seller: SellerProfile) => {
    analyticsService.trackSellerView(seller.user_id, {
      businessName: seller.business_name,
    });
    const phone = seller.phone || seller.whatsapp || '9845112233';
    const message = encodeURIComponent(
      `Hello ${seller.business_name}! I found your farm profile on Aqua Hobbyists Hub.`
    );
    window.open(`https://wa.me/91${phone}?text=${message}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <span className="text-xs uppercase tracking-widest font-bold text-cyanGlow bg-aqua-950/80 px-3 py-1 rounded-full border border-aqua-500/30">
            Verified Coastal Aquaculture Network
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-heading">
            Verified Breeders & Aquatic Shops
          </h1>
          <p className="text-sm sm:text-base text-slate-300">
            Discover passionate home breeders, commercial ornamental hatcheries, and aquatic stores across Dakshina Kannada & Udupi.
          </p>
        </div>

        {/* Filter Controls Bar */}
        <div className="glass-panel p-4 sm:p-6 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by farm name, locality or taluk..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl glass-input"
              />
            </div>

            {/* District Filter */}
            <div>
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl glass-input"
              >
                <option value="ALL" className="bg-ocean-900">All Districts (DK & Udupi)</option>
                <option value="Dakshina Kannada" className="bg-ocean-900">Dakshina Kannada</option>
                <option value="Udupi" className="bg-ocean-900">Udupi</option>
              </select>
            </div>

            {/* Seller Type Filter */}
            <div>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl glass-input"
              >
                <option value="ALL" className="bg-ocean-900">All Seller Types</option>
                <option value="HOBBYIST_BREEDER" className="bg-ocean-900">Hobbyist Breeder</option>
                <option value="COMMERCIAL_BREEDER" className="bg-ocean-900">Commercial Breeder</option>
                <option value="RETAIL_SHOP" className="bg-ocean-900">Aquarium Retail Shop</option>
                <option value="MAINTENANCE_SERVICE" className="bg-ocean-900">Maintenance Specialist</option>
              </select>
            </div>

          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-ocean-800">
            <span>
              Showing <strong className="text-cyanGlow">{filteredSellers.length}</strong> verified sellers in your area
            </span>
            <Link
              to="/signup?role=seller"
              className="text-cyanGlow hover:underline font-semibold"
            >
              + Register as a Seller
            </Link>
          </div>
        </div>

        {/* Sellers Grid */}
        {filteredSellers.length === 0 ? (
          <div className="glass-panel p-12 rounded-3xl border border-ocean-700 text-center space-y-3">
            <p className="text-base text-slate-300">No verified sellers matched your current filters.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedDistrict('ALL');
                setSelectedType('ALL');
                setSearchQuery('');
              }}
              className="text-xs text-cyanGlow hover:underline font-bold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSellers.map((seller) => (
              <div
                key={seller.user_id}
                className="group rounded-3xl glass-panel border border-ocean-700/80 hover:border-aqua-500/40 overflow-hidden transition-all duration-300 flex flex-col justify-between"
              >
                {/* Image */}
                <div className="relative h-48 w-full bg-ocean-900 overflow-hidden">
                  <img
                    src={seller.business_image || '/assets/guppy.jpg'}
                    alt={seller.business_name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ocean-950 via-ocean-950/40 to-transparent" />

                  <div className="absolute top-3 right-3">
                    <StatusBadge status={seller.status} size="sm" />
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-ocean-950/90 text-cyanGlow border border-cyanGlow/30 backdrop-blur-md">
                      {SELLER_TYPE_LABELS[seller.seller_type]}
                    </span>
                    {seller.years_of_experience && (
                      <span className="text-[10px] text-slate-300 bg-ocean-900/80 px-2 py-0.5 rounded backdrop-blur-md">
                        {seller.years_of_experience}+ yrs exp
                      </span>
                    )}
                  </div>
                </div>

                {/* Details */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-lg font-bold text-white group-hover:text-cyanGlow transition-colors font-heading">
                        {seller.business_name}
                      </h3>
                      <CheckCircle2 className="w-4 h-4 text-cyanGlow flex-shrink-0" />
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-slate-300">
                      <MapPin className="w-3.5 h-3.5 text-cyanGlow flex-shrink-0" />
                      <span>{seller.locality}, {seller.taluk} ({seller.district})</span>
                    </div>

                    <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed pt-1">
                      {seller.description}
                    </p>

                    <div className="flex flex-wrap gap-2 pt-2 text-[11px] text-slate-300">
                      {seller.pickup_available && (
                        <span className="bg-ocean-800/80 px-2 py-0.5 rounded border border-ocean-700">
                          ✓ Pickup
                        </span>
                      )}
                      {seller.delivery_available && (
                        <span className="bg-ocean-800/80 px-2 py-0.5 rounded border border-ocean-700">
                          ✓ Local Delivery ({seller.delivery_radius || 15}km)
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-ocean-800 flex items-center justify-between gap-2">
                    <Link
                      to={`/seller/${seller.user_id}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-ocean-850 hover:bg-ocean-800 border border-ocean-700 text-cyanGlow text-xs font-semibold transition-all"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>View Profile & Stock</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleContactClick(seller)}
                      className="p-2.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 text-white transition-all shadow-md"
                      title="WhatsApp Breeder"
                    >
                      <MessageCircle className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
