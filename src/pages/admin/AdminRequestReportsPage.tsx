import React, { useState } from 'react';
import { dbService } from '../../services/dbService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { RequestReport, RequestReportStatus, REQUEST_REPORT_REASON_LABELS } from '../../types/requestReport';
import {
  Search,
  X,
} from 'lucide-react';

export const AdminRequestReportsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeReport, setActiveReport] = useState<RequestReport | null>(null);
  const [adminNotes, setAdminNotes] = useState<string>('');

  const [reports, setReports] = useState<RequestReport[]>(() => dbService.getRequestReports());

  const filteredReports = reports.filter((r) => {
    if (selectedStatus !== 'ALL' && r.status !== selectedStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        r.public_request_id.toLowerCase().includes(q) ||
        r.seller_name.toLowerCase().includes(q) ||
        r.reporter_name.toLowerCase().includes(q) ||
        r.listing_title.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleResolve = (status: RequestReportStatus) => {
    if (!activeReport || !user) return;

    dbService.resolveRequestReport(activeReport.id, status, user.id, adminNotes.trim() || undefined);
    setReports(dbService.getRequestReports());
    setActiveReport(null);
    setAdminNotes('');

    showToast({
      type: 'success',
      title: 'Dispute Updated',
      message: `Report marked as ${status}.`,
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-ocean-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white font-heading">
              Purchase Request Disputes & Reports
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-500/30 text-xs font-mono font-bold">
              {reports.filter((r) => r.status === 'OPEN' || r.status === 'INVESTIGATING').length} Active
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Buyer safety and breeder dispute resolution center for coastal transactions
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search report #, seller, buyer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl glass-input text-xs"
          />
        </div>

        <div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full py-2 px-3 rounded-xl glass-input text-xs"
          >
            <option value="ALL">All Dispute Statuses</option>
            <option value="OPEN">OPEN</option>
            <option value="INVESTIGATING">INVESTIGATING</option>
            <option value="RESOLVED">RESOLVED</option>
            <option value="DISMISSED">DISMISSED</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="glass-panel rounded-3xl border border-ocean-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ocean-900/90 text-slate-400 uppercase text-[10px] tracking-wider border-b border-ocean-800">
              <tr>
                <th className="p-3.5">Request #</th>
                <th className="p-3.5">Reason</th>
                <th className="p-3.5">Reported Breeder</th>
                <th className="p-3.5">Reporter</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Logged At</th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ocean-800/60">
              {filteredReports.map((rep) => (
                <tr key={rep.id} className="hover:bg-ocean-900/40 transition-colors">
                  <td className="p-3.5 font-mono font-bold text-cyanGlow">
                    #{rep.public_request_id}
                  </td>
                  <td className="p-3.5 font-semibold text-rose-300">
                    {REQUEST_REPORT_REASON_LABELS[rep.reason] || rep.reason}
                  </td>
                  <td className="p-3.5 text-slate-200">
                    {rep.seller_name}
                  </td>
                  <td className="p-3.5 text-slate-300">
                    {rep.reporter_name}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        rep.status === 'OPEN'
                          ? 'bg-rose-950 text-rose-300 border-rose-500/40'
                          : rep.status === 'INVESTIGATING'
                          ? 'bg-amber-950 text-amber-300 border-amber-500/40'
                          : 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                      }`}
                    >
                      {rep.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-slate-400 font-mono text-[11px]">
                    {new Date(rep.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveReport(rep);
                        setAdminNotes(rep.admin_notes || '');
                      }}
                      className="px-3 py-1 rounded-lg bg-ocean-850 hover:bg-ocean-800 text-cyanGlow border border-ocean-700 text-[11px] font-semibold"
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* RESOLUTION MODAL */}
      {activeReport && (
        <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-lg w-full glass-panel-glow border-ocean-700 rounded-3xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-ocean-800">
              <h3 className="text-base font-bold text-white">
                Dispute Review: Request #{activeReport.public_request_id}
              </h3>
              <button
                type="button"
                onClick={() => setActiveReport(null)}
                className="p-1.5 rounded-lg bg-ocean-900 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-rose-950/40 border border-rose-500/40 text-xs space-y-1">
              <span className="font-bold text-rose-300">
                Reason: {REQUEST_REPORT_REASON_LABELS[activeReport.reason] || activeReport.reason}
              </span>
              <p className="text-slate-200">{activeReport.description || 'No additional note.'}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-ocean-900/80 border border-ocean-800">
                <span className="text-slate-400 block text-[10px]">Breeder:</span>
                <strong className="text-white block">{activeReport.seller_name}</strong>
              </div>
              <div className="p-3 rounded-xl bg-ocean-900/80 border border-ocean-800">
                <span className="text-slate-400 block text-[10px]">Reporter:</span>
                <strong className="text-white block">{activeReport.reporter_name}</strong>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Admin Resolution Notes:
              </label>
              <textarea
                rows={3}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Log internal investigation findings or actions taken with breeder..."
                className="w-full p-2.5 rounded-xl glass-input text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-ocean-800">
              <button
                type="button"
                onClick={() => handleResolve('DISMISSED')}
                className="px-3.5 py-2 rounded-xl bg-ocean-900 hover:bg-ocean-850 text-slate-300 text-xs font-semibold"
              >
                Dismiss Report
              </button>
              <button
                type="button"
                onClick={() => handleResolve('INVESTIGATING')}
                className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold"
              >
                Mark Investigating
              </button>
              <button
                type="button"
                onClick={() => handleResolve('RESOLVED')}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
              >
                Resolve & Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
