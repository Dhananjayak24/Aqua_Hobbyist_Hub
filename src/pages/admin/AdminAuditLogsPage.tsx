import React, { useState, useEffect } from 'react';
import { dbService } from '../../services/dbService';
import { AdminNav } from '../../components/admin/AdminNav';
import { AuditLog } from '../../types/audit';
import { Search } from 'lucide-react';

export const AdminAuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    const refresh = () => setLogs(dbService.getAuditLogs());
    refresh();
    const unsub = dbService.subscribe(refresh);
    dbService.syncWithSupabase().then(refresh).catch(() => {});
    return unsub;
  }, []);

  const filteredLogs = logs.filter((log) => {
    return (
      !searchQuery ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.target_name && log.target_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.reason && log.reason.toLowerCase().includes(searchQuery.toLowerCase())) ||
      log.admin_name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-ocean-950 text-slate-100">
      <AdminNav />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-ocean-800/80">
          <div>
            <span className="text-[11px] uppercase tracking-widest font-bold text-cyanGlow bg-aqua-950/80 px-2.5 py-0.5 rounded-full border border-aqua-500/30">
              Accountability & Security
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Admin Action Audit Trail ({logs.length})
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Cryptographically timestamped action history for seller approvals, rejections, suspensions & catalog edits
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search audit actions, sellers, reasons..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl glass-input placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Table */}
        <div className="glass-panel rounded-2xl overflow-hidden border border-ocean-800 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ocean-900/90 text-slate-400 uppercase tracking-wider border-b border-ocean-800">
                <tr>
                  <th className="p-4">Action Type</th>
                  <th className="p-4">Target Type</th>
                  <th className="p-4">Target Entity</th>
                  <th className="p-4">Status Transition</th>
                  <th className="p-4">Reason / Notes</th>
                  <th className="p-4">Performed By</th>
                  <th className="p-4">Date & Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ocean-800/60 text-slate-300">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-ocean-900/50 transition-colors">
                    <td className="p-4 font-bold">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                          log.action.includes('APPROVED')
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                            : log.action.includes('REJECTED')
                            ? 'bg-rose-950 text-rose-300 border border-rose-500/30'
                            : log.action.includes('SUSPENDED')
                            ? 'bg-red-950 text-red-300 border border-red-500/30'
                            : 'bg-aqua-950 text-cyanGlow border border-aqua-500/30'
                        }`}
                      >
                        {log.action}
                      </span>
                    </td>

                    <td className="p-4 text-slate-400 font-mono">{log.target_type}</td>

                    <td className="p-4 font-semibold text-white">
                      {log.target_name || log.target_id}
                    </td>

                    <td className="p-4 font-mono text-[11px]">
                      {log.old_status && log.new_status ? (
                        <span>
                          <span className="text-amber-400">{log.old_status}</span> →{' '}
                          <span className="text-emerald-400">{log.new_status}</span>
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>

                    <td className="p-4 max-w-sm text-slate-300 leading-relaxed">
                      {log.reason || '-'}
                    </td>

                    <td className="p-4 font-medium text-slate-200">
                      {log.admin_name}
                    </td>

                    <td className="p-4 text-slate-400 whitespace-nowrap">
                      {new Date(log.created_at || log.timestamp || '').toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
};
