import React, { useState, useMemo, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { isSupabaseConfigured } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { AdminNav } from '../../components/admin/AdminNav';
import { ListingStatus } from '../../types/listing';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Sparkles,
  ShieldAlert,
  MapPin,
  Clock,
  Store,
  ExternalLink,
  FileCheck,
  PauseCircle,
  HelpCircle,
} from 'lucide-react';

export const AdminListingReviewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [notes, setNotes] = useState<string>('');
  const [modalAction, setModalAction] = useState<ListingStatus | null>(null);
  const [version, setVersion] = useState<number>(0);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  useEffect(() => {
    const unsub = dbService.subscribe(() => setVersion((v) => v + 1));
    if (isSupabaseConfigured()) {
      setIsSyncing(true);
      dbService.syncWithSupabase().finally(() => {
        setIsSyncing(false);
        setVersion((v) => v + 1);
      });
    }
    return unsub;
  }, [id]);

  const listing = useMemo(() => {
    return id ? dbService.getListingById(id) : undefined;
  }, [id, version]);

  const seller = useMemo(() => {
    return listing ? dbService.getSellerByUserId(listing.seller_id) : undefined;
  }, [listing, version]);

  const species = useMemo(() => {
    return listing?.species_id ? dbService.getSpeciesById(listing.species_id) : undefined;
  }, [listing, version]);

  if (!listing) {
    return (
      <div className="min-h-screen bg-ocean-950 text-slate-100 flex flex-col lg:flex-row">
        <AdminNav />
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="glass-panel p-8 rounded-3xl border border-ocean-700 text-center space-y-4 max-w-md">
            <h2 className="text-xl font-bold text-white">
              {isSyncing ? 'Fetching Listing from Cloud...' : 'Listing Not Found'}
            </h2>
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
    if (!user) return;

    if ((status === 'REJECTED' || status === 'REQUEST_CHANGES' || status === 'SUSPENDED') && !notes.trim()) {
      showToast({
        type: 'error',
        title: 'Feedback Required',
        message: 'Please provide a moderation note explaining why changes, rejection, or suspension are necessary.',
      });
      return;
    }

    let ok = false;
    if (status === 'APPROVED') {
      ok = dbService.approveListing(listing.id, user.id, user.name, notes.trim() || undefined);
    } else if (status === 'REJECTED') {
      ok = dbService.rejectListing(listing.id, user.id, user.name, notes.trim());
    } else if (status === 'REQUEST_CHANGES') {
      ok = dbService.requestListingChanges(listing.id, user.id, user.name, notes.trim());
    } else if (status === 'SUSPENDED') {
      ok = dbService.suspendListing(listing.id, user.id, user.name, notes.trim());
    }

    if (ok) {
      showToast({
        type: status === 'APPROVED' ? 'success' : 'info',
        title: `Listing ${status.replace('_', ' ')}`,
        message: `The listing "${listing.title}" has been updated to ${status}.`,
      });
      setModalAction(null);
      navigate('/admin/listings');
    }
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

      <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
        
        {/* Navigation & Status Breadcrumb */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <Link
            to="/admin/listings"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyanGlow hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Listings</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Current Status:</span>
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full border ${
                listing.status === 'APPROVED'
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                  : listing.status === 'SUSPENDED'
                  ? 'bg-rose-950 text-rose-300 border-rose-500/40'
                  : listing.status === 'REJECTED'
                  ? 'bg-red-950 text-red-300 border-red-500/40'
                  : listing.status === 'REQUEST_CHANGES'
                  ? 'bg-amber-950 text-amber-300 border-amber-500/40'
                  : 'bg-cyan-950 text-cyanGlow border-cyanGlow/40'
              }`}
            >
              {listing.status}
            </span>
          </div>
        </div>

        {/* Top Header Card */}
        <div className="p-6 rounded-3xl glass-panel-glow border-aqua-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-widest text-cyanGlow font-bold">
              Listing Moderation Review
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white font-heading">
              {listing.title}
            </h1>
            <p className="text-xs text-slate-400">
              Submitted on {new Date(listing.created_at).toLocaleDateString()} • Last modified:{' '}
              {new Date(listing.updated_at).toLocaleDateString()}
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleBoost}
              className={`px-3 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
                listing.is_boosted
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-ocean-900 text-slate-300 border-ocean-700 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{listing.is_boosted ? 'Featured (Boosted)' : 'Boost Listing'}</span>
            </button>

            {listing.status !== 'APPROVED' && (
              <button
                type="button"
                onClick={() => setModalAction('APPROVED')}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-ocean-950 font-bold text-xs shadow-glow-emerald flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Approve Listing</span>
              </button>
            )}

            {listing.status === 'APPROVED' && (
              <button
                type="button"
                onClick={() => setModalAction('SUSPENDED')}
                className="px-3 py-2 rounded-xl bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-500/40 text-xs font-semibold flex items-center gap-1.5"
              >
                <PauseCircle className="w-3.5 h-3.5" />
                <span>Suspend</span>
              </button>
            )}

            {listing.status !== 'REQUEST_CHANGES' && listing.status !== 'APPROVED' && (
              <button
                type="button"
                onClick={() => setModalAction('REQUEST_CHANGES')}
                className="px-3 py-2 rounded-xl bg-amber-950 hover:bg-amber-900 text-amber-300 border border-amber-500/40 text-xs font-semibold flex items-center gap-1.5"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Request Changes</span>
              </button>
            )}

            {listing.status !== 'REJECTED' && listing.status !== 'APPROVED' && (
              <button
                type="button"
                onClick={() => setModalAction('REJECTED')}
                className="px-3 py-2 rounded-xl bg-red-950 hover:bg-red-900 text-red-300 border border-red-500/40 text-xs font-semibold flex items-center gap-1.5"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Reject</span>
              </button>
            )}
          </div>
        </div>

        {/* Restricted Species Warning */}
        {species?.is_restricted && (
          <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs">
              <h4 className="font-bold text-amber-300">Restricted Species Verification Required</h4>
              <p className="text-slate-300">
                This fish species ({species.name} - <em>{species.scientific_name}</em>) is marked as restricted. Ensure attached permits, health certifications, and source lineage meet state ornamental wildlife standards.
              </p>
            </div>
          </div>
        )}

        {/* Main Grid: 2 Cols Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left 2 Cols: Media & Detailed Specs */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Media Gallery */}
            <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-4">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Submitted Photos & Media ({listing.images.length})
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {listing.images.map((img, idx) => (
                  <div key={idx} className="relative rounded-2xl overflow-hidden border border-ocean-700 group bg-ocean-900">
                    <img
                      src={img}
                      alt={`${listing.title} ${idx + 1}`}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute bottom-2 left-2 bg-ocean-950/80 text-[10px] text-white px-2 py-0.5 rounded-md font-mono border border-ocean-700">
                      Photo {idx + 1}
                    </span>
                  </div>
                ))}
              </div>

              {listing.video_url && (
                <div className="pt-2">
                  <span className="text-xs text-slate-400 block mb-1">Attached Video URL:</span>
                  <a
                    href={listing.video_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-mono text-cyanGlow hover:underline flex items-center gap-1"
                  >
                    <span>{listing.video_url}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>

            {/* Description & Technical Specs */}
            <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-4">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Listing Content & Parameters
              </h2>

              <div className="p-4 rounded-2xl bg-ocean-900/60 text-xs text-slate-200 leading-relaxed">
                <span className="text-slate-400 block mb-1 font-semibold">Description:</span>
                {listing.description}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-ocean-900/50 space-y-0.5">
                  <span className="text-slate-400 text-[10px]">Selling Price</span>
                  <p className="font-bold text-cyanGlow font-mono text-sm">₹{listing.selling_price}</p>
                </div>

                <div className="p-3 rounded-xl bg-ocean-900/50 space-y-0.5">
                  <span className="text-slate-400 text-[10px]">Stock Available</span>
                  <p className="font-bold text-white font-mono text-sm">{listing.stock_quantity} Units</p>
                </div>

                <div className="p-3 rounded-xl bg-ocean-900/50 space-y-0.5">
                  <span className="text-slate-400 text-[10px]">Unit Type</span>
                  <p className="font-bold text-white">{listing.unit_type}</p>
                </div>

                {listing.temperature && (
                  <div className="p-3 rounded-xl bg-ocean-900/50 space-y-0.5">
                    <span className="text-slate-400 text-[10px]">Water Temp</span>
                    <p className="font-bold text-white">{listing.temperature}</p>
                  </div>
                )}

                {listing.ph && (
                  <div className="p-3 rounded-xl bg-ocean-900/50 space-y-0.5">
                    <span className="text-slate-400 text-[10px]">pH Range</span>
                    <p className="font-bold text-white">{listing.ph}</p>
                  </div>
                )}

                {listing.diet && (
                  <div className="p-3 rounded-xl bg-ocean-900/50 space-y-0.5">
                    <span className="text-slate-400 text-[10px]">Diet</span>
                    <p className="font-bold text-white">{listing.diet}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Supporting Documents (if uploaded for restricted species) */}
            {listing.supporting_documents && listing.supporting_documents.length > 0 && (
              <div className="glass-panel p-6 rounded-3xl border border-amber-500/30 space-y-3">
                <h2 className="text-sm font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-amber-400" />
                  <span>Restricted Species Documentation ({listing.supporting_documents.length})</span>
                </h2>

                <div className="space-y-2">
                  {listing.supporting_documents.map((doc) => (
                    <div key={doc.id} className="p-3 rounded-xl bg-ocean-900/60 border border-ocean-800 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-white">{doc.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          Type: {doc.document_type} • Uploaded: {new Date(doc.uploaded_at).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-950 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                        {doc.verification_status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Right Col: Seller Card & Moderation Timeline */}
          <div className="space-y-6">
            
            {/* Seller Profile Card */}
            <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-4">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Store className="w-4 h-4 text-cyanGlow" />
                <span>Seller Details</span>
              </h2>

              {seller ? (
                <div className="space-y-3 text-xs">
                  <div className="flex items-center gap-3">
                    <img
                      src={seller.business_image || '/assets/aquarium services.jpg'}
                      alt={seller.business_name}
                      className="w-12 h-12 rounded-xl object-cover border border-ocean-700"
                    />
                    <div>
                      <h3 className="font-bold text-white text-sm">{seller.business_name}</h3>
                      <p className="text-[11px] text-slate-400">{seller.seller_type}</p>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/30 inline-block mt-0.5">
                        {seller.status}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-ocean-900/50 space-y-1 font-mono text-[11px]">
                    <div className="text-slate-300">📞 +91 {seller.phone}</div>
                    <div className="text-slate-400">{seller.email}</div>
                    <div className="text-slate-400 flex items-center gap-1 pt-1 font-sans">
                      <MapPin className="w-3 h-3 text-cyanGlow" />
                      <span>{seller.locality}, {seller.taluk}, {seller.district}</span>
                    </div>
                  </div>

                  <Link
                    to={`/admin/sellers/${seller.user_id}`}
                    className="w-full py-2 rounded-xl bg-ocean-900 hover:bg-ocean-800 text-cyanGlow text-xs font-bold text-center block border border-ocean-700"
                  >
                    View Full Seller KYC
                  </Link>
                </div>
              ) : (
                <p className="text-xs text-slate-400">Seller information not found.</p>
              )}
            </div>

            {/* Moderation Timeline History */}
            <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-4">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Clock className="w-4 h-4 text-cyanGlow" />
                <span>Moderation History</span>
              </h2>

              {listing.moderation_history && listing.moderation_history.length > 0 ? (
                <div className="space-y-3">
                  {listing.moderation_history.map((event, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-ocean-900/60 border border-ocean-800 text-xs space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                        <span>{new Date(event.date).toLocaleDateString()}</span>
                        <span className="font-bold text-cyanGlow">{event.action}</span>
                      </div>
                      <p className="text-slate-200">{event.note || 'No notes provided.'}</p>
                      {event.admin_name && (
                        <p className="text-[10px] text-slate-400">By: {event.admin_name}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 text-center py-4">No prior moderation actions.</p>
              )}
            </div>

          </div>

        </div>

      </main>

      {/* Confirmation & Feedback Modal */}
      {modalAction && (
        <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full glass-panel-glow border-aqua-500/50 p-6 rounded-3xl space-y-4 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-white">
              {modalAction === 'APPROVED'
                ? 'Approve Listing for Marketplace'
                : modalAction === 'REQUEST_CHANGES'
                ? 'Request Changes from Seller'
                : modalAction === 'SUSPENDED'
                ? 'Suspend Marketplace Listing'
                : 'Reject Listing Submission'}
            </h3>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-300">
                {modalAction === 'APPROVED' ? 'Admin Note (Optional):' : 'Mandatory Feedback for Seller:'}
              </label>
              <textarea
                rows={3}
                placeholder={
                  modalAction === 'APPROVED'
                    ? 'e.g. Verified strain lineage and stock availability.'
                    : 'e.g. Please update photos to show clear dorsal finnage and correct unit price.'
                }
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full p-3 rounded-xl glass-input text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-ocean-800">
              <button
                type="button"
                onClick={() => {
                  setModalAction(null);
                  setNotes('');
                }}
                className="px-4 py-2 rounded-xl bg-ocean-900 text-slate-300 text-xs font-semibold hover:bg-ocean-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleStatusChange(modalAction)}
                className={`px-4 py-2 rounded-xl text-xs font-bold ${
                  modalAction === 'APPROVED'
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-ocean-950 shadow-glow-emerald'
                    : 'bg-rose-600 hover:bg-rose-500 text-white shadow-glow-rose'
                }`}
              >
                Confirm {modalAction.replace('_', ' ')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
