import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { analyticsService } from '../../services/analyticsService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { RequestReportModal } from '../../components/common/RequestReportModal';
import { PURCHASE_REQUEST_STATUS_LABELS } from '../../types/purchaseRequest';
import { UNIT_TYPE_LABELS } from '../../types/listing';
import {
  ArrowLeft,
  Clock,
  CheckCircle2,
  XCircle,
  MessageCircle,
  Phone,
  MapPin,
  AlertTriangle,
  ShieldCheck,
  Lock,
} from 'lucide-react';

export const BuyerPurchaseRequestDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isCancelConfirmOpen, setIsCancelConfirmOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('Found another option locally');
  const [isCompleteConfirmOpen, setIsCompleteConfirmOpen] = useState(false);

  const request = id ? dbService.getPurchaseRequestById(id) : undefined;
  const seller = request ? dbService.getSellerByUserId(request.seller_id) : undefined;

  // Tenant authorization check
  const isAuthorized = Boolean(user && request && (user.role === 'ADMIN' || request.buyer_id === user.id));

  if (!request) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4 text-center">
        <div className="space-y-3">
          <h2 className="text-xl font-bold text-white">Purchase Request Not Found</h2>
          <p className="text-xs text-slate-400">This request might have been moved or removed.</p>
          <Link
            to="/account/requests"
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
            You do not have authorization to view purchase inquiries submitted by another buyer account.
          </p>
          <div className="pt-2">
            <Link
              to="/account/requests"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-aqua-500 hover:bg-aqua-400 text-ocean-950 text-xs font-bold transition-all shadow-glow-cyan"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to My Inquiries</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleWhatsApp = () => {
    const phone = seller?.phone || request.seller_phone || '9880000002';
    const text = encodeURIComponent(
      `Hi! I am contacting you regarding purchase request #${request.public_request_id} on Aqua Hobbyists Kudla for "${request.product_title}" (${request.quantity} ${
        UNIT_TYPE_LABELS[request.unit_type] || request.unit_type
      }).`
    );

    analyticsService.trackWhatsAppClick({
      sellerId: request.seller_id,
      productId: request.listing_id,
      purchaseRequestId: request.id,
      source: 'REQUEST_DETAIL',
    });

    window.open(`https://wa.me/91${phone}?text=${text}`, '_blank');
  };

  const handleCall = () => {
    const phone = seller?.phone || request.seller_phone || '9880000002';

    analyticsService.trackSellerPhoneClick({
      sellerId: request.seller_id,
      productId: request.listing_id,
      purchaseRequestId: request.id,
    });

    window.open(`tel:${phone}`, '_self');
  };

  const handleCancelRequest = () => {
    if (!user) return;
    dbService.updatePurchaseRequestStatus(
      request.id,
      'CANCELLED_BY_BUYER',
      user.id,
      'BUYER',
      `Buyer cancelled request: ${cancelReason}`,
      cancelReason
    );

    setIsCancelConfirmOpen(false);
    showToast({
      type: 'info',
      title: 'Request Cancelled',
      message: `Purchase request #${request.public_request_id} has been marked cancelled.`,
    });
  };

  const handleMarkCompleted = () => {
    if (!user) return;
    dbService.updatePurchaseRequestStatus(
      request.id,
      'COMPLETED',
      user.id,
      'BUYER',
      'Buyer reported transaction completed directly with breeder'
    );

    setIsCompleteConfirmOpen(false);
    showToast({
      type: 'success',
      title: 'Transaction Reported Completed! 🐟',
      message: 'Thank you for supporting local coastal breeders in Dakshina Kannada & Udupi!',
    });
  };

  const canCancel = ['REQUESTED', 'SELLER_VIEWED', 'SELLER_RESPONDED'].includes(request.status);

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-8 px-3 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-ocean-800">
          <div className="flex items-center gap-3">
            <Link
              to="/account/requests"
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
                Created on {new Date(request.created_at).toLocaleString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsReportModalOpen(true)}
            className="text-xs text-slate-400 hover:text-amber-400 flex items-center gap-1.5 p-2 rounded-xl bg-ocean-900 border border-ocean-800 transition-colors"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Report Problem</span>
          </button>
        </div>

        {/* Status Alert Banner */}
        {request.status === 'ACCEPTED' && (
          <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-500/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-slate-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <div>
                <strong className="text-emerald-300 block">Seller accepted your purchase request.</strong>
                <span>You can now coordinate pickup or delivery directly with the breeder on WhatsApp or Phone.</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsCompleteConfirmOpen(true)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold whitespace-nowrap self-end sm:self-auto shadow-md"
            >
              Mark Transaction Completed
            </button>
          </div>
        )}

        {request.status === 'REJECTED' && (
          <div className="p-4 rounded-2xl bg-red-950/60 border border-red-500/50 flex items-center gap-2.5 text-xs text-slate-200">
            <XCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <div>
              <strong className="text-red-300 block">Seller was unable to fulfill this request.</strong>
              <span>Reason: {request.rejection_reason || 'Not currently available in desired quantity'}.</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left 2 Cols: Product & Timeline */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Product Summary */}
            <div className="glass-panel p-5 rounded-3xl border border-ocean-800 space-y-4 shadow-lg">
              <h3 className="text-sm font-bold text-white">Requested Item</h3>
              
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
                      ₹{request.price_at_request.toLocaleString('en-IN')} / unit
                    </span>
                    <span className="text-xs text-slate-400">
                      Quantity: <strong className="text-white font-mono">{request.quantity}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-ocean-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400">Snapshot Estimated Total:</span>
                <span className="font-mono font-extrabold text-lg text-cyanGlow">
                  ₹{(request.quantity * request.price_at_request).toLocaleString('en-IN')}
                </span>
              </div>

              {request.buyer_message && (
                <div className="pt-3 border-t border-ocean-800 text-xs text-slate-300">
                  <span className="text-slate-400 block text-[11px] font-semibold mb-0.5">Your Initial Message:</span>
                  <p className="p-3 rounded-xl bg-ocean-900/60 border border-ocean-800 leading-relaxed italic">
                    "{request.buyer_message}"
                  </p>
                </div>
              )}

              {request.seller_response_note && (
                <div className="pt-2 text-xs text-slate-300">
                  <span className="text-cyanGlow block text-[11px] font-semibold mb-0.5">Seller Response Note:</span>
                  <p className="p-3 rounded-xl bg-aqua-950/40 border border-aqua-500/30 leading-relaxed">
                    "{request.seller_response_note}"
                  </p>
                </div>
              )}
            </div>

            {/* Request Timeline */}
            <div className="glass-panel p-5 rounded-3xl border border-ocean-800 space-y-4 shadow-lg">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-cyanGlow" />
                <span>Interaction Timeline</span>
              </h3>

              <div className="space-y-4 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-ocean-800 pl-8">
                {request.timeline.map((event, idx) => (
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

          {/* Right Col: Breeder Contact & Safety */}
          <div className="space-y-6">
            
            {/* Breeder Info & Direct Contact */}
            <div className="glass-panel p-5 rounded-3xl border border-ocean-800 space-y-4 shadow-lg">
              <div>
                <span className="text-[10px] uppercase font-bold text-cyanGlow bg-aqua-950 px-2 py-0.5 rounded border border-aqua-500/30">
                  Breeder Details
                </span>
                <h3 className="text-base font-bold text-white mt-1">
                  {request.seller_name}
                </h3>
                {seller && (
                  <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-cyanGlow" />
                    <span>{seller.locality}, {seller.taluk}, {seller.district}</span>
                  </p>
                )}
              </div>

              <div className="space-y-2 pt-1 border-t border-ocean-800">
                <button
                  type="button"
                  onClick={handleWhatsApp}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md"
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                  <span>WhatsApp Breeder</span>
                </button>

                <button
                  type="button"
                  onClick={handleCall}
                  className="w-full py-2.5 rounded-xl bg-ocean-900 hover:bg-ocean-850 text-cyanGlow border border-cyanGlow/40 text-xs font-bold flex items-center justify-center gap-2 transition-all"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Breeder</span>
                </button>
              </div>

              {seller && (
                <Link
                  to={`/seller/${seller.user_id}`}
                  className="block text-center text-xs text-cyanGlow hover:underline pt-1"
                >
                  View full breeder farm profile →
                </Link>
              )}
            </div>

            {/* Cancellation Option */}
            {canCancel && (
              <div className="p-4 rounded-2xl bg-ocean-900/60 border border-ocean-800 space-y-2 text-xs">
                <span className="font-bold text-slate-300 block">Need to cancel this request?</span>
                <p className="text-slate-400 text-[11px]">
                  If your plans changed, you can withdraw your inquiry before the breeder prepares stock.
                </p>
                <button
                  type="button"
                  onClick={() => setIsCancelConfirmOpen(true)}
                  className="w-full py-2 rounded-xl bg-red-950/60 hover:bg-red-900/80 text-red-300 border border-red-500/40 text-xs font-semibold transition-colors"
                >
                  Cancel Purchase Request
                </button>
              </div>
            )}

            {/* Direct Connect Safety Notes */}
            <div className="p-4 rounded-2xl bg-ocean-900/40 border border-ocean-800/80 text-xs text-slate-400 space-y-2">
              <div className="flex items-center gap-1.5 text-cyanGlow font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Buyer Safety Tip</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Always inspect live specimens (fin health, coloration, swimming behavior) in person at collection or upon delivery before completing transactions.
              </p>
            </div>

          </div>
        </div>

        {/* CANCEL CONFIRMATION MODAL */}
        {isCancelConfirmOpen && (
          <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="max-w-md w-full glass-panel-glow border-red-500/40 rounded-3xl p-6 space-y-4">
              <h3 className="text-base font-bold text-white">Cancel Purchase Request #{request.public_request_id}?</h3>
              <p className="text-xs text-slate-300">
                Are you sure you want to cancel this inquiry for "{request.product_title}"?
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Reason for cancellation:</label>
                <select
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full p-2.5 rounded-xl glass-input text-xs"
                >
                  <option value="Found another option locally">Found another option locally</option>
                  <option value="Changed my mind / tank not ready">Changed my mind / tank not ready</option>
                  <option value="Price or quantity adjustments">Price or quantity adjustments</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-ocean-800">
                <button
                  type="button"
                  onClick={() => setIsCancelConfirmOpen(false)}
                  className="px-4 py-2 rounded-xl bg-ocean-900 text-slate-300 text-xs font-semibold"
                >
                  Keep Request
                </button>
                <button
                  type="button"
                  onClick={handleCancelRequest}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold"
                >
                  Confirm Cancellation
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MARK COMPLETE CONFIRMATION MODAL */}
        {isCompleteConfirmOpen && (
          <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="max-w-md w-full glass-panel-glow border-emerald-500/40 rounded-3xl p-6 space-y-4">
              <h3 className="text-base font-bold text-white">Mark Transaction Completed?</h3>
              <p className="text-xs text-slate-300">
                Did you successfully inspect and collect "{request.product_title}" from {request.seller_name}?
              </p>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-ocean-800">
                <button
                  type="button"
                  onClick={() => setIsCompleteConfirmOpen(false)}
                  className="px-4 py-2 rounded-xl bg-ocean-900 text-slate-300 text-xs font-semibold"
                >
                  Not Yet
                </button>
                <button
                  type="button"
                  onClick={handleMarkCompleted}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                >
                  Yes, Completed! 🐟
                </button>
              </div>
            </div>
          </div>
        )}

        {/* REPORT PROBLEM MODAL */}
        {isReportModalOpen && (
          <RequestReportModal
            request={request}
            onClose={() => setIsReportModalOpen(false)}
          />
        )}

      </div>
    </div>
  );
};
