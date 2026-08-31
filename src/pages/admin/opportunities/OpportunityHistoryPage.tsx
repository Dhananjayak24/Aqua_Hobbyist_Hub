import React, { useState, useMemo } from 'react';
import { dbService } from '../../../services/dbService';
import { OpportunityNav } from '../../../components/admin/opportunities/OpportunityNav';
import { History, ShieldCheck, Search, Calendar } from 'lucide-react';

export const OpportunityHistoryPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const snapshots = useMemo(() => dbService.getOpportunitySnapshots(), []);
  const validationRecords = useMemo(
    () => dbService.getOpportunityRecords().filter((r) => r.validation_record),
    []
  );

  const filteredSnapshots = useMemo(() => {
    return snapshots
      .filter((s) => {
        if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
        if (searchTerm.trim()) {
          const q = searchTerm.toLowerCase();
          return s.opportunity_id.toLowerCase().includes(q) || s.algorithm_version.toLowerCase().includes(q);
        }
        return true;
      })
      .reverse();
  }, [snapshots, statusFilter, searchTerm]);

  return (
    <div className="space-y-6 pb-16">
      {/* Title */}
      <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 shadow-xl space-y-1">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-amber-400" />
          <h1 className="text-xl font-bold text-white font-heading">
            Opportunity Snapshot History & Validation Logs
          </h1>
        </div>
        <p className="text-xs text-slate-400">
          Point-in-time immutable records preserved across algorithm version recalculations and admin validation audits.
        </p>
      </div>

      <OpportunityNav />

      {/* Admin Manual Validation Log Card */}
      <div className="glass-panel p-5 rounded-3xl border border-emerald-900/50 space-y-4 shadow-xl">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            Admin Verified Market Opportunities ({validationRecords.length})
          </h2>
        </div>

        {validationRecords.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            No opportunities have been manually validated by an admin yet.
          </p>
        ) : (
          <div className="space-y-3">
            {validationRecords.map((vr) => (
              <div
                key={vr.id}
                className="p-4 rounded-2xl bg-ocean-950 border border-emerald-900/60 space-y-2 text-xs"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-emerald-300 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                      Validated by {vr.validation_record?.validated_by || 'Admin'}
                    </span>
                    <h3 className="text-sm font-bold text-white mt-1 font-heading">{vr.entity_name}</h3>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {new Date(vr.validation_record?.validated_at || vr.updated_at).toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="text-slate-300 bg-ocean-900/60 p-2.5 rounded-xl border border-ocean-800">
                  <strong className="text-slate-200">Admin Investigation Note:</strong>{' '}
                  {vr.validation_record?.validation_note || vr.admin_notes || 'Confirmed local demand and breeder interest.'}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Snapshots Table */}
      <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-cyanGlow" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Immutable Snapshot Log ({filteredSnapshots.length})
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search snapshot ID..."
                className="bg-ocean-950 border border-ocean-700 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-ocean-950 border border-ocean-700 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="NEW">New</option>
              <option value="WATCHING">Watching</option>
              <option value="INVESTIGATING">Investigating</option>
              <option value="VALIDATED">Validated</option>
              <option value="DISMISSED">Dismissed</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-ocean-900/90 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-ocean-800">
              <tr>
                <th className="py-3 px-4">Calculated At</th>
                <th className="py-3 px-4">Opportunity ID</th>
                <th className="py-3 px-4 text-center">Version</th>
                <th className="py-3 px-4 text-center">Score</th>
                <th className="py-3 px-4 text-center">Confidence</th>
                <th className="py-3 px-4 text-center">Demand Vol</th>
                <th className="py-3 px-4 text-center">Sellers</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ocean-800/60 font-mono">
              {filteredSnapshots.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-xs text-slate-500 font-sans">
                    No snapshots recorded matching query.
                  </td>
                </tr>
              ) : (
                filteredSnapshots.slice(0, 50).map((s) => (
                  <tr key={s.id} className="hover:bg-ocean-900/40 transition-colors">
                    <td className="py-2.5 px-4 text-slate-400">{new Date(s.calculated_at).toLocaleTimeString('en-IN')}</td>
                    <td className="py-2.5 px-4 font-bold text-white">{s.opportunity_id}</td>
                    <td className="py-2.5 px-4 text-center text-cyanGlow">{s.algorithm_version}</td>
                    <td className="py-2.5 px-4 text-center font-bold text-amber-300">{s.score}/100</td>
                    <td className="py-2.5 px-4 text-center font-sans">
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-bold bg-ocean-900 border border-ocean-700">
                        {s.confidence}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-center text-slate-300">{s.demand_volume}</td>
                    <td className="py-2.5 px-4 text-center text-slate-300">{s.supply_sellers}</td>
                    <td className="py-2.5 px-4 text-center font-sans">
                      <span className="text-[10px] font-bold text-slate-400">{s.status}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
