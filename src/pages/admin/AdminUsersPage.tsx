import React, { useState, useEffect } from 'react';
import { dbService } from '../../services/dbService';
import { realtimeService } from '../../services/realtimeService';
import { AdminNav } from '../../components/admin/AdminNav';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { User } from '../../types/auth';
import {
  Search,
  CheckCircle2,
  ShieldAlert,
  Trash2,
} from 'lucide-react';

export const AdminUsersPage: React.FC = () => {
  const { user: currentAdmin } = useAuth();
  const { showToast } = useToast();

  const [users, setUsers] = useState<User[]>([]);
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [modalUser, setModalUser] = useState<User | null>(null);
  const [modalAction, setModalAction] = useState<'SUSPEND' | 'BAN' | 'DELETE' | null>(null);
  const [actionReason, setActionReason] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const loadUsers = () => {
    setUsers(dbService.getUsers());
  };

  useEffect(() => {
    loadUsers();
    const unsub = dbService.subscribe(loadUsers);
    dbService.syncWithSupabase().then(loadUsers).catch(() => {});

    const unsubRealtime = realtimeService.subscribeToUsers(() => {
      dbService.syncWithSupabase().then(loadUsers).catch(() => {});
    });

    return () => {
      unsub();
      unsubRealtime();
    };
  }, []);

  const filteredUsers = users.filter((u) => {
    const matchRole = roleFilter === 'ALL' || u.role === roleFilter;
    const matchQuery =
      !searchQuery ||
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.phone.includes(searchQuery) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchRole && matchQuery;
  });

  const handleOpenAction = (targetUser: User, action: 'SUSPEND' | 'BAN' | 'DELETE') => {
    setModalUser(targetUser);
    setModalAction(action);
    setActionReason('');
  };

  const handleUnsuspend = (targetUser: User) => {
    if (!currentAdmin) return;
    const ok = dbService.unsuspendUser(targetUser.id, currentAdmin.id, currentAdmin.name);
    if (ok) {
      showToast({
        type: 'success',
        title: 'Account Reactivated',
        message: `${targetUser.name}'s account is now active.`,
      });
      loadUsers();
    }
  };

  const handleConfirmModal = async () => {
    if (!modalUser || !currentAdmin || !actionReason.trim()) {
      showToast({
        type: 'error',
        title: 'Reason Required',
        message: 'Please provide a mandatory note explaining the reason.',
      });
      return;
    }

    if (modalAction === 'SUSPEND') {
      dbService.suspendUser(modalUser.id, currentAdmin.id, currentAdmin.name, actionReason.trim());
      showToast({
        type: 'warning',
        title: 'Account Suspended',
        message: `${modalUser.name} has been suspended.`,
      });
    } else if (modalAction === 'BAN') {
      dbService.banUser(modalUser.id, currentAdmin.id, currentAdmin.name, actionReason.trim());
      showToast({
        type: 'error',
        title: 'Account Banned',
        message: `${modalUser.name} has been permanently banned.`,
      });
    } else if (modalAction === 'DELETE') {
      setIsProcessing(true);
      const res = await dbService.deleteUserAsync(
        modalUser.id,
        currentAdmin.id,
        currentAdmin.name,
        actionReason.trim()
      );
      setIsProcessing(false);

      if (!res.success) {
        showToast({
          type: 'error',
          title: 'Delete Failed',
          message: res.error || 'Could not delete user account from cloud database.',
        });
        return;
      }

      showToast({
        type: 'success',
        title: 'Account Deleted',
        message: `${modalUser.name} and all linked profile/listing records have been permanently deleted.`,
      });
    }

    setModalUser(null);
    setModalAction(null);
    setActionReason('');
    loadUsers();
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-ocean-950 text-slate-100">
      <AdminNav />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-ocean-800/80">
          <div>
            <span className="text-[11px] uppercase tracking-widest font-bold text-cyanGlow bg-aqua-950/80 px-2.5 py-0.5 rounded-full border border-aqua-500/30">
              User Directory
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Registered Accounts ({users.length})
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Manage buyers, sellers, and admin roles with audit trail enforcement
            </p>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex gap-1.5 p-1 rounded-2xl bg-ocean-900 border border-ocean-800">
            {['ALL', 'BUYER', 'SELLER', 'ADMIN'].map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setRoleFilter(role)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  roleFilter === role
                    ? 'bg-aqua-500 text-ocean-950 shadow-glow-cyan/50 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {role}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, phone, email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl glass-input placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Users Table */}
        <div className="glass-panel rounded-2xl overflow-hidden border border-ocean-800 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ocean-900/90 text-slate-400 uppercase tracking-wider border-b border-ocean-800">
                <tr>
                  <th className="p-4">User Name</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Phone (Verified)</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Joined Date</th>
                  <th className="p-4 text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ocean-800/60 text-slate-300">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-ocean-900/50 transition-colors">
                    <td className="p-4 font-bold text-white flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-ocean-800 text-cyanGlow flex items-center justify-center font-bold text-xs">
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <span>{u.name}</span>
                    </td>

                    <td className="p-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-mono font-bold ${
                          u.role === 'ADMIN'
                            ? 'bg-purple-950 text-purple-300 border border-purple-500/40'
                            : u.role === 'SELLER'
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                            : 'bg-aqua-950 text-cyanGlow border border-aqua-500/40'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>

                    <td className="p-4 font-mono">
                      <div className="flex items-center gap-1.5 text-slate-200">
                        <span>+91 {u.phone}</span>
                        {u.phone_verified && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        )}
                      </div>
                    </td>

                    <td className="p-4 text-slate-400">{u.email || '-'}</td>

                    <td className="p-4">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          u.status === 'ACTIVE'
                            ? 'text-emerald-300 bg-emerald-950 border-emerald-500/30'
                            : u.status === 'SUSPENDED'
                            ? 'text-amber-300 bg-amber-950 border-amber-500/30'
                            : 'text-rose-300 bg-rose-950 border-rose-500/30'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>

                    <td className="p-4 text-slate-400">
                      {new Date(u.created_at).toLocaleDateString('en-IN')}
                    </td>

                    <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
                      {u.role !== 'ADMIN' && (
                        <>
                          {u.status === 'ACTIVE' ? (
                            <button
                              type="button"
                              onClick={() => handleOpenAction(u, 'SUSPEND')}
                              className="px-2.5 py-1 rounded-lg bg-amber-950/80 hover:bg-amber-900 text-amber-300 border border-amber-500/30 font-semibold"
                            >
                              Suspend
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleUnsuspend(u)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/30 font-semibold"
                            >
                              Reactivate
                            </button>
                          )}

                          {u.status !== 'BANNED' && (
                            <button
                              type="button"
                              onClick={() => handleOpenAction(u, 'BAN')}
                              className="px-2.5 py-1 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-500/30 font-semibold"
                            >
                              Ban
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleOpenAction(u, 'DELETE')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-950/90 hover:bg-red-900 text-red-300 border border-red-500/40 font-semibold"
                            title="Permanently delete user account"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </main>

      {/* Confirmation Modal for Suspend / Ban / Delete */}
      {modalUser && modalAction && (
        <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full glass-panel-glow border-rose-500/50 p-6 rounded-3xl space-y-4 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              {modalAction === 'DELETE' ? (
                <Trash2 className="w-5 h-5 text-red-400" />
              ) : (
                <ShieldAlert className="w-5 h-5 text-rose-400" />
              )}
              <span>
                {modalAction === 'SUSPEND'
                  ? 'Suspend Account'
                  : modalAction === 'BAN'
                  ? 'Permanently Ban Account'
                  : 'Permanently Delete Account'}
                : {modalUser.name}
              </span>
            </h3>

            {modalAction === 'DELETE' && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-xs text-red-200 space-y-1">
                <p className="font-bold text-red-300">This action cannot be undone.</p>
                <p>
                  Deleting <strong>{modalUser.name}</strong> ({modalUser.role}, +91 {modalUser.phone}) will permanently remove their account, seller/buyer profile, listings, cart, wishlist, and notifications from Supabase and all connected browsers.
                </p>
              </div>
            )}

            <div className="space-y-2 text-xs">
              <label className="block font-semibold text-slate-300">
                Mandatory Reason (Recorded in audit logs):
              </label>
              <textarea
                rows={3}
                placeholder={
                  modalAction === 'DELETE'
                    ? 'e.g. User requested account removal, duplicate test account, or spam registration.'
                    : 'e.g. Abusive reports, fraudulent listings, or violation of community guidelines.'
                }
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                className="w-full p-2.5 rounded-xl glass-input text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-ocean-800">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => {
                  setModalUser(null);
                  setModalAction(null);
                  setActionReason('');
                }}
                className="px-4 py-2 rounded-xl bg-ocean-900 text-slate-300 text-xs font-semibold hover:bg-ocean-800 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={handleConfirmModal}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-glow-rose disabled:opacity-50"
              >
                {isProcessing
                  ? 'Deleting...'
                  : modalAction === 'DELETE'
                  ? 'Permanently Delete'
                  : `Confirm ${modalAction}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
