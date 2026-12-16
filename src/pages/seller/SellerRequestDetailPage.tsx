import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { isSupabaseConfigured } from '../../lib/supabase';
import { analyticsService } from '../../services/analyticsService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PURCHASE_REQUEST_STATUS_LABELS } from '../../types/purchaseRequest';
import { UNIT_TYPE_LABELS } from '../../types/listing';
import {
  ArrowLeft,
  Clock,
  CheckCircle2,
  MessageCircle,
  Phone,
  MapPin,
  ShieldCheck,
  Eye,
  Lock,
} from 'lucide-react';

export const SellerRequestDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [request, setRequest] = useState(() => (id ? dbService.getPurchaseRequestById(id) : undefined));
  const [isSyncing, setIsSyncing] = useState(false);
  const [responseNote, setResponseNote] = useState('');
  const [rejectReason, setRejectReason] = useState('Out of stock currently');
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);

  useEffect(() => {
    if (id) {
      setRequest(dbService.getPurchaseRequestById(id));
    }

    const unsubDb = dbService.subscribe(() => {
      if (id) setRequest(dbService.getPurchaseRequestById(id));
    });

    if (id && isSupabaseConfigured()) {
      setIsSyncing(true);
      dbService
        .syncWithSupabase()
        .then(() => {
          setRequest(dbService.getPurchaseRequestById(id));
        })
        .catch(() => {})
        .finally(() => setIsSyncing(false));
    }

    return unsubDb;
  }, [id]);

  // Tenant authorization check
  const isAuthorized = Boolean(user && request && (user.role === 'ADMIN' || request.seller_id === user.id));

  useEffect(() => {
    if (id && user && request && request.status === 'REQUESTED' && isAuthorized) {
      dbService.sellerViewPurchaseRequest(id, user.id);
      setRequest(dbService.getPurchaseRequestById(id));
      analyticsService.trackPurchaseRequestStatusChange('VIEWED', {
        purchaseRequestId: id,
        productId: request.listing_id,
        sellerId: request.seller_id,
        price: request.price_at_request,
        quantity: request.quantity,
      });
    }
  }, [id, user, isAuthorized]);

  if (!request) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4 text-center">
        <div className="space-y-3">
          <h2 className="text-xl font-bold text-white">
            {isSyncing ? 'Loading Purchase Request...' : 'Purchase Request Not Found'}
          </h2>
          <p className="text-xs text-slate-400">
            {isSyncing
              ? 'Fetching the latest inquiry details from cloud storage.'
              : 'This request might have been removed or does not exist.'}
          </p>
          <Link
            to="/seller/requests"
            className="inline-block px-4 py-2 rounded-xl bg-aqua-500 text-ocean-950 text-xs font-bold"
          >
            Back to Requests
          </Link>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4 text-center">
        <div className="max-w-md w-full glass-panel-glow p-8 rounded-3xl border border-rose-500/30 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-950/80 border border-rose-500/40 text-rose-400 flex items-center justify-center mx-auto shadow-lg shadow-rose-950/50">
            <Lock className="w-7 h-7" />
          </div>
          <span className="text-[11px] uppercase tracking-widest font-bold text-rose-400 bg-rose-950/60 px-3 py-1 rounded-full border border-rose-500/30">
            403 — Unauthorized Access
          </span>
          <h2 className="text-xl font-bold text-white font-heading">
            Restricted Purchase Request
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            You do not have authorization to view or manage purchase inquiries assigned to another seller farm.
          </p>
          <div className="pt-2">
            <Link
              to="/seller/requests"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-aqua-500 hover:bg-aqua-400 text-ocean-950 text-xs font-bold transition-all shadow-glow-cyan"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to My Requests</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleAccept = () => {
    if (!user) return;
    const updated = dbService.updatePurchaseRequestStatus(
      request.id,
      'ACCEPTED',
      user.id,
      'SELLER',
      responseNote.trim() || 'Breeder accepted inquiry'
    );
    if (updated) setRequest(updated);

    analyticsService.trackPurchaseRequestStatusChange('ACCEPTED', {
      purchaseRequestId: request.id,
      productId: request.listing_id,
      sellerId: request.seller_id,
      price: request.price_at_request,
      quantity: request.quantity,
      note: responseNote.trim(),
    });

    showToast({
      type: 'success',
      title: 'Request Accepted! 🎉',
      message: `Purchase request #${request.public_request_id} accepted. You can now coordinate collection with ${request.buyer_name}.`,
    });
  };

  const handleReject = () => {
    if (!user) return;
    const updated = dbService.updatePurchaseRequestStatus(
      request.id,
      'REJECTED',
      user.id,
      'SELLER',
      responseNote.trim() || undefined,
      rejectReason
    );
    if (updated) setRequest(updated);
    setIsRejectModalOpen(false);

    analyticsService.trackPurchaseRequestStatusChange('REJECTED', {
      purchaseRequestId: request.id,
      productId: request.listing_id,
      sellerId: request.seller_id,
      price: request.price_at_request,
      quantity: request.quantity,
      note: rejectReason,
    });

    showToast({
      type: 'info',
      title: 'Request Declined',
      message: `Request #${request.public_request_id} declined.`,
    });
  };

  const handleMarkCompleted = () => {
    if (!user) return;
    const updated = dbService.updatePurchaseRequestStatus(
      request.id,
      'COMPLETED',
      user.id,
      'SELLER',
      'Breeder reported direct transaction completed'
    );
    if (updated) setRequest(updated);

    analyticsService.trackPurchaseRequestStatusChange('COMPLETED', {
      purchaseRequestId: request.id,
      productId: request.listing_id,
      sellerId: request.seller_id,
      price: request.price_at_request,
      quantity: request.quantity,
    });

    showToast({
      type: 'success',
      title: 'Transaction Completed! 🐟',
      message: 'Great job! Live specimen handoff reported successfully.',
    });
  };

  const handleWhatsAppBuyer = () => {
    const phone = request.buyer_phone || '9880000001';
    const text = encodeURIComponent(
      `Hello ${request.buyer_name}! I am following up on your purchase request #${request.public_request_id} for "${request.product_title}" (${request.quantity} units) on Aqua Hobbyists Kudla.`
    );

    analyticsService.trackWhatsAppClick({
      sellerId: request.seller_id,
      productId: request.listing_id,
      purchaseRequestId: request.id,
      source: 'SELLER_REQUEST_DETAIL',
    });

    window.open(`https://wa.me/91${phone}?text=${text}`, '_blank');
  };

  const handleCallBuyer = () => {
    const phone = request.buyer_phone || '9880000001';

    analyticsService.trackSellerPhoneClick({
      sellerId: request.seller_id,
      productId: request.listing_id,
      purchaseRequestId: request.id,
    });

    window.open(`tel:${phone}`, '_self');
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-8 px-3 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-ocean-800">
          <div className="flex items-center gap-3">
            <Link
              to="/seller/requests"
              className="p-2.5 rounded-2xl bg-ocean-900 hover:bg-ocean-850 text-slate-300 border border-ocean-800"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-white font-heading">
                  Request #{request.public_request_id}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-aqua-950 text-cyanGlow border border-aqua-500/30">
                  {PURCHASE_REQUEST_STATUS_LABELS[request.status] || request.status}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Submitted by {request.buyer_name} ({request.buyer_taluk || 'Coastal Karnataka'}) on {new Date(request.created_at).toLocaleString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Action Decision Card for Pending Requests */}
        {['REQUESTED', 'SELLER_VIEWED'].includes(request.status) && (
          <div className="glass-panel-glow border-aqua-500/50 p-5 rounded-3xl space-y-4">
            <div className="flex items-center gap-2 text-cyanGlow">
              <Eye className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Awaiting Breeder Response</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Optional Response Note to Buyer:
              </label>
              <input
                type="text"
                placeholder="e.g. Stock ready for pickup after 4 PM, healthy and feeding on live daphnia..."
                value={responseNote}
                onChange={(e) => setResponseNote(e.target.value)}
                className="w-full p-3 rounded-xl glass-input text-xs"
              />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleAccept}
                className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Accept Purchase Request</span>
              </button>

              <button
                type="button"
                onClick={() => setIsRejectModalOpen(true)}
                className="px-5 py-3 rounded-xl bg-ocean-900 hover:bg-red-950/60 text-slate-300 hover:text-red-300 border border-ocean-800 text-xs font-semibold"
              >
                Decline
              </button>
            </div>
          </div>
        )}

        {request.status === 'ACCEPTED' && (
          <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-500/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-slate-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <div>
                <strong className="text-emerald-300 block">You accepted this purchase request.</strong>
                <span>Coordinate pickup, farm visit, or local delivery directly with the buyer.</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleMarkCompleted}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold whitespace-nowrap self-end sm:self-auto shadow-md"
            >
              Mark Transaction Completed
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Product & Timeline */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Listing Summary */}
            <div className="glass-panel p-5 rounded-3xl border border-ocean-800 space-y-4 shadow-lg">
              <h3 className="text-sm font-bold text-white">Item Inquired</h3>
              
              <div className="flex items-start gap-4">
                <img
                  src={request.product_image}
                  alt=""
                  className="w-20 h-20 rounded-2xl object-cover border border-ocean-700 flex-shrink-0"
                />
                <div className="min-w-0 space-y-1 flex-1">
                  <h4 className="font-bold text-white text-base leading-tight">
                    {request.product_title}
                  </h4>
                  <p className="text-xs text-slate-400">
                    Unit Type: <span className="text-slate-200">{UNIT_TYPE_LABELS[request.unit_type] || request.unit_type}</span>
                  </p>
                  <div className="flex items-center gap-3 pt-1">
                    <span className="font-mono font-bold text-sm text-cyanGlow">
                      ₹{Number(request.price_at_request || 0).toLocaleString('en-IN')} / unit
                    </span>
                    <span className="text-xs text-slate-400">
                      Requested: <strong className="text-white font-mono">{request.quantity} units</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-ocean-800 flex items-center justify-between text-xs">
                <span className="text-slate-400">Snapshot Total Value:</span>
                <span className="font-mono font-extrabold text-lg text-cyanGlow">
                  ₹{(Number(request.quantity || 1) * Number(request.price_at_request || 0)).toLocaleString('en-IN')}
                </span>
              </div>

              {request.buyer_message && (
                <div className="pt-3 border-t border-ocean-800 text-xs text-slate-300">
                  <span className="text-slate-400 block text-[11px] font-semibold mb-0.5">Message from Buyer:</span>
                  <p className="p-3 rounded-xl bg-ocean-900/60 border border-ocean-800 leading-relaxed italic">
                    "{request.buyer_message}"
                  </p>
                </div>
              )}
            </div>

            {/* Interaction Timeline */}
            <div className="glass-panel p-5 rounded-3xl border border-ocean-800 space-y-4 shadow-lg">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-cyanGlow" />
                <span>Interaction Timeline</span>
              </h3>

              <div className="space-y-4 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-ocean-800 pl-8">
                {(request.timeline || []).map((event, idx) => (
                  <div key={idx} className="relative space-y-0.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-cyanGlow absolute -left-[26px] top-1.5 ring-4 ring-ocean-950" />
                    <div className="flex items-center justify-between text-xs">
                      <strong className="text-white font-medium">
                        {PURCHASE_REQUEST_STATUS_LABELS[event.status] || event.status}
                      </strong>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {new Date(event.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    {event.note && (
                      <p className="text-xs text-slate-300">{event.note}</p>
                    )}
                    <span className="text-[10px] text-slate-500 block">
                      Actor: {event.actor} • {new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Col: Buyer Coarse Profile & Safe Direct Connect */}
          <div className="space-y-6">
            
            {/* Buyer Contact Card */}
            <div className="glass-panel p-5 rounded-3xl border border-ocean-800 space-y-4 shadow-lg">
              <div>
                <span className="text-[10px] uppercase font-bold text-cyanGlow bg-aqua-950 px-2 py-0.5 rounded border border-aqua-500/30">
                  Buyer Details
                </span>
                <h3 className="text-base font-bold text-white mt-1">
                  {request.buyer_name}
                </h3>
                <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-cyanGlow" />
                  <span>{request.buyer_locality ? `${request.buyer_locality}, ` : ''}{request.buyer_taluk || 'Dakshina Kannada'}</span>
                </p>
              </div>

              <div className="space-y-2 pt-1 border-t border-ocean-800">
                <button
                  type="button"
                  onClick={handleWhatsAppBuyer}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md"
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                  <span>WhatsApp Buyer</span>
                </button>

                <button
                  type="button"
                  onClick={handleCallBuyer}
                  className="w-full py-2.5 rounded-xl bg-ocean-900 hover:bg-ocean-850 text-cyanGlow border border-cyanGlow/40 text-xs font-bold flex items-center justify-center gap-2 transition-all"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Buyer</span>
                </button>
              </div>
            </div>

            {/* Breeder Trust Tip */}
            <div className="p-4 rounded-2xl bg-ocean-900/40 border border-ocean-800/80 text-xs text-slate-400 space-y-2">
              <div className="flex items-center gap-1.5 text-cyanGlow font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Breeder Direct Commerce</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Confirm pickup schedules and live packaging (breather bags/oxygenation) directly with the buyer. Ensure water parameters and acclimation guidance are shared for healthy livestock transfer.
              </p>
            </div>

          </div>
        </div>

        {/* DECLINE MODAL */}
        {isRejectModalOpen && (
          <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="max-w-md w-full glass-panel-glow border-red-500/40 rounded-3xl p-6 space-y-4">
              <h3 className="text-base font-bold text-white">
                Decline Request #{request.public_request_id}?
              </h3>
              <p className="text-xs text-slate-300">
                Let the buyer know why this request cannot be fulfilled at this time:
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Reason for declining:</label>
                <select
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="w-full p-2.5 rounded-xl glass-input text-xs"
                >
                  <option value="Out of stock currently">Out of stock currently</option>
                  <option value="Quantity requested unavailable">Quantity requested unavailable</option>
                  <option value="Specimen currently in breeding conditioning">Specimen currently in breeding conditioning</option>
                  <option value="Cannot fulfill to requested locality">Cannot fulfill to requested locality</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-ocean-800">
                <button
                  type="button"
                  onClick={() => setIsRejectModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-ocean-900 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleReject}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold"
                >
                  Confirm Decline
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
