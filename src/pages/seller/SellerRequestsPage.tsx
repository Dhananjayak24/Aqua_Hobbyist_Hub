import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { realtimeService } from '../../services/realtimeService';
import { isSupabaseConfigured } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PurchaseRequest, PurchaseRequestStatus, PURCHASE_REQUEST_STATUS_LABELS } from '../../types/purchaseRequest';
import { UNIT_TYPE_LABELS } from '../../types/listing';
import {
  Inbox,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  MessageCircle,
  ChevronRight,
  Eye,
  Sparkles,
} from 'lucide-react';

export const SellerRequestsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [requestsList, setRequestsList] = useState<PurchaseRequest[]>([]);
  const [activeActionModal, setActiveActionModal] = useState<{
    request: PurchaseRequest;
    type: 'ACCEPT' | 'REJECT';
  } | null>(null);
  const [actionNote, setActionNote] = useState('');
  const [rejectReason, setRejectReason] = useState('Out of stock currently');

  const userId = user?.id;

  const refreshRequests = useCallback(() => {
    if (!userId) return;
    setRequestsList(dbService.getPurchaseRequests({ sellerId: userId }));
  }, [userId]);

  useEffect(() => {
    refreshRequests();

    const unsubDb = dbService.subscribe(() => {
      refreshRequests();
    });

    if (!userId) return unsubDb;

    if (isSupabaseConfigured()) {
      dbService
        .syncWithSupabase()
        .then(() => {
          refreshRequests();
        })
        .catch(() => {});
    }

    // Realtime channel subscription for instant incoming buyer inquiries
    const unsubscribe = realtimeService.subscribeToSellerPurchaseRequests(userId, (newReq, eventType) => {
      setRequestsList((prev) => {
        const index = prev.findIndex((r) => r.id === newReq.id || r.public_request_id === newReq.public_request_id);
        if (index >= 0) {
          const updated = [...prev];
          updated[index] = newReq;
          return updated;
        }
        return [newReq, ...prev];
      });

      if (isSupabaseConfigured()) {
        dbService.syncWithSupabase().then(() => refreshRequests()).catch(() => {});
      }

      if (eventType === 'INSERT') {
        showToast({
          type: 'info',
          title: 'New Purchase Inquiry! 🐠',
          message: `${newReq.buyer_name} requested "${newReq.product_title}" (ID: #${newReq.public_request_id}).`,
        });
      }
    });

    return () => {
      unsubDb();
      unsubscribe();
    };
  }, [userId, refreshRequests, showToast]);

  const requests = requestsList;

  const filteredRequests = requests.filter((req) => {
    if (selectedStatus !== 'ALL' && req.status !== selectedStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        (req.public_request_id || '').toLowerCase().includes(q) ||
        (req.product_title || '').toLowerCase().includes(q) ||
        (req.buyer_name || '').toLowerCase().includes(q) ||
        Boolean(req.buyer_taluk && req.buyer_taluk.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const pendingCount = requests.filter((r) => r.status === 'REQUESTED' || r.status === 'SELLER_VIEWED').length;

  const handleConfirmAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeActionModal || !user) return;

    const { request, type } = activeActionModal;

    if (type === 'ACCEPT') {
      dbService.updatePurchaseRequestStatus(
        request.id,
        'ACCEPTED',
        user.id,
        'SELLER',
        actionNote.trim() || 'Breeder confirmed availability for pickup/delivery'
      );
      showToast({
        type: 'success',
        title: 'Request Accepted! 🎉',
        message: `Accepted request #${request.public_request_id}. Connect with buyer to coordinate collection.`,
      });
    } else {
      dbService.updatePurchaseRequestStatus(
        request.id,
        'REJECTED',
        user.id,
        'SELLER',
        actionNote.trim() || undefined,
        rejectReason
      );
      showToast({
        type: 'info',
        title: 'Request Declined',
        message: `Request #${request.public_request_id} has been marked declined.`,
      });
    }

    setActiveActionModal(null);
    setActionNote('');
    refreshRequests();
  };

  const getStatusBadge = (status: PurchaseRequestStatus) => {
    switch (status) {
      case 'REQUESTED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-950 text-amber-300 border border-amber-500/40 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <span>New Inquiry</span>
          </span>
        );
      case 'SELLER_VIEWED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-950 text-cyan-300 border border-cyan-500/40 flex items-center gap-1">
            <Eye className="w-3 h-3" />
            <span>Viewed</span>
          </span>
        );
      case 'ACCEPTED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>Accepted</span>
          </span>
        );
      case 'REJECTED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-950 text-red-300 border border-red-500/40 flex items-center gap-1">
            <XCircle className="w-3 h-3" />
            <span>Declined</span>
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-950 text-blue-300 border border-blue-500/40 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>Completed</span>
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-ocean-900 text-slate-400 border border-ocean-700">
            {PURCHASE_REQUEST_STATUS_LABELS[status] || status}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-8 px-3 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-ocean-800">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-white font-heading">
                Purchase Requests & Inquiries
              </h1>
              {pendingCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-ocean-950 font-bold text-xs animate-pulse">
                  {pendingCount} Pending
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Direct purchase intent inquiries submitted by local coastal buyers
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/seller/demand"
              className="px-4 py-2.5 rounded-xl bg-ocean-900 hover:bg-ocean-850 text-cyanGlow border border-cyanGlow/40 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>Buyer Demand Radar</span>
            </Link>

            <Link
              to="/seller/dashboard"
              className="px-4 py-2.5 rounded-xl bg-ocean-850 hover:bg-ocean-800 text-slate-300 text-xs font-semibold border border-ocean-700"
            >
              Dashboard
            </Link>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {[
              { id: 'ALL', label: `All (${requests.length})` },
              { id: 'REQUESTED', label: `New (${requests.filter((r) => r.status === 'REQUESTED').length})` },
              { id: 'ACCEPTED', label: 'Accepted' },
              { id: 'COMPLETED', label: 'Completed' },
              { id: 'REJECTED', label: 'Declined' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedStatus(tab.id)}
                className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all border ${
                  selectedStatus === tab.id
                    ? 'bg-aqua-500 text-ocean-950 border-aqua-400 shadow-glow-cyan/30'
                    : 'bg-ocean-900/80 text-slate-400 border-ocean-800 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative min-w-[240px]">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search request #, fish, buyer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl glass-input text-xs"
            />
          </div>
        </div>

        {/* Requests List */}
        {filteredRequests.length > 0 ? (
          <div className="space-y-3">
            {filteredRequests.map((req) => (
              <div
                key={req.id}
                className="glass-panel p-4 sm:p-5 rounded-3xl border border-ocean-800/80 hover:border-cyanGlow/40 transition-all space-y-4 shadow-lg"
              >
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-ocean-800/60">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono font-bold text-xs text-cyanGlow bg-ocean-900 px-2.5 py-1 rounded-xl border border-ocean-700">
                      #{req.public_request_id}
                    </span>
                    <span className="text-xs text-slate-300 font-semibold">
                      Buyer: {req.buyer_name}
                    </span>
                    <span className="text-xs text-slate-500">•</span>
                    <span className="text-xs text-slate-400">
                      {req.buyer_taluk || 'Dakshina Kannada'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400">
                      {new Date(req.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    {getStatusBadge(req.status)}
                  </div>
                </div>

                {/* Content row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={req.product_image}
                      alt=""
                      className="w-16 h-16 rounded-2xl object-cover border border-ocean-700 flex-shrink-0"
                    />
                    <div className="min-w-0 space-y-1">
                      <h3 className="font-bold text-white text-sm sm:text-base truncate">
                        {req.product_title}
                      </h3>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-white">
                          Qty: {req.quantity} {UNIT_TYPE_LABELS[req.unit_type] || req.unit_type}
                        </span>
                        <span className="text-slate-500">•</span>
                        <span className="font-mono font-extrabold text-cyanGlow">
                          ₹{(Number(req.quantity || 1) * Number(req.price_at_request || 0)).toLocaleString('en-IN')}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          (@ ₹{Number(req.price_at_request || 0).toLocaleString('en-IN')}/unit)
                        </span>
                      </div>
                      {req.buyer_message && (
                        <p className="text-xs text-slate-300 line-clamp-1 italic">
                          "{req.buyer_message}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-auto flex-shrink-0 pt-2 sm:pt-0">
                    {['REQUESTED', 'SELLER_VIEWED'].includes(req.status) && (
                      <>
                        <button
                          type="button"
                          onClick={() => setActiveActionModal({ request: req, type: 'ACCEPT' })}
                          className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 shadow-md"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Accept</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveActionModal({ request: req, type: 'REJECT' })}
                          className="px-3 py-2 rounded-xl bg-ocean-900 hover:bg-red-950/60 text-slate-400 hover:text-red-300 border border-ocean-800 text-xs font-semibold"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Decline</span>
                        </button>
                      </>
                    )}

                    {req.status === 'ACCEPTED' && (
                      <a
                        href={`https://wa.me/91${req.buyer_phone || '9880000001'}?text=${encodeURIComponent(
                          `Hello ${req.buyer_name}! I have accepted your purchase request #${req.public_request_id} for "${req.product_title}" (${req.quantity} units). When would you like to arrange pickup/delivery?`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-2 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md"
                      >
                        <MessageCircle className="w-3.5 h-3.5 fill-current" />
                        <span>WhatsApp Buyer</span>
                      </a>
                    )}

                    <Link
                      to={`/seller/requests/${req.id}`}
                      className="px-3.5 py-2 rounded-xl bg-ocean-850 hover:bg-ocean-800 text-slate-200 hover:text-white border border-ocean-700 text-xs font-bold flex items-center gap-1"
                    >
                      <span>Details</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 rounded-3xl glass-panel border border-ocean-800 text-center space-y-3 py-16">
            <Inbox className="w-12 h-12 text-slate-500 mx-auto" />
            <h3 className="text-base font-bold text-white">No Purchase Requests</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {selectedStatus !== 'ALL'
                ? `No inquiries matching "${selectedStatus}".`
                : 'No purchase requests received yet. Ensure your listings have attractive photos and competitive coastal prices!'}
            </p>
          </div>
        )}

        {/* ACCEPT / DECLINE MODAL */}
        {activeActionModal && (
          <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="max-w-md w-full glass-panel-glow border-ocean-700 rounded-3xl p-6 space-y-4">
              <h3 className="text-base font-bold text-white">
                {activeActionModal.type === 'ACCEPT'
                  ? `Accept Purchase Request #${activeActionModal.request.public_request_id}`
                  : `Decline Purchase Request #${activeActionModal.request.public_request_id}`}
              </h3>

              <div className="p-3 rounded-2xl bg-ocean-900/80 border border-ocean-800 space-y-1 text-xs">
                <span className="text-white font-semibold block">{activeActionModal.request.product_title}</span>
                <span className="text-slate-400">
                  Buyer: <strong className="text-slate-200">{activeActionModal.request.buyer_name}</strong> ({activeActionModal.request.buyer_taluk || 'DK'})
                </span>
                <span className="block font-mono text-cyanGlow font-bold">
                  {activeActionModal.request.quantity} units • ₹{(activeActionModal.request.quantity * activeActionModal.request.price_at_request).toLocaleString('en-IN')}
                </span>
              </div>

              {activeActionModal.type === 'REJECT' && (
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
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Note to Buyer (Optional):
                </label>
                <textarea
                  rows={2}
                  value={actionNote}
                  onChange={(e) => setActionNote(e.target.value)}
                  placeholder={
                    activeActionModal.type === 'ACCEPT'
                      ? 'e.g. Stock ready for pickup after 4 PM at farm...'
                      : 'Additional explanation...'
                  }
                  className="w-full p-2.5 rounded-xl glass-input text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-ocean-800">
                <button
                  type="button"
                  onClick={() => setActiveActionModal(null)}
                  className="px-4 py-2 rounded-xl bg-ocean-900 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmAction}
                  className={`px-4 py-2 rounded-xl text-white text-xs font-bold shadow-md ${
                    activeActionModal.type === 'ACCEPT'
                      ? 'bg-emerald-600 hover:bg-emerald-500'
                      : 'bg-red-600 hover:bg-red-500'
                  }`}
                >
                  {activeActionModal.type === 'ACCEPT' ? 'Confirm Acceptance' : 'Confirm Decline'}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
