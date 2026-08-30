import React, { useState } from 'react';
import { dbService } from '../../services/dbService';
import { useToast } from '../../context/ToastContext';
import { DemandRequest, DemandRequestStatus, DEMAND_STATUS_LABELS } from '../../types/demand';
import { Search } from 'lucide-react';

export const AdminDemandRequestsPage: React.FC = () => {
  const { showToast } = useToast();
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedTaluk, setSelectedTaluk] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [demands, setDemands] = useState<DemandRequest[]>(() => dbService.getDemandRequests());

  const filteredDemands = demands.filter((d) => {
    if (selectedStatus !== 'ALL' && d.status !== selectedStatus) return false;
    if (selectedTaluk !== 'ALL' && d.taluk !== selectedTaluk) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        d.product_name.toLowerCase().includes(q) ||
        (d.buyer_name && d.buyer_name.toLowerCase().includes(q)) ||
        (d.species_name && d.species_name.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleUpdateStatus = (id: string, newStatus: DemandRequestStatus) => {
    const updated = dbService.updateDemandRequestStatus(id, newStatus);
    if (updated) {
      setDemands(dbService.getDemandRequests());
      showToast({
        type: 'success',
        title: 'Status Updated',
        message: `Demand request status set to ${newStatus}.`,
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
              Unmet Buyer Demand Radar
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/30 text-xs font-mono font-bold">
              {demands.length} Total Logs
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Personalized "I Want This" buyer broadcast requests across coastal Karnataka
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search requested species, buyer..."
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
            <option value="OPEN">OPEN</option>
            <option value="MATCHED">MATCHED</option>
            <option value="FULFILLED">FULFILLED</option>
            <option value="CANCELLED">CANCELLED</option>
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
                <th className="p-3.5">Requested Item</th>
                <th className="p-3.5">Taluk / Locality</th>
                <th className="p-3.5">Buyer</th>
                <th className="p-3.5">Quantity</th>
                <th className="p-3.5">Target Budget</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ocean-800/60">
              {filteredDemands.map((dem) => (
                <tr key={dem.id} className="hover:bg-ocean-900/40 transition-colors">
                  <td className="p-3.5">
                    <strong className="text-white block">{dem.product_name}</strong>
                    {dem.species_name && (
                      <span className="text-[10px] text-cyanGlow">{dem.species_name}</span>
                    )}
                  </td>
                  <td className="p-3.5 text-slate-300">
                    {dem.locality ? `${dem.locality}, ` : ''}{dem.taluk || 'Dakshina Kannada'}
                  </td>
                  <td className="p-3.5 text-slate-200">
                    {dem.buyer_name || 'Anonymous Hobbyist'}
                  </td>
                  <td className="p-3.5 font-mono font-bold text-white">
                    {dem.quantity_wanted} units
                  </td>
                  <td className="p-3.5 font-mono text-emerald-400">
                    {dem.min_budget && dem.max_budget
                      ? `₹${dem.min_budget} - ₹${dem.max_budget}`
                      : dem.max_budget
                      ? `Up to ₹${dem.max_budget}`
                      : 'Flexible'}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        dem.status === 'OPEN'
                          ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                          : dem.status === 'MATCHED'
                          ? 'bg-cyan-950 text-cyan-300 border-cyan-500/40'
                          : 'bg-ocean-900 text-slate-400 border-ocean-700'
                      }`}
                    >
                      {DEMAND_STATUS_LABELS[dem.status] || dem.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-slate-400 font-mono text-[11px]">
                    {new Date(dem.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </td>
                  <td className="p-3.5 text-right space-x-1">
                    {dem.status === 'OPEN' && (
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(dem.id, 'MATCHED')}
                        className="px-2.5 py-1 rounded-lg bg-cyan-950 hover:bg-cyan-900 text-cyanGlow border border-cyan-500/40 text-[11px] font-semibold"
                      >
                        Mark Matched
                      </button>
                    )}
                    {dem.status !== 'FULFILLED' && (
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(dem.id, 'FULFILLED')}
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
