import React, { useState, useEffect } from 'react';
import { MonetizationNav } from '../../../components/admin/monetization/MonetizationNav';
import { dbService } from '../../../services/dbService';
import { monetizationService } from '../../../services/monetizationService';
import { RevenueRecord, PromotionRecord } from '../../../types/monetization';
import {
  Coins,
  PlusCircle,
  Download,
  X,
} from 'lucide-react';

export const MonetizationRevenuePage: React.FC = () => {
  const [revenueRecords, setRevenueRecords] = useState<RevenueRecord[]>([]);
  const [promotions, setPromotions] = useState<PromotionRecord[]>([]);
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);

  // Manual payment modal state
  const [selectedPromoId, setSelectedPromoId] = useState<string>('');
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentRef, setPaymentRef] = useState<string>('');
  const [paymentNote, setPaymentNote] = useState<string>('');

  // Refund modal state
  const [refundRecord, setRefundRecord] = useState<RevenueRecord | null>(null);
  const [refundReason, setRefundReason] = useState<string>('');

  // Aggregation state
  const [breakdownType, setBreakdownType] = useState<'month' | 'type' | 'location' | 'category'>('month');

  const loadData = () => {
    setRevenueRecords(dbService.getRevenueRecords());
    setPromotions(dbService.getPromotions());
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalRevenue = revenueRecords
    .filter((r) => r.payment_status === 'PAID')
    .reduce((sum, r) => sum + r.amount_inr, 0);

  const pendingPaymentPromos = promotions.filter(
    (p) => (p.status === 'UNDER_REVIEW' || p.status === 'REQUESTED') && p.payment_status === 'PENDING'
  );

  const handleManualPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPromoId) return;

    dbService.recordManualPayment(
      selectedPromoId,
      paymentAmount,
      paymentRef.trim(),
      paymentNote.trim(),
      'Admin'
    );

    setIsManualModalOpen(false);
    setSelectedPromoId('');
    setPaymentRef('');
    setPaymentNote('');
    loadData();
  };

  const handleRefundSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundRecord || !refundRecord.promotion_id) return;

    dbService.refundPromotion(
      refundRecord.promotion_id,
      refundRecord.amount_inr,
      refundReason.trim() || 'Admin manual refund',
      'Admin'
    );

    setIsRefundModalOpen(false);
    setRefundRecord(null);
    setRefundReason('');
    loadData();
  };

  const handleExportCSV = () => {
    const csv = monetizationService.exportRevenueCSV(revenueRecords);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Aqua_Kudla_Revenue_Ledger_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const breakdownData = monetizationService.getRevenueBreakdown(breakdownType);

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 pb-16">
      <MonetizationNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-ocean-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-widest font-bold text-amber-400 bg-amber-950/80 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                Financial Ledger
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Monetization & Promotion Revenue
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Immutable ledger of all verified pilot payments, promotion fees, manual receipts, and refunds.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-ocean-850 hover:bg-ocean-800 text-slate-200 border border-ocean-700 text-xs font-semibold"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={() => setIsManualModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-ocean-950 text-xs font-bold transition-all shadow-md"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Record Offline Payment</span>
            </button>
          </div>
        </div>

        {/* Revenue Summary Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl glass-panel-glow border border-amber-500/40 bg-ocean-950 space-y-1">
            <span className="text-xs text-slate-400 font-semibold">Total Verified Revenue</span>
            <p className="text-3xl font-extrabold text-amber-400 font-mono">
              ₹{totalRevenue.toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-400">Total credited across all campaigns</p>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-ocean-800 space-y-1">
            <span className="text-xs text-slate-400 font-semibold">Pending Offline Payments</span>
            <p className="text-3xl font-extrabold text-cyanGlow font-mono">
              {pendingPaymentPromos.length}
            </p>
            <p className="text-[11px] text-slate-400">Approved campaigns awaiting payment confirmation</p>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-ocean-800 space-y-1">
            <span className="text-xs text-slate-400 font-semibold">Transactions Logged</span>
            <p className="text-3xl font-extrabold text-white font-mono">
              {revenueRecords.length}
            </p>
            <p className="text-[11px] text-slate-400">Receipts and refunds on record</p>
          </div>
        </div>

        {/* Revenue Breakdown by Category / Month / Location */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-base font-bold text-white font-heading">
              Revenue Breakdown Analysis
            </h2>
            <div className="flex items-center gap-1.5 bg-ocean-900 p-1 rounded-xl border border-ocean-800 text-xs">
              {(['month', 'type', 'location', 'category'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setBreakdownType(mode)}
                  className={`px-3 py-1 rounded-lg font-semibold uppercase text-[10px] transition-all ${
                    breakdownType === mode
                      ? 'bg-amber-500 text-ocean-950 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {breakdownData.map((item, i) => (
              <div key={i} className="p-4 rounded-xl glass-panel border border-ocean-800 space-y-1">
                <span className="text-xs text-slate-400 font-medium truncate block">{item.label}</span>
                <p className="text-lg font-bold text-amber-400 font-mono">₹{item.amount}</p>
                <span className="text-[10px] text-slate-500">{item.count} payment(s)</span>
              </div>
            ))}
          </div>
        </div>

        {/* Revenue Ledger Table */}
        <div className="space-y-4 pt-4">
          <h2 className="text-base font-bold text-white font-heading flex items-center gap-2">
            <Coins className="w-4 h-4 text-emerald-400" />
            <span>Transaction Ledger Entries</span>
          </h2>

          <div className="rounded-2xl glass-panel border border-ocean-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-ocean-900/80 text-slate-300 uppercase tracking-wider font-semibold text-[10px] border-b border-ocean-800">
                  <tr>
                    <th className="p-3.5">Tx ID / Date</th>
                    <th className="p-3.5">Source</th>
                    <th className="p-3.5">Seller / Entity</th>
                    <th className="p-3.5">Invoice #</th>
                    <th className="p-3.5">Reference & Notes</th>
                    <th className="p-3.5">Amount (INR)</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ocean-850">
                  {revenueRecords.map((r) => (
                    <tr key={r.id} className="hover:bg-ocean-900/40 transition-colors">
                      <td className="p-3.5">
                        <span className="font-mono text-slate-400 block">{r.id}</span>
                        <span className="text-[10px] text-slate-500">{r.payment_date}</span>
                      </td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded bg-ocean-900 text-[10px] text-cyanGlow font-semibold">
                          {r.revenue_source}
                        </span>
                      </td>
                      <td className="p-3.5 font-bold text-white">
                        {r.seller_name || 'Direct Platform'}
                      </td>
                      <td className="p-3.5 font-mono text-slate-300">
                        {r.invoice_number || 'N/A'}
                      </td>
                      <td className="p-3.5 text-slate-400 max-w-xs truncate">
                        {r.reference_note || '-'}
                      </td>
                      <td
                        className={`p-3.5 font-mono font-bold ${
                          r.amount_inr >= 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {r.amount_inr >= 0 ? `+₹${r.amount_inr}` : `-₹${Math.abs(r.amount_inr)}`}
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                            r.payment_status === 'PAID'
                              ? 'bg-emerald-950 text-emerald-400'
                              : 'bg-rose-950 text-rose-300'
                          }`}
                        >
                          {r.payment_status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        {r.payment_status === 'PAID' && r.promotion_id && (
                          <button
                            onClick={() => {
                              setRefundRecord(r);
                              setRefundReason('');
                              setIsRefundModalOpen(true);
                            }}
                            className="text-xs text-rose-400 hover:underline"
                          >
                            Refund
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Record Manual Payment Modal */}
      {isManualModalOpen && (
        <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl glass-panel-glow border border-ocean-700 bg-ocean-900 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-ocean-800 pb-2">
              <h3 className="text-base font-bold text-white font-heading">
                Record Offline Manual Payment
              </h3>
              <button
                onClick={() => setIsManualModalOpen(false)}
                className="p-1 rounded-lg hover:bg-ocean-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleManualPaymentSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Select Campaign *</label>
                <select
                  value={selectedPromoId}
                  onChange={(e) => {
                    setSelectedPromoId(e.target.value);
                    const found = promotions.find((p) => p.id === e.target.value);
                    if (found) setPaymentAmount(found.approved_amount_inr || found.requested_amount_inr);
                  }}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white"
                >
                  <option value="">-- Choose campaign --</option>
                  {promotions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.seller_business_name || p.seller_name} — {p.listing_title || p.promotion_type} (₹{p.approved_amount_inr}) [{p.status}]
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Payment Amount (INR) *</label>
                <input
                  type="number"
                  min={0}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(Number(e.target.value))}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Payment Reference (UPI / UTR / Cash)</label>
                <input
                  type="text"
                  placeholder="e.g. UPI_REC_98451122_03 or Cash Received"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Admin Notes</label>
                <textarea
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  rows={2}
                  placeholder="e.g. Verified on GPay from Rajesh Kumar."
                  className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-ocean-800">
                <button
                  type="button"
                  onClick={() => setIsManualModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-ocean-800 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-ocean-950 font-bold"
                >
                  Confirm & Activate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Refund Modal */}
      {isRefundModalOpen && refundRecord && (
        <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl glass-panel border border-rose-500/40 bg-ocean-900 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-ocean-800 pb-2">
              <h3 className="text-base font-bold text-white font-heading">
                Issue Promotion Refund
              </h3>
              <button
                onClick={() => setIsRefundModalOpen(false)}
                className="p-1 rounded-lg hover:bg-ocean-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRefundSubmit} className="space-y-4 text-xs">
              <p className="text-slate-300">
                Refund amount of <strong>₹{refundRecord.amount_inr}</strong> for transaction <code>{refundRecord.id}</code> to <strong>{refundRecord.seller_name}</strong>?
              </p>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Reason for Refund *</label>
                <textarea
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  required
                  rows={3}
                  placeholder="e.g. Campaign cancelled early due to fish batch unavailability."
                  className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-ocean-800">
                <button
                  type="button"
                  onClick={() => setIsRefundModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-ocean-800 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold"
                >
                  Confirm Refund
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
