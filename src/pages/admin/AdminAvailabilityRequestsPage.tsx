import React, { useState } from 'react';
import { dbService } from '../../services/dbService';
import { useToast } from '../../context/ToastContext';
import { AvailabilityRequest, AvailabilityRequestStatus, AVAILABILITY_STATUS_LABELS } from '../../types/availability';
import { Search } from 'lucide-react';

export const AdminAvailabilityRequestsPage: React.FC = () => {
  const { showToast } = useToast();
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [alerts, setAlerts] = useState<AvailabilityRequest[]>(() => dbService.getAvailabilityRequests());

  const filteredAlerts = alerts.filter((a) => {
    if (selectedStatus !== 'ALL' && a.status !== selectedStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        (a.product_title && a.product_title.toLowerCase().includes(q)) ||
        (a.buyer_name && a.buyer_name.toLowerCase().includes(q)) ||
        (a.taluk && a.taluk.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleUpdateStatus = (id: string, newStatus: AvailabilityRequestStatus) => {
    const updated = dbService.updateAvailabilityRequestStatus(id, newStatus);
    if (updated) {
      setAlerts(dbService.getAvailabilityRequests());
      showToast({
        type: 'success',
        title: 'Status Updated',
        message: `Restock alert status set to ${newStatus}.`,
      });
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-ocean-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white font-heading">
              Restock & Availability Alert Subscriptions
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-500/30 text-xs font-mono font-bold">
              {alerts.length} Total Subscriptions
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Buyer subscriptions to out-of-stock items across local breeders
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search subscribed item, buyer, taluk..."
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
            <option value="ACTIVE">ACTIVE</option>
            <option value="NOTIFIED">NOTIFIED</option>
            <option value="FULFILLED">FULFILLED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="glass-panel rounded-3xl border border-ocean-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ocean-900/90 text-slate-400 uppercase text-[10px] tracking-wider border-b border-ocean-800">
              <tr>
                <th className="p-3.5">Subscribed Specimen</th>
                <th className="p-3.5">Buyer</th>
                <th className="p-3.5">Taluk</th>
                <th className="p-3.5">Qty Wanted</th>
                <th className="p-3.5">Max Budget</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Subscribed Date</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ocean-800/60">
              {filteredAlerts.map((a) => (
                <tr key={a.id} className="hover:bg-ocean-900/40 transition-colors">
                  <td className="p-3.5">
                    <strong className="text-white block">{a.product_title}</strong>
                    <span className="text-[10px] text-slate-400 font-mono">ID: {a.listing_id}</span>
                  </td>
                  <td className="p-3.5 text-slate-200">
                    {a.buyer_name || 'Hobbyist'}
                  </td>
                  <td className="p-3.5 text-slate-300">
                    {a.taluk || 'DK'}
                  </td>
                  <td className="p-3.5 font-mono font-bold text-white">
                    {a.quantity_wanted} units
                  </td>
                  <td className="p-3.5 font-mono text-emerald-400">
                    {a.max_budget ? `₹${a.max_budget}` : 'Any'}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        a.status === 'ACTIVE'
                          ? 'bg-amber-950 text-amber-300 border-amber-500/40'
                          : a.status === 'NOTIFIED'
                          ? 'bg-cyan-950 text-cyan-300 border-cyan-500/40'
                          : 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                      }`}
                    >
                      {AVAILABILITY_STATUS_LABELS[a.status] || a.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-slate-400 font-mono text-[11px]">
                    {new Date(a.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </td>
                  <td className="p-3.5 text-right space-x-1">
                    {a.status === 'ACTIVE' && (
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(a.id, 'NOTIFIED')}
                        className="px-2.5 py-1 rounded-lg bg-cyan-950 hover:bg-cyan-900 text-cyanGlow border border-cyan-500/40 text-[11px] font-semibold"
                      >
                        Notify
                      </button>
                    )}
                    {a.status !== 'FULFILLED' && (
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(a.id, 'FULFILLED')}
                        className="px-2.5 py-1 rounded-lg bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/40 text-[11px] font-semibold"
                      >
                        Fulfill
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
  );
};
