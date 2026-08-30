import React, { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { AdminNav } from '../../components/admin/AdminNav';
import { ListingStatus, UNIT_TYPE_LABELS } from '../../types/listing';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  MapPin,
} from 'lucide-react';

export const AdminListingReviewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [notes, setNotes] = useState<string>('');
  const [modalAction, setModalAction] = useState<ListingStatus | null>(null);

  const listing = useMemo(() => {
    return id ? dbService.getListingById(id) : undefined;
  }, [id]);

  const seller = useMemo(() => {
    return listing ? dbService.getSellerByUserId(listing.seller_id) : undefined;
  }, [listing]);

  const category = useMemo(() => {
    return listing ? dbService.getCategories().find((c) => c.id === listing.category_id) : undefined;
  }, [listing]);

  const species = useMemo(() => {
    return listing?.species_id ? dbService.getSpeciesById(listing.species_id) : undefined;
  }, [listing]);

  if (!listing) {
    return (
      <div className="min-h-screen bg-ocean-950 text-slate-100 flex flex-col lg:flex-row">
        <AdminNav />
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="glass-panel p-8 rounded-3xl border border-ocean-700 text-center space-y-4 max-w-md">
            <h2 className="text-xl font-bold text-white">Listing Not Found</h2>
            <Link
              to="/admin/listings"
              className="inline-block px-5 py-2.5 rounded-xl bg-aqua-500 text-ocean-950 text-xs font-bold"
            >
              Back to Listings
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleStatusChange = (status: ListingStatus) => {
    if ((status === 'REJECTED' || status === 'REQUEST_CHANGES') && !notes.trim()) {
      showToast({
        type: 'error',
        title: 'Feedback Required',
        message: 'Please provide a moderation note explaining why changes or rejection are necessary.',
      });
      return;
    }

    dbService.updateListingStatus(
      listing.id,
      status,
      user?.id || 'usr_admin_001',
      user?.name || 'Super Admin',
      notes.trim() || undefined
    );

    showToast({
      type: 'success',
      title: `Listing ${status.replace('_', ' ')}`,
      message: `The listing "${listing.title}" has been updated to ${status}.`,
    });

    setModalAction(null);
    navigate('/admin/listings');
  };

  const handleToggleBoost = () => {
    dbService.toggleListingBoost(listing.id);
    showToast({
      type: 'info',
      title: 'Boost Toggled',
      message: `Boost status updated for ${listing.title}.`,
    });
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 flex flex-col lg:flex-row">
      <AdminNav />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto space-y-6">
        
        {/* Top bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-ocean-800">
          <div className="flex items-center gap-3">
            <Link
              to="/admin/listings"
              className="p-2 rounded-xl bg-ocean-900 hover:bg-ocean-850 text-slate-300 border border-ocean-800"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-white font-heading">
                {listing.title}
              </h1>
              <p className="text-xs text-slate-400">
                Listing ID: <span className="font-mono text-cyanGlow">{listing.id}</span> • Status:{' '}
                <span className="font-bold text-white uppercase">{listing.status}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleBoost}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border ${
                listing.is_boosted
                  ? 'bg-amber-500 text-ocean-950 border-amber-400 shadow-glow-cyan'
                  : 'bg-ocean-900 text-slate-300 border-ocean-700'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>{listing.is_boosted ? 'Boosted Active' : 'Boost Listing'}</span>
            </button>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Media & Product Details */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Image Gallery */}
            <div className="glass-panel p-4 rounded-3xl border border-ocean-700/80 space-y-3">
              <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-ocean-900 border border-ocean-800">
                <img
                  src={listing.images?.[0] || '/assets/other ornamental fishes.jpg'}
                  alt=""
                  className="w-full h-full object-cover"
                />
              </div>

              {listing.images && listing.images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {listing.images.map((img, i) => (
                    <img
                      key={i}
                      src={img}
                      alt=""
                      className="w-full h-16 rounded-xl object-cover border border-ocean-800"
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Product Details Card */}
            <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-4">
              <h2 className="text-base font-bold text-white font-heading">
                Listing Content & Description
              </h2>

              <p className="text-xs sm:text-sm text-slate-300 whitespace-pre-line leading-relaxed">
                {listing.description}
              </p>

              {/* Specs */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-ocean-800 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Category</span>
                  <strong className="text-white">{category?.name || 'General'}</strong>
                </div>
                {species && (
                  <div>
                    <span className="text-slate-400 block text-[10px]">Species</span>
                    <strong className="text-white">{species.name}</strong>
                  </div>
                )}
                {listing.strain && (
                  <div>
                    <span className="text-slate-400 block text-[10px]">Strain</span>
                    <strong className="text-white">{listing.strain}</strong>
                  </div>
                )}
                {listing.water_type && (
                  <div>
                    <span className="text-slate-400 block text-[10px]">Water Type</span>
                    <strong className="text-white">{listing.water_type}</strong>
                  </div>
                )}
                {listing.temperature && (
                  <div>
                    <span className="text-slate-400 block text-[10px]">Temperature</span>
                    <strong className="text-white">{listing.temperature}</strong>
                  </div>
                )}
                {listing.ph && (
                  <div>
                    <span className="text-slate-400 block text-[10px]">pH Range</span>
                    <strong className="text-white">{listing.ph}</strong>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Seller Profile Snapshot & Moderation Action Box */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Breeder Snapshot */}
            {seller && (
              <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-cyanGlow bg-aqua-950 px-2 py-0.5 rounded border border-aqua-500/30">
                    Seller Farm Details
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    seller.status === 'APPROVED' ? 'bg-emerald-950 text-emerald-300' : 'bg-amber-950 text-amber-300'
                  }`}>
                    {seller.status}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                    <span>{seller.business_name}</span>
                    {seller.status === 'APPROVED' && (
                      <CheckCircle2 className="w-4 h-4 text-cyanGlow" />
                    )}
                  </h3>
                  <p className="text-xs text-slate-400 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-cyanGlow" />
                    <span>{seller.locality}, {seller.taluk}, {seller.district}</span>
                  </p>
                  <p className="text-xs text-slate-300 font-mono">
                    Phone: {seller.phone} • Email: {seller.email}
                  </p>
                </div>
              </div>
            )}

            {/* Pricing & Stock Details */}
            <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-3">
              <h3 className="text-sm font-bold text-white">Pricing & Inventory</h3>
              
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-ocean-900 border border-ocean-800">
                  <span className="text-slate-400 block text-[10px]">Selling Price</span>
                  <strong className="text-lg font-mono text-white">₹{listing.selling_price}</strong>
                </div>
                <div className="p-3 rounded-2xl bg-ocean-900 border border-ocean-800">
                  <span className="text-slate-400 block text-[10px]">Original Price</span>
                  <strong className="text-lg font-mono text-slate-400">
                    {listing.original_price ? `₹${listing.original_price}` : 'None'}
                  </strong>
                </div>
                <div className="p-3 rounded-2xl bg-ocean-900 border border-ocean-800">
                  <span className="text-slate-400 block text-[10px]">Stock Quantity</span>
                  <strong className="text-lg font-mono text-cyanGlow">{listing.stock_quantity}</strong>
                </div>
                <div className="p-3 rounded-2xl bg-ocean-900 border border-ocean-800">
                  <span className="text-slate-400 block text-[10px]">Unit Type</span>
                  <strong className="text-xs font-sans text-white">
                    {UNIT_TYPE_LABELS[listing.unit_type] || listing.unit_type}
                  </strong>
                </div>
              </div>
            </div>

            {/* Moderation Controls Card */}
            <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-4 shadow-2xl">
              <h3 className="text-base font-bold text-white font-heading flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-cyanGlow" />
                <span>Moderation Decision</span>
              </h3>

              {listing.admin_notes && (
                <div className="p-3 rounded-xl bg-ocean-900 border border-ocean-800 text-xs">
                  <span className="text-slate-400 block text-[10px]">Current Moderation Note:</span>
                  <p className="text-slate-200 mt-0.5">{listing.admin_notes}</p>
                </div>
              )}

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => handleStatusChange('APPROVED')}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-ocean-950 font-bold text-xs shadow-lg flex items-center justify-center gap-2 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approve & Publish to Marketplace</span>
                </button>

                <button
                  type="button"
                  onClick={() => setModalAction('REQUEST_CHANGES')}
                  className="w-full py-2.5 rounded-2xl bg-ocean-850 hover:bg-ocean-800 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center justify-center gap-2 transition-all"
                >
                  <AlertCircle className="w-4 h-4" />
                  <span>Request Changes from Seller</span>
                </button>

                <button
                  type="button"
                  onClick={() => setModalAction('REJECTED')}
                  className="w-full py-2.5 rounded-2xl bg-ocean-850 hover:bg-rose-950 text-rose-300 border border-rose-500/40 text-xs font-bold flex items-center justify-center gap-2 transition-all"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Reject Listing</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Moderation Notes Modal */}
      {modalAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="glass-panel p-6 rounded-3xl border border-ocean-700 max-w-md w-full space-y-4">
            <h3 className="text-base font-bold text-white">
              {modalAction === 'REQUEST_CHANGES' ? 'Request Changes' : 'Reject Listing'}
            </h3>
            <p className="text-xs text-slate-300">
              Provide feedback for the seller explaining what needs correction or why this listing cannot be approved:
            </p>

            <textarea
              rows={4}
              placeholder="e.g. Please upload clear photos showing the strain and finnage under natural lighting..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl glass-input leading-relaxed"
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalAction(null)}
                className="px-4 py-2 rounded-xl bg-ocean-850 text-slate-300 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleStatusChange(modalAction)}
                className={`px-5 py-2 rounded-xl font-bold text-xs ${
                  modalAction === 'REQUEST_CHANGES'
                    ? 'bg-amber-500 text-ocean-950'
                    : 'bg-rose-600 text-white'
                }`}
              >
                Confirm Decision
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
