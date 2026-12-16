import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { AdminNav } from '../../components/admin/AdminNav';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Report, REPORT_REASON_LABELS } from '../../types/report';
import {
  AlertTriangle,
  Search,
  CheckCircle,
  Eye,
  Clock,
  ExternalLink,
  Shield,
} from 'lucide-react';

export const AdminReportsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const highlightedId = searchParams.get('id');

  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [resolveAction, setResolveAction] = useState<string>('');
  const [internalNotes, setInternalNotes] = useState<string>('');
  const [sellerMessage, setSellerMessage] = useState<string>('');

  const [reports, setReports] = useState(() => dbService.getReports());

  useEffect(() => {
    const refresh = () => setReports(dbService.getReports());
    const unsub = dbService.subscribe(refresh);
    dbService.syncWithSupabase().then(refresh).catch(() => {});
    return unsub;
  }, []);

  const filteredReports = reports.filter((r) => {
    const matchStatus = filterStatus === 'ALL' || r.status === filterStatus;
    const matchQuery =
      !searchQuery ||
      r.target_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.reason.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.seller_name && r.seller_name.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchStatus && matchQuery;
  });

  const handleOpenResolve = (report: Report) => {
    setSelectedReport(report);
    setResolveAction('');
    setInternalNotes(report.admin_internal_notes || '');
    setSellerMessage('');
  };

  const handleConfirmResolve = () => {
    if (!selectedReport || !user || !resolveAction.trim()) {
      showToast({
        type: 'error',
        title: 'Action Taken Required',
        message: 'Please describe the action taken to resolve this report.',
      });
      return;
    }

    dbService.resolveReport(
      selectedReport.id,
      user.id,
      user.name,
      resolveAction.trim(),
      internalNotes.trim() || undefined,
      sellerMessage.trim() || undefined
    );

    showToast({
      type: 'success',
      title: 'Report Resolved',
      message: `Report for "${selectedReport.target_name}" has been marked resolved.`,
    });

    setSelectedReport(null);
  };

  const handleDismissReport = (report: Report) => {
    if (!user) return;
    dbService.dismissReport(report.id, user.id, user.name, 'Dismissed as invalid or duplicate.');
    showToast({
      type: 'info',
      title: 'Report Dismissed',
      message: 'The report was closed without action.',
    });
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 flex flex-col lg:flex-row">
      <AdminNav />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-ocean-800">
          <div>
            <span className="text-[11px] uppercase tracking-widest font-bold text-amber-400 bg-amber-950/80 px-2.5 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1.5 w-fit">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Trust & Safety</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Buyer Reports & Flagged Content
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Investigate buyer feedback, stock inaccuracies, and potential prohibited species
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Total Reports:</span>
            <span className="text-xs font-mono font-bold bg-ocean-900 text-cyanGlow px-3 py-1 rounded-xl border border-ocean-700">
              {reports.length}
            </span>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 bg-ocean-900/80 p-1 rounded-2xl border border-ocean-800">
            {['ALL', 'OPEN', 'INVESTIGATING', 'RESOLVED', 'DISMISSED'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  filterStatus === status
                    ? 'bg-amber-500 text-ocean-950 font-bold shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search product, seller, reason..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl glass-input placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Reports Table / List */}
        <div className="space-y-4">
          {filteredReports.length > 0 ? (
            filteredReports.map((r) => {
              const isTargeted = highlightedId === r.id;
              return (
                <div
                  key={r.id}
                  className={`p-5 rounded-3xl glass-panel border transition-all space-y-4 ${
                    isTargeted
                      ? 'border-amber-400 bg-amber-950/20 shadow-glow-amber'
                      : r.status === 'OPEN'
                      ? 'border-amber-500/40 hover:border-amber-400'
                      : 'border-ocean-800'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-500/40">
                          {REPORT_REASON_LABELS[r.reason] || r.reason}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            r.priority === 'CRITICAL' || r.priority === 'HIGH'
                              ? 'bg-rose-950 text-rose-300 border border-rose-500/40'
                              : 'bg-ocean-900 text-slate-400 border border-ocean-700'
                          }`}
                        >
                          Priority: {r.priority}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            r.status === 'OPEN'
                              ? 'bg-red-950 text-red-300 border border-red-500/40'
                              : r.status === 'RESOLVED'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                              : 'bg-ocean-900 text-slate-400 border border-ocean-700'
                          }`}
                        >
                          {r.status}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-white mt-1">{r.target_name}</h3>
                      <p className="text-xs text-slate-400">
                        Target Type: <strong className="text-slate-300">{r.target_type}</strong> • Seller:{' '}
                        <strong className="text-slate-300">{r.seller_name || 'N/A'}</strong>
                      </p>
                    </div>

                    <div className="text-right text-[11px] text-slate-400 font-mono flex sm:flex-col items-center sm:items-end justify-between gap-1">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(r.created_at).toLocaleDateString('en-IN')}
                      </span>
                      <span>Reporter: {r.reporter_name || 'Hobbyist Buyer'}</span>
                    </div>
                  </div>

                  {/* Description Box */}
                  <div className="p-3.5 rounded-2xl bg-ocean-900/70 border border-ocean-800 text-xs text-slate-200 leading-relaxed">
                    <span className="text-slate-400 block mb-1 font-semibold">Buyer's Stated Issue:</span>
                    "{r.description || 'No detailed explanation provided.'}"
                  </div>

                  {/* Resolution Notes if Resolved */}
                  {r.status === 'RESOLVED' && (
                    <div className="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 text-xs space-y-1">
                      <span className="font-bold text-emerald-300 flex items-center gap-1.5">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Action Taken by Admin:</span>
                      </span>
                      <p className="text-slate-200">{r.action_taken}</p>
                      {r.admin_internal_notes && (
                        <p className="text-[11px] text-slate-400 pt-1">
                          Internal Note: {r.admin_internal_notes}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-ocean-800/80">
                    <div className="flex items-center gap-3 text-xs">
                      {r.target_type === 'LISTING' && (
                        <Link
                          to={`/admin/listings/review/${r.target_id}`}
                          className="text-cyanGlow hover:text-white font-bold inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Review Listing</span>
                        </Link>
                      )}
                      {r.seller_id && (
                        <Link
                          to={`/admin/sellers/${r.seller_id}`}
                          className="text-slate-300 hover:text-cyanGlow font-semibold inline-flex items-center gap-1"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Inspect Seller Profile</span>
                        </Link>
                      )}
                    </div>

                    {r.status !== 'RESOLVED' && r.status !== 'DISMISSED' && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDismissReport(r)}
                          className="px-3 py-1.5 rounded-xl bg-ocean-900 hover:bg-ocean-800 text-slate-400 hover:text-slate-200 text-xs font-semibold border border-ocean-700"
                        >
                          Dismiss
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenResolve(r)}
                          className="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-ocean-950 text-xs font-bold shadow-sm"
                        >
                          Take Action & Resolve
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-12 glass-panel rounded-3xl text-center space-y-3 border border-ocean-800">
              <Shield className="w-10 h-10 text-emerald-400 mx-auto" />
              <h3 className="text-base font-bold text-white">No Reports in this Category</h3>
              <p className="text-xs text-slate-400">
                All buyer feedback and report inquiries have been triaged.
              </p>
            </div>
          )}
        </div>

      </main>

      {/* Resolve Report Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-lg w-full glass-panel-glow border-emerald-500/50 p-6 rounded-3xl space-y-4 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-400" />
              <span>Resolve Report: {selectedReport.target_name}</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-300">
                  Action Taken (Recorded in audit trail):
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Verified seller updated stock count to 0 and re-uploaded authentic farm photo."
                  value={resolveAction}
                  onChange={(e) => setResolveAction(e.target.value)}
                  className="w-full p-2.5 rounded-xl glass-input text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-300">
                  Internal Admin Notes (Private):
                </label>
                <input
                  type="text"
                  placeholder="e.g. Spoke to farm manager; issue cleared."
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  className="w-full p-2 rounded-xl glass-input text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-300">
                  Notice to Seller (Optional notification):
                </label>
                <input
                  type="text"
                  placeholder="e.g. Please ensure stock quantities remain accurate."
                  value={sellerMessage}
                  onChange={(e) => setSellerMessage(e.target.value)}
                  className="w-full p-2 rounded-xl glass-input text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-ocean-800">
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="px-4 py-2 rounded-xl bg-ocean-900 text-slate-300 text-xs font-semibold hover:bg-ocean-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmResolve}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-ocean-950 text-xs font-bold shadow-glow-emerald"
              >
                Confirm Resolution
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
