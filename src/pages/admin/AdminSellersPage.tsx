import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { realtimeService } from '../../services/realtimeService';
import { isSupabaseConfigured } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { AdminNav } from '../../components/admin/AdminNav';
import { StatusBadge } from '../../components/common/StatusBadge';
import { SellerProfile, SellerStatus, SELLER_TYPE_LABELS } from '../../types/seller';
import {
  Eye,
  Search,
  MapPin,
  X,
  Check,
  XCircle,
  AlertOctagon,
  RefreshCw,
  Cloud,
} from 'lucide-react';

export const AdminSellersPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [sellers, setSellers] = useState<SellerProfile[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Selected Seller Modal State
  const [selectedSeller, setSelectedSeller] = useState<SellerProfile | null>(null);
  const [actionType, setActionType] = useState<'VIEW' | 'APPROVE' | 'REJECT' | 'SUSPEND' | 'UNSUSPEND' | null>(null);
  const [actionReason, setActionReason] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const loadSellers = async (showSyncToast = false) => {
    setSellers(dbService.getSellers());

    if (isSupabaseConfigured()) {
      setIsSyncing(true);
      try {
        const res = await dbService.syncWithSupabase();
        setSellers(dbService.getSellers());
        if (showSyncToast) {
          showToast({
            type: res.success ? 'success' : 'warning',
            title: res.success ? 'Cloud Synced' : 'Partial Sync',
            message: res.success
              ? 'Latest seller registrations fetched from cloud.'
              : res.error || 'Some tables failed to sync.',
          });
        }
      } catch (err) {
        console.warn('Sync notice:', err);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  useEffect(() => {
    loadSellers();

    const unsubDb = dbService.subscribe(() => {
      setSellers(dbService.getSellers());
    });

    const unsubscribe = realtimeService.subscribeToSellerRegistrations(() => {
      loadSellers();
      showToast({
        type: 'info',
        title: 'New Seller Update',
        message: 'A seller registration or status update was received.',
      });
    });

    return () => {
      unsubDb();
      unsubscribe();
    };
  }, []);

  const filteredSellers = sellers.filter((s) => {
    const matchStatus = filterStatus === 'ALL' || s.status === filterStatus;
    const matchQuery =
      !searchQuery ||
      s.business_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.locality.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.taluk.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.phone.includes(searchQuery);
    return matchStatus && matchQuery;
  });

  const handleOpenActionModal = (seller: SellerProfile, type: 'VIEW' | 'APPROVE' | 'REJECT' | 'SUSPEND' | 'UNSUSPEND') => {
    setSelectedSeller(seller);
    setActionType(type);
    setActionReason('');
  };

  const handleCloseModal = () => {
    setSelectedSeller(null);
    setActionType(null);
    setActionReason('');
  };

  const handleExecuteStatusChange = async (newStatus: SellerStatus, isUnsuspend = false) => {
    if (!selectedSeller || !user) return;

    if ((newStatus === 'REJECTED' || newStatus === 'SUSPENDED') && !actionReason.trim()) {
      showToast({
        type: 'warning',
        title: 'Reason Required',
        message: `Please provide a mandatory note explaining the ${newStatus.toLowerCase()} decision.`,
      });
      return;
    }

    setIsProcessing(true);
    let success = false;
    if (isUnsuspend) {
      success = dbService.unsuspendSeller(
        selectedSeller.user_id,
        user.id,
        user.name,
        actionReason.trim() || 'Suspension lifted by admin.'
      );
    } else if (newStatus === 'APPROVED') {
      success = dbService.approveSeller(selectedSeller.user_id, user.id, user.name, actionReason.trim() || undefined);
    } else if (newStatus === 'REJECTED') {
      success = dbService.rejectSeller(selectedSeller.user_id, user.id, user.name, actionReason.trim());
    } else if (newStatus === 'SUSPENDED') {
      success = dbService.suspendSeller(selectedSeller.user_id, user.id, user.name, actionReason.trim());
    }
    setIsProcessing(false);

    if (success) {
      showToast({
        type: newStatus === 'APPROVED' ? 'success' : 'info',
        title: isUnsuspend ? 'Suspension Lifted' : `Seller ${newStatus}`,
        message: isUnsuspend
          ? `${selectedSeller.business_name} has been reactivated and approved.`
          : `${selectedSeller.business_name} status updated to ${newStatus}.`,
      });
      setSellers(dbService.getSellers());
      handleCloseModal();
    } else {
      showToast({
        type: 'error',
        title: 'Action Failed',
        message: 'Unable to update seller status.',
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-ocean-950 text-slate-100">
      <AdminNav />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-ocean-800/80">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-widest font-bold text-cyanGlow bg-aqua-950/80 px-2.5 py-0.5 rounded-full border border-aqua-500/30">
                Seller Management
              </span>
              {isSupabaseConfigured() && (
                <span className="text-[10px] uppercase tracking-wider font-semibold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                  <Cloud className="w-3 h-3" />
                  <span>Cloud Active</span>
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Breeder & Store Verification Portal
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Review seller applications, physical farm legitimacy, and manage marketplace access
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadSellers(true)}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-ocean-900 hover:bg-ocean-800 border border-ocean-700 text-slate-200 hover:text-cyanGlow text-xs font-semibold transition-all disabled:opacity-50 shadow-md"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-cyanGlow' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync Cloud Data'}</span>
            </button>
          </div>
        </div>

        {/* Filters & Search Toolbar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          
          {/* Status Tabs */}
          <div className="flex flex-wrap gap-1.5 p-1 rounded-2xl bg-ocean-900 border border-ocean-800">
            {['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  filterStatus === status
                    ? 'bg-aqua-500 text-ocean-950 shadow-glow-cyan/50 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search business name, taluk, phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl glass-input placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Sellers Table */}
        <div className="glass-panel rounded-2xl overflow-hidden border border-ocean-800 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ocean-900/90 text-slate-400 uppercase tracking-wider border-b border-ocean-800">
                <tr>
                  <th className="p-4">Business / Farm</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Location (DK / Udupi)</th>
                  <th className="p-4">Contact</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Registered</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ocean-800/60 text-slate-300">
                {filteredSellers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      No sellers found matching the current filter.
                    </td>
                  </tr>
                ) : (
                  filteredSellers.map((seller) => (
                    <tr key={seller.user_id} className="hover:bg-ocean-900/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={seller.business_image || 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?w=200&auto=format&fit=crop&q=80'}
                            alt={seller.business_name}
                            className="w-10 h-10 rounded-xl object-cover border border-ocean-700 flex-shrink-0"
                          />
                          <div>
                            <span className="font-bold text-white text-sm block">
                              {seller.business_name}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {seller.pickup_available && 'Pickup • '}
                              {seller.delivery_available && `Delivery (${seller.delivery_radius || 15}km)`}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="p-4 font-medium text-slate-200">
                        {SELLER_TYPE_LABELS[seller.seller_type]}
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-1 text-slate-300">
                          <MapPin className="w-3.5 h-3.5 text-cyanGlow flex-shrink-0" />
                          <span>{seller.locality}, {seller.taluk}</span>
                        </div>
                        <span className="text-[10px] text-slate-400">{seller.district}</span>
                      </td>

                      <td className="p-4 space-y-0.5">
                        <div className="text-slate-200 font-mono">+91 {seller.phone}</div>
                        <div className="text-[11px] text-slate-400 truncate max-w-[150px]">{seller.email}</div>
                      </td>

                      <td className="p-4">
                        <StatusBadge status={seller.status} size="sm" />
                      </td>

                      <td className="p-4 text-slate-400">
                        {new Date(seller.created_at).toLocaleDateString('en-IN')}
                      </td>

                      <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
                        <Link
                          to={`/admin/sellers/${seller.user_id}`}
                          className="px-2.5 py-1 rounded-lg bg-aqua-500/20 hover:bg-aqua-500/30 text-cyanGlow border border-aqua-500/40 text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Review KYC</span>
                        </Link>

                        {seller.status === 'PENDING' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleOpenActionModal(seller, 'APPROVE')}
                              className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 font-semibold"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenActionModal(seller, 'REJECT')}
                              className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-semibold"
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {seller.status === 'APPROVED' && (
                          <button
                            type="button"
                            onClick={() => handleOpenActionModal(seller, 'SUSPEND')}
                            className="px-2.5 py-1 rounded-lg bg-red-950/60 hover:bg-red-900/60 text-red-300 border border-red-500/40 font-semibold"
                          >
                            Suspend
                          </button>
                        )}

                        {seller.status === 'SUSPENDED' && (
                          <button
                            type="button"
                            onClick={() => handleOpenActionModal(seller, 'UNSUSPEND')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 font-semibold"
                          >
                            Lift Suspension
                          </button>
                        )}

                        {seller.status === 'REJECTED' && (
                          <button
                            type="button"
                            onClick={() => handleOpenActionModal(seller, 'APPROVE')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 font-semibold"
                          >
                            Re-Approve
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Dialog for View / Approve / Reject / Suspend */}
        {selectedSeller && actionType && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ocean-950/80 backdrop-blur-md animate-in fade-in">
            <div className="bg-ocean-900 border border-aqua-400/30 rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
              
              {/* Modal Header */}
              <div className="p-5 border-b border-ocean-800 bg-ocean-850 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white font-heading">
                    {actionType === 'VIEW' && 'Seller Details & Application'}
                    {actionType === 'APPROVE' && 'Confirm Seller Approval'}
                    {actionType === 'REJECT' && 'Reject Seller Application'}
                    {actionType === 'SUSPEND' && 'Suspend Seller Account'}
                    {actionType === 'UNSUSPEND' && 'Lift Seller Suspension'}
                  </h3>
                  <p className="text-xs text-slate-400">{selectedSeller.business_name}</p>
                </div>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-ocean-750"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 overflow-y-auto space-y-4 text-xs">
                
                {/* Photo & Core Meta */}
                <div className="flex gap-4 items-start">
                  <img
                    src={selectedSeller.business_image || 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?w=400&auto=format&fit=crop&q=80'}
                    alt={selectedSeller.business_name}
                    className="w-24 h-24 rounded-2xl object-cover border border-ocean-700 flex-shrink-0"
                  />
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-white">{selectedSeller.business_name}</h4>
                    <p className="text-cyanGlow font-semibold">{SELLER_TYPE_LABELS[selectedSeller.seller_type]}</p>
                    <div className="flex items-center gap-2 pt-1">
                      <StatusBadge status={selectedSeller.status} size="sm" />
                      {selectedSeller.years_of_experience && (
                        <span className="text-slate-400">{selectedSeller.years_of_experience} Yrs Experience</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="p-3.5 rounded-xl bg-ocean-950/70 border border-ocean-800">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Farm & Setup Description:
                  </span>
                  <p className="text-slate-200 leading-relaxed">{selectedSeller.description}</p>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-ocean-950/70 border border-ocean-800">
                  <div>
                    <span className="text-slate-400 block">District:</span>
                    <span className="text-white font-medium">{selectedSeller.district}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Taluk & Locality:</span>
                    <span className="text-white font-medium">{selectedSeller.locality}, {selectedSeller.taluk}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Phone & WhatsApp:</span>
                    <span className="text-white font-medium">+91 {selectedSeller.phone}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Email:</span>
                    <span className="text-white font-medium">{selectedSeller.email}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-400 block">Full Physical Address:</span>
                    <span className="text-white font-medium">{selectedSeller.address}</span>
                  </div>
                </div>

                {/* Rejection / Suspension / Notes Display if already present */}
                {selectedSeller.suspension_reason && (
                  <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-200">
                    <span className="font-bold block mb-0.5">
                      Suspension Reason ({selectedSeller.suspension_type || 'PERMANENT'}):
                    </span>
                    <span>{selectedSeller.suspension_reason}</span>
                  </div>
                )}

                {selectedSeller.verification_notes && (
                  <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-200">
                    <span className="font-bold block mb-0.5">Admin Review Notes:</span>
                    <span>{selectedSeller.verification_notes}</span>
                  </div>
                )}

                {/* Optional Note Input if Lifting Suspension */}
                {actionType === 'UNSUSPEND' && (
                  <div className="space-y-2 pt-2 border-t border-ocean-800">
                    <label className="text-xs font-bold text-emerald-300 block">
                      Reactivation Note (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={actionReason}
                      onChange={(e) => setActionReason(e.target.value)}
                      placeholder="Optional note explaining why suspension is being lifted..."
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                      autoFocus
                    />
                    <p className="text-[11px] text-slate-400">
                      This will reactivate the seller account, set seller status back to APPROVED, and restore previously approved listings.
                    </p>
                  </div>
                )}

                {/* Reason Input Box if Rejecting or Suspending */}
                {(actionType === 'REJECT' || actionType === 'SUSPEND') && (
                  <div className="space-y-2 pt-2 border-t border-ocean-800">
                    <label className="text-xs font-bold text-rose-300 block">
                      Mandatory Reason / Review Note <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={3}
                      value={actionReason}
                      onChange={(e) => setActionReason(e.target.value)}
                      placeholder="Explain reason for rejection or suspension to the seller..."
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                      autoFocus
                    />
                    <p className="text-[11px] text-slate-400">
                      This note will be visible to the seller inside their dashboard.
                    </p>
                  </div>
                )}
              </div>

              {/* Modal Footer Actions */}
              <div className="p-4 border-t border-ocean-800 bg-ocean-850 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 rounded-xl bg-ocean-800 hover:bg-ocean-750 text-slate-300 text-xs font-semibold"
                >
                  Close
                </button>

                {actionType === 'APPROVE' && (
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleExecuteStatusChange('APPROVED')}
                    className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-ocean-950 text-xs font-bold shadow-glow-emerald flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>Confirm Approval</span>
                  </button>
                )}

                {actionType === 'REJECT' && (
                  <button
                    type="button"
                    disabled={isProcessing || !actionReason.trim()}
                    onClick={() => handleExecuteStatusChange('REJECTED')}
                    className="px-5 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-ocean-950 text-xs font-bold disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Confirm Rejection</span>
                  </button>
                )}

                {actionType === 'SUSPEND' && (
                  <button
                    type="button"
                    disabled={isProcessing || !actionReason.trim()}
                    onClick={() => handleExecuteStatusChange('SUSPENDED')}
                    className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <AlertOctagon className="w-4 h-4" />
                    <span>Confirm Suspension</span>
                  </button>
                )}

                {actionType === 'UNSUSPEND' && (
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleExecuteStatusChange('APPROVED', true)}
                    className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-ocean-950 text-xs font-bold shadow-glow-emerald disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>Confirm Lift Suspension</span>
                  </button>
                )}
              </div>

            </div>
          </div>
        )}

      </main>
    </div>
  );
};
