import React, { useState, useEffect } from 'react';
import { dbService } from '../../services/dbService';
import { PurchaseRequest, PurchaseRequestStatus } from '../../types/purchaseRequest';
import { UNIT_TYPE_LABELS } from '../../types/listing';
import {
  Search,
  X,
} from 'lucide-react';

export const AdminPurchaseRequestsPage: React.FC = () => {
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedTaluk, setSelectedTaluk] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [inspectedRequest, setInspectedRequest] = useState<PurchaseRequest | null>(null);

  const [allRequests, setAllRequests] = useState(() => dbService.getPurchaseRequests());

  useEffect(() => {
    const refresh = () => setAllRequests(dbService.getPurchaseRequests());
    const unsub = dbService.subscribe(refresh);
    dbService.syncWithSupabase().then(refresh).catch(() => {});
    return unsub;
  }, []);

  const filteredRequests = allRequests.filter((req) => {
    if (selectedStatus !== 'ALL' && req.status !== selectedStatus) return false;
    if (selectedTaluk !== 'ALL' && req.buyer_taluk !== selectedTaluk) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        req.public_request_id.toLowerCase().includes(q) ||
        req.product_title.toLowerCase().includes(q) ||
        req.seller_name.toLowerCase().includes(q) ||
        req.buyer_name.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getStatusBadge = (status: PurchaseRequestStatus) => {
    switch (status) {
      case 'REQUESTED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-500/40">
            REQUESTED
          </span>
        );
      case 'SELLER_VIEWED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-950 text-cyan-300 border border-cyan-500/40">
            VIEWED
          </span>
        );
      case 'ACCEPTED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40">
            ACCEPTED
          </span>
        );
      case 'REJECTED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-950 text-red-300 border border-red-500/40">
            DECLINED
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-950 text-blue-300 border border-blue-500/40">
            COMPLETED
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-ocean-900 text-slate-400 border border-ocean-700">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-ocean-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white font-heading">
              Purchase Requests Monitor
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-aqua-950 text-cyanGlow border border-aqua-500/30 text-xs font-mono font-bold">
              {allRequests.length} Total
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Audit trail of direct buyer purchase inquiries and breeder transactions across Kudla
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl glass-panel border border-ocean-800 space-y-1">
          <span className="text-[11px] text-slate-400 font-semibold">Total Submitted</span>
          <div className="text-xl font-bold font-mono text-white">{allRequests.length}</div>
        </div>
        <div className="p-3.5 rounded-2xl glass-panel border border-amber-500/30 space-y-1">
          <span className="text-[11px] text-amber-300 font-semibold">Active Inquiries</span>
          <div className="text-xl font-bold font-mono text-amber-400">
            {allRequests.filter((r) => r.status === 'REQUESTED' || r.status === 'SELLER_VIEWED').length}
          </div>
        </div>
        <div className="p-3.5 rounded-2xl glass-panel border border-emerald-500/30 space-y-1">
          <span className="text-[11px] text-emerald-300 font-semibold">Accepted Connections</span>
          <div className="text-xl font-bold font-mono text-emerald-400">
            {allRequests.filter((r) => r.status === 'ACCEPTED').length}
          </div>
        </div>
        <div className="p-3.5 rounded-2xl glass-panel border border-blue-500/30 space-y-1">
          <span className="text-[11px] text-blue-300 font-semibold">Reported Completed</span>
          <div className="text-xl font-bold font-mono text-blue-400">
            {allRequests.filter((r) => r.status === 'COMPLETED').length}
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search request #, fish, seller, buyer..."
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
            <option value="ALL">All Statuses</option>
            <option value="REQUESTED">REQUESTED</option>
            <option value="SELLER_VIEWED">SELLER_VIEWED</option>
            <option value="ACCEPTED">ACCEPTED</option>
            <option value="REJECTED">REJECTED</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="CANCELLED_BY_BUYER">CANCELLED_BY_BUYER</option>
          </select>
        </div>

        <div>
          <select
            value={selectedTaluk}
            onChange={(e) => setSelectedTaluk(e.target.value)}
            className="w-full py-2 px-3 rounded-xl glass-input text-xs"
          >
            <option value="ALL">All Taluks</option>
            <option value="Mangalore">Mangalore</option>
            <option value="Udupi">Udupi</option>
            <option value="Puttur">Puttur</option>
            <option value="Bantwal">Bantwal</option>
            <option value="Kundapura">Kundapura</option>
            <option value="Karkala">Karkala</option>
            <option value="Belthangady">Belthangady</option>
            <option value="Sullia">Sullia</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="glass-panel rounded-3xl border border-ocean-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ocean-900/90 text-slate-400 uppercase text-[10px] tracking-wider border-b border-ocean-800">
              <tr>
                <th className="p-3.5">Request ID</th>
                <th className="p-3.5">Item & Qty</th>
                <th className="p-3.5">Breeder</th>
                <th className="p-3.5">Buyer</th>
                <th className="p-3.5">Location</th>
                <th className="p-3.5">Snapshot Total</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5 text-right">Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ocean-800/60">
              {filteredRequests.map((req) => (
                <tr key={req.id} className="hover:bg-ocean-900/40 transition-colors">
                  <td className="p-3.5 font-mono font-bold text-cyanGlow">
                    #{req.public_request_id}
                  </td>
                  <td className="p-3.5">
                    <span className="font-semibold text-white block max-w-[180px] truncate">
                      {req.product_title}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {req.quantity} {UNIT_TYPE_LABELS[req.unit_type] || req.unit_type}
                    </span>
                  </td>
                  <td className="p-3.5 text-slate-200 font-medium">
                    {req.seller_name}
                  </td>
                  <td className="p-3.5 text-slate-200">
                    {req.buyer_name}
                  </td>
                  <td className="p-3.5 text-slate-300">
                    {req.buyer_taluk || 'DK'}
                  </td>
                  <td className="p-3.5 font-mono font-extrabold text-cyanGlow">
                    ₹{(req.quantity * req.price_at_request).toLocaleString('en-IN')}
                  </td>
                  <td className="p-3.5">
                    {getStatusBadge(req.status)}
                  </td>
                  <td className="p-3.5 text-slate-400 font-mono text-[11px]">
                    {new Date(req.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setInspectedRequest(req)}
                      className="px-2.5 py-1 rounded-lg bg-ocean-850 hover:bg-ocean-800 text-cyanGlow border border-ocean-700 text-[11px] font-semibold"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* INSPECTION MODAL */}
      {inspectedRequest && (
        <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-xl w-full glass-panel-glow border-ocean-700 rounded-3xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-ocean-800">
              <div>
                <h3 className="text-base font-bold text-white">
                  Audit: Request #{inspectedRequest.public_request_id}
                </h3>
                <span className="text-xs text-slate-400 font-mono">
                  Internal ID: {inspectedRequest.id}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setInspectedRequest(null)}
                className="p-1.5 rounded-lg bg-ocean-900 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-ocean-900/80 border border-ocean-800 space-y-1">
                <span className="text-slate-400 block text-[10px]">Breeder:</span>
                <strong className="text-white block">{inspectedRequest.seller_name}</strong>
                <span className="text-slate-400 font-mono text-[11px]">ID: {inspectedRequest.seller_id}</span>
              </div>

              <div className="p-3 rounded-xl bg-ocean-900/80 border border-ocean-800 space-y-1">
                <span className="text-slate-400 block text-[10px]">Buyer (Coarse Protected):</span>
                <strong className="text-white block">{inspectedRequest.buyer_name}</strong>
                <span className="text-slate-400 text-[11px]">{inspectedRequest.buyer_locality || ''} ({inspectedRequest.buyer_taluk || 'DK'})</span>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-ocean-800">
              <h4 className="text-xs font-bold text-cyanGlow uppercase tracking-wider">Audit Timeline Log</h4>
              <div className="space-y-2 text-xs bg-ocean-900/60 p-3 rounded-2xl border border-ocean-800">
                {inspectedRequest.timeline.map((ev, i) => (
                  <div key={i} className="flex items-start justify-between border-b border-ocean-800/40 pb-1.5 last:border-0 last:pb-0">
                    <div>
                      <strong className="text-white font-medium">{ev.status}</strong>
                      {ev.note && <p className="text-slate-400 text-[11px]">{ev.note}</p>}
                      <span className="text-[10px] text-slate-500">Actor: {ev.actor}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(ev.date).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setInspectedRequest(null)}
                className="px-4 py-2 rounded-xl bg-ocean-850 text-slate-200 text-xs font-semibold"
              >
                Close Audit
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
