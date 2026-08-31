import React, { useState, useEffect } from 'react';
import { MonetizationNav } from '../../../components/admin/monetization/MonetizationNav';
import { dbService } from '../../../services/dbService';
import { PromotionRecord } from '../../../types/monetization';
import {
  Inbox,
  CheckCircle2,
  XCircle,
  Gift,
  X,
} from 'lucide-react';

export const MonetizationRequestsPage: React.FC = () => {
  const [promotions, setPromotions] = useState<PromotionRecord[]>([]);
  const [selectedPromo, setSelectedPromo] = useState<PromotionRecord | null>(null);
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);

  // Approve form state
  const [customAmount, setCustomAmount] = useState<number>(0);
  const [isFreeGrant, setIsFreeGrant] = useState<boolean>(false);
  const [adminNote, setAdminNote] = useState<string>('');

  // Reject form state
  const [rejectReason, setRejectReason] = useState<string>('');

  const loadData = () => {
    const all = dbService.getPromotions();
    setPromotions(all.filter((p) => p.status === 'REQUESTED' || p.status === 'UNDER_REVIEW'));
  };

  useEffect(() => {
    loadData();
  }, []);

  const openApproveModal = (p: PromotionRecord) => {
    setSelectedPromo(p);
    setCustomAmount(p.requested_amount_inr);
    setIsFreeGrant(p.is_free_grant || p.requested_amount_inr === 0);
    setAdminNote('');
    setIsApproveModalOpen(true);
  };

  const openRejectModal = (p: PromotionRecord) => {
    setSelectedPromo(p);
    setRejectReason('');
    setIsRejectModalOpen(true);
  };

  const handleApproveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPromo) return;

    dbService.approvePromotion(
      selectedPromo.id,
      isFreeGrant ? 0 : customAmount,
      isFreeGrant,
      adminNote.trim(),
      'Admin'
    );

    setIsApproveModalOpen(false);
    setSelectedPromo(null);
    loadData();
  };

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPromo) return;

    dbService.updatePromotion(
      selectedPromo.id,
      {
        status: 'REJECTED',
        rejection_reason: rejectReason.trim() || 'Declined by platform moderation.',
      },
      'Admin',
      `Rejected: ${rejectReason}`
    );

    setIsRejectModalOpen(false);
    setSelectedPromo(null);
    loadData();
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 pb-16">
      <MonetizationNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-ocean-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-widest font-bold text-amber-400 bg-amber-950/80 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                Review Queue
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Seller Promotion Requests ({promotions.length})
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Review seller applications for boosted search slots, category features, and homepage showcases.
            </p>
          </div>
        </div>

        {promotions.length === 0 ? (
          <div className="p-12 rounded-3xl glass-panel border border-ocean-800 text-center space-y-3">
            <Inbox className="w-10 h-10 text-slate-600 mx-auto" />
            <h3 className="text-base font-bold text-slate-300">All caught up!</h3>
            <p className="text-xs text-slate-500">There are no pending seller promotion requests in the queue.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {promotions.map((p) => (
              <div
                key={p.id}
                className="p-5 rounded-2xl glass-panel-glow border border-ocean-750 bg-ocean-900/40 space-y-4 shadow-xl"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500 text-ocean-950">
                        {p.promotion_type}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {p.id}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white mt-1.5">
                      {p.listing_title || 'Breeder Profile Showcase'}
                    </h3>
                    <p className="text-xs text-slate-300">
                      Seller: <strong>{p.seller_business_name || p.seller_name}</strong> • {p.taluk} ({p.district})
                    </p>
                  </div>

                  <span className="text-xs font-bold text-amber-400 bg-amber-950/80 px-2.5 py-1 rounded-xl border border-amber-500/30">
                    {p.status}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-ocean-950/80 border border-ocean-800 text-xs space-y-1.5">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Requested Duration:</span>
                    <strong className="text-slate-200">{p.duration_days} Days</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Target Placement:</span>
                    <strong className="text-cyanGlow">{p.placement}</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Requested Fee:</span>
                    <strong className="text-amber-400 font-mono font-bold">₹{p.requested_amount_inr}</strong>
                  </div>
                  {p.seller_note && (
                    <div className="pt-1 text-[11px] text-slate-300 italic border-t border-ocean-850">
                      "{p.seller_note}"
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-ocean-800">
                  <button
                    onClick={() => openRejectModal(p)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 text-rose-300 text-xs font-semibold border border-rose-500/30 transition-colors"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>

                  <button
                    onClick={() => openApproveModal(p)}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-ocean-950 text-xs font-bold transition-all shadow-md"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Review & Approve</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Approval Modal */}
      {isApproveModalOpen && selectedPromo && (
        <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl glass-panel-glow border border-ocean-750 bg-ocean-900 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-ocean-800 pb-3">
              <h3 className="text-base font-bold text-white font-heading">
                Approve Promotion Campaign
              </h3>
              <button
                onClick={() => setIsApproveModalOpen(false)}
                className="p-1 rounded-lg hover:bg-ocean-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleApproveSubmit} className="space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-ocean-950 border border-ocean-800 text-slate-300 space-y-1">
                <p>
                  <strong>Target:</strong> {selectedPromo.listing_title || 'Seller Profile'}
                </p>
                <p>
                  <strong>Seller:</strong> {selectedPromo.seller_business_name || selectedPromo.seller_name}
                </p>
                <p>
                  <strong>Placement:</strong> {selectedPromo.placement} ({selectedPromo.duration_days} Days)
                </p>
              </div>

              {/* Free Grant Toggle */}
              <div className="p-3 rounded-xl bg-ocean-950 border border-ocean-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Gift className="w-4 h-4 text-amber-400" />
                  <span className="font-semibold text-slate-200">Grant as Free Promotion (₹0)</span>
                </div>
                <input
                  type="checkbox"
                  checked={isFreeGrant}
                  onChange={(e) => {
                    setIsFreeGrant(e.target.checked);
                    if (e.target.checked) setCustomAmount(0);
                    else setCustomAmount(selectedPromo.requested_amount_inr);
                  }}
                  className="w-4 h-4 accent-amber-500 cursor-pointer"
                />
              </div>

              {!isFreeGrant && (
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Approved Campaign Fee (INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={customAmount}
                    onChange={(e) => setCustomAmount(Number(e.target.value))}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white font-mono"
                  />
                </div>
              )}

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Admin Approval Notes / Instructions for Seller
                </label>
                <textarea
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  rows={3}
                  placeholder="e.g. Approved. Please UPI ₹499 to 9845112233."
                  className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-ocean-800">
                <button
                  type="button"
                  onClick={() => setIsApproveModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-ocean-800 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-ocean-950 font-bold transition-all"
                >
                  Confirm Approval
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {isRejectModalOpen && selectedPromo && (
        <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl glass-panel border border-rose-500/40 bg-ocean-900 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-ocean-800 pb-2">
              <h3 className="text-base font-bold text-white font-heading">
                Reject Promotion Request
              </h3>
              <button
                onClick={() => setIsRejectModalOpen(false)}
                className="p-1 rounded-lg hover:bg-ocean-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRejectSubmit} className="space-y-4 text-xs">
              <p className="text-slate-300">
                Are you sure you want to reject the promotion request for <strong>{selectedPromo.listing_title || selectedPromo.promotion_type}</strong>?
              </p>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Reason for Rejection *</label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  required
                  rows={3}
                  placeholder="e.g. Listing stock is currently 0 or photos need updating."
                  className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-ocean-800">
                <button
                  type="button"
                  onClick={() => setIsRejectModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-ocean-800 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
