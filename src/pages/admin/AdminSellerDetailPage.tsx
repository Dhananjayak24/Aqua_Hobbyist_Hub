import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { isSupabaseConfigured } from '../../lib/supabase';
import { AdminNav } from '../../components/admin/AdminNav';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  Store,
  Phone,
  Mail,
  AlertTriangle,
  FileText,
  Clock,
  ArrowLeft,
  CheckCircle,
  XCircle,
  PauseCircle,
  HelpCircle,
  ExternalLink,
  Package,
} from 'lucide-react';

export const AdminSellerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [modalAction, setModalAction] = useState<'REJECT' | 'REQUEST_INFO' | 'SUSPEND' | null>(null);
  const [actionReason, setActionReason] = useState('');
  const [suspensionType, setSuspensionType] = useState<'PERMANENT' | 'TEMPORARY'>('PERMANENT');
  const [suspensionEndDate, setSuspensionEndDate] = useState('');
  const [, setVersion] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const unsub = dbService.subscribe(() => setVersion((v) => v + 1));
    if (isSupabaseConfigured()) {
      setIsSyncing(true);
      dbService.syncWithSupabase().finally(() => {
        setIsSyncing(false);
        setVersion((v) => v + 1);
      });
    }
    return unsub;
  }, [id]);

  const seller = id ? dbService.getSellerByUserId(id) : undefined;
  const sellerListings = id ? dbService.getListingsBySeller(id) : [];
  const duplicateSellers = seller ? dbService.findPotentialDuplicateSellers(seller) : [];
  const auditLogs = id ? dbService.getAuditLogs().filter((a) => a.target_id === id) : [];

  if (!seller) {
    return (
      <div className="min-h-screen bg-ocean-950 text-slate-100 flex flex-col lg:flex-row">
        <AdminNav />
        <div className="flex-1 p-8 text-center space-y-4">
          <Store className="w-12 h-12 text-slate-600 mx-auto" />
          <h2 className="text-xl font-bold text-white">
            {isSyncing ? 'Fetching Seller Profile from Cloud...' : 'Seller Profile Not Found'}
          </h2>
          <Link to="/admin/sellers" className="text-xs text-cyanGlow hover:underline">
            Back to Sellers Directory
          </Link>
        </div>
      </div>
    );
  }

  const handleApprove = () => {
    if (!user) return;
    const ok = dbService.approveSeller(seller.user_id, user.id, user.name, 'KYC verification passed.');
    if (ok) {
      showToast({
        type: 'success',
        title: 'Seller Approved',
        message: `"${seller.business_name}" is now approved to sell on the marketplace.`,
      });
      navigate('/admin/sellers');
    }
  };

  const handleUnsuspend = () => {
    if (!user) return;
    const ok = dbService.unsuspendSeller(seller.user_id, user.id, user.name, 'Suspension lifted by admin.');
    if (ok) {
      showToast({
        type: 'success',
        title: 'Suspension Lifted',
        message: `"${seller.business_name}" has been reactivated.`,
      });
    }
  };

  const handleConfirmModalAction = () => {
    if (!user || !actionReason.trim()) {
      showToast({
        type: 'error',
        title: 'Reason Required',
        message: 'Please provide a clear explanation for this action.',
      });
      return;
    }

    if (modalAction === 'REJECT') {
      dbService.rejectSeller(seller.user_id, user.id, user.name, actionReason.trim());
      showToast({
        type: 'warning',
        title: 'Seller Application Rejected',
        message: `Rejection notice recorded for "${seller.business_name}".`,
      });
    } else if (modalAction === 'REQUEST_INFO') {
      dbService.requestSellerInfo(seller.user_id, user.id, user.name, actionReason.trim());
      showToast({
        type: 'info',
        title: 'Information Requested',
        message: `Notice sent to seller to update details.`,
      });
    } else if (modalAction === 'SUSPEND') {
      dbService.suspendSeller(
        seller.user_id,
        user.id,
        user.name,
        actionReason.trim(),
        suspensionType,
        suspensionEndDate || undefined
      );
      showToast({
        type: 'warning',
        title: 'Seller Account Suspended',
        message: `"${seller.business_name}" suspended. All public listings hidden.`,
      });
    }

    setModalAction(null);
    setActionReason('');
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 flex flex-col lg:flex-row">
      <AdminNav />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
        
        {/* Back Link */}
        <Link
          to="/admin/sellers"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyanGlow hover:text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Sellers</span>
        </Link>

        {/* Top Header Card */}
        <div className="p-6 rounded-3xl glass-panel-glow border-aqua-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={seller.business_image || '/assets/aquarium services.jpg'}
              alt={seller.business_name}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-aqua-500/40 shadow-lg"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-white font-heading">
                  {seller.business_name}
                </h1>
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                    seller.status === 'APPROVED'
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                      : seller.status === 'SUSPENDED'
                      ? 'bg-rose-950 text-rose-300 border-rose-500/40'
                      : seller.status === 'REJECTED'
                      ? 'bg-red-950 text-red-300 border-red-500/40'
                      : 'bg-amber-950 text-amber-300 border-amber-500/40'
                  }`}
                >
                  {seller.status}
                </span>
              </div>

              <p className="text-xs text-slate-300 mt-1">
                {seller.seller_type} • Registered on {new Date(seller.created_at).toLocaleDateString()}
              </p>
              <p className="text-xs text-slate-400">
                {seller.locality}, {seller.town}, {seller.taluk}, {seller.district}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {seller.status !== 'APPROVED' && (
              <button
                type="button"
                onClick={handleApprove}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-ocean-950 font-bold text-xs shadow-glow-emerald flex items-center gap-1.5"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Approve Seller</span>
              </button>
            )}

            {seller.status === 'APPROVED' && (
              <button
                type="button"
                onClick={() => setModalAction('SUSPEND')}
                className="px-4 py-2 rounded-xl bg-rose-950 text-rose-300 hover:bg-rose-900 border border-rose-500/40 text-xs font-semibold flex items-center gap-1.5"
              >
                <PauseCircle className="w-4 h-4" />
                <span>Suspend Seller</span>
              </button>
            )}

            {seller.status === 'SUSPENDED' && (
              <button
                type="button"
                onClick={handleUnsuspend}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm flex items-center gap-1.5"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Lift Suspension</span>
              </button>
            )}

            {seller.status !== 'REJECTED' && seller.status !== 'APPROVED' && (
              <>
                <button
                  type="button"
                  onClick={() => setModalAction('REQUEST_INFO')}
                  className="px-3 py-2 rounded-xl bg-ocean-900 hover:bg-ocean-800 text-slate-200 border border-ocean-700 text-xs font-semibold flex items-center gap-1"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Request More Info</span>
                </button>
                <button
                  type="button"
                  onClick={() => setModalAction('REJECT')}
                  className="px-3 py-2 rounded-xl bg-red-950 hover:bg-red-900 text-red-300 border border-red-500/40 text-xs font-semibold flex items-center gap-1"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Reject</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Duplicate Warning */}
        {duplicateSellers.length > 0 && (
          <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 space-y-2">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-xs">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Possible Duplicate Account Detected ({duplicateSellers.length})</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              This seller shares matching phone, email, business name, or location with existing registered profiles. Please inspect carefully before approving.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {duplicateSellers.map((d) => (
                <Link
                  key={d.user_id}
                  to={`/admin/sellers/${d.user_id}`}
                  className="text-xs font-semibold bg-ocean-900 text-amber-300 px-3 py-1 rounded-lg border border-amber-500/30 flex items-center gap-1 hover:underline"
                >
                  <span>{d.business_name} ({d.status})</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left 2 Cols: Business & KYC Profile */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-5">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-cyanGlow" />
                <span>Verification & KYC Data</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1 bg-ocean-900/60 p-3 rounded-xl">
                  <span className="text-slate-400">Phone Number</span>
                  <p className="font-mono font-bold text-white flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-cyanGlow" />
                    <span>{seller.phone}</span>
                  </p>
                </div>

                <div className="space-y-1 bg-ocean-900/60 p-3 rounded-xl">
                  <span className="text-slate-400">Email Address</span>
                  <p className="font-mono font-bold text-white flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-cyanGlow" />
                    <span>{seller.email}</span>
                  </p>
                </div>

                <div className="space-y-1 bg-ocean-900/60 p-3 rounded-xl">
                  <span className="text-slate-400">GST Registration</span>
                  <p className="font-mono font-bold text-white">
                    {seller.gst_number || 'Not Provided (Unregistered)'}
                  </p>
                </div>

                <div className="space-y-1 bg-ocean-900/60 p-3 rounded-xl">
                  <span className="text-slate-400">PAN / Business ID</span>
                  <p className="font-mono font-bold text-white">
                    {seller.pan_number || 'Not Provided'}
                  </p>
                </div>

                <div className="space-y-1 bg-ocean-900/60 p-3 rounded-xl">
                  <span className="text-slate-400">Delivery & Pickup</span>
                  <p className="font-bold text-white">
                    {seller.pickup_available ? '✓ Pickup' : 'No Pickup'} •{' '}
                    {seller.delivery_available ? `✓ Delivery (${seller.delivery_radius || 25}km radius)` : 'No Delivery'}
                  </p>
                </div>

                <div className="space-y-1 bg-ocean-900/60 p-3 rounded-xl">
                  <span className="text-slate-400">Years of Experience</span>
                  <p className="font-bold text-white">
                    {seller.years_of_experience ? `${seller.years_of_experience} Years` : 'Not Specified'}
                  </p>
                </div>
              </div>

              <div className="space-y-1 bg-ocean-900/60 p-3.5 rounded-xl text-xs">
                <span className="text-slate-400">Business Description:</span>
                <p className="text-slate-200 leading-relaxed mt-1">{seller.description || 'No description provided.'}</p>
              </div>

              {seller.rejection_reason && (
                <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/30 text-xs text-red-200 space-y-1">
                  <span className="font-bold text-red-300">Previous Rejection Reason:</span>
                  <p>{seller.rejection_reason}</p>
                </div>
              )}

              {seller.suspension_reason && (
                <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/30 text-xs text-rose-200 space-y-1">
                  <span className="font-bold text-rose-300">
                    Suspension Reason ({seller.suspension_type || 'PERMANENT'}):
                  </span>
                  <p>{seller.suspension_reason}</p>
                  {seller.suspension_end && (
                    <p className="text-[10px] text-slate-400">End Date: {seller.suspension_end}</p>
                  )}
                </div>
              )}
            </div>

            {/* Seller Listings */}
            <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Package className="w-4 h-4 text-cyanGlow" />
                  <span>Marketplace Listings ({sellerListings.length})</span>
                </h2>
              </div>

              {sellerListings.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {sellerListings.map((l) => (
                    <Link
                      key={l.id}
                      to={`/admin/listings/review/${l.id}`}
                      className="p-3 rounded-2xl bg-ocean-900/60 hover:bg-ocean-850 border border-ocean-800 flex items-center gap-3 transition-colors group"
                    >
                      <img
                        src={l.images[0] || '/assets/other ornamental fishes.jpg'}
                        alt={l.title}
                        className="w-12 h-12 rounded-xl object-cover border border-ocean-700"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-white truncate group-hover:text-cyanGlow">
                          {l.title}
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          ₹{l.selling_price} • {l.stock_quantity} in stock
                        </p>
                        <span className="text-[9px] font-bold text-cyanGlow">{l.status}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 text-center py-4">No listings published yet.</p>
              )}
            </div>
          </div>

          {/* Right Col: Moderation Timeline & Audit Logs */}
          <div className="space-y-6">
            <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-4">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Clock className="w-4 h-4 text-cyanGlow" />
                <span>Moderation History</span>
              </h2>

              {auditLogs.length > 0 ? (
                <div className="space-y-3">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="p-3 rounded-xl bg-ocean-900/60 border border-ocean-800 text-xs space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                        <span>{new Date(log.created_at || log.timestamp || '').toLocaleDateString()}</span>
                        <span className="font-bold text-cyanGlow">{log.action}</span>
                      </div>
                      <p className="font-semibold text-slate-200">{log.reason || 'Status updated by admin.'}</p>
                      <p className="text-[10px] text-slate-400">Admin: {log.admin_name}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 text-center py-4">No moderation actions recorded yet.</p>
              )}
            </div>
          </div>

        </div>

      </main>

      {/* Modal Dialog for Reject / Info Request / Suspend */}
      {modalAction && (
        <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full glass-panel-glow border-aqua-500/50 p-6 rounded-3xl space-y-4 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-white">
              {modalAction === 'REJECT'
                ? 'Reject Seller Application'
                : modalAction === 'REQUEST_INFO'
                ? 'Request Additional Information'
                : 'Suspend Seller Account'}
            </h3>

            {modalAction === 'SUSPEND' && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300">Suspension Type:</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSuspensionType('PERMANENT')}
                    className={`flex-1 py-1.5 rounded-xl text-xs font-semibold border ${
                      suspensionType === 'PERMANENT'
                        ? 'bg-rose-600 text-white border-rose-500'
                        : 'bg-ocean-900 text-slate-400 border-ocean-700'
                    }`}
                  >
                    Permanent
                  </button>
                  <button
                    type="button"
                    onClick={() => setSuspensionType('TEMPORARY')}
                    className={`flex-1 py-1.5 rounded-xl text-xs font-semibold border ${
                      suspensionType === 'TEMPORARY'
                        ? 'bg-rose-600 text-white border-rose-500'
                        : 'bg-ocean-900 text-slate-400 border-ocean-700'
                    }`}
                  >
                    Temporary
                  </button>
                </div>

                {suspensionType === 'TEMPORARY' && (
                  <div className="space-y-1 pt-1">
                    <label className="block text-[11px] text-slate-400">Suspension End Date:</label>
                    <input
                      type="date"
                      value={suspensionEndDate}
                      onChange={(e) => setSuspensionEndDate(e.target.value)}
                      className="w-full p-2 rounded-xl glass-input text-xs"
                    />
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-300">
                Mandatory Reason / Instructions (Visible to seller):
              </label>
              <textarea
                rows={3}
                placeholder="Explain the specific reason or required updates clearly..."
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                className="w-full p-3 rounded-xl glass-input text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-ocean-800">
              <button
                type="button"
                onClick={() => {
                  setModalAction(null);
                  setActionReason('');
                }}
                className="px-4 py-2 rounded-xl bg-ocean-900 text-slate-300 text-xs font-semibold hover:bg-ocean-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmModalAction}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white text-xs font-bold"
              >
                Confirm Action
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
