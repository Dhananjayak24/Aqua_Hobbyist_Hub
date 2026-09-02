import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { realtimeService } from '../../services/realtimeService';
import { useAuth } from '../../context/AuthContext';
import { PurchaseRequest, PurchaseRequestStatus, PURCHASE_REQUEST_STATUS_LABELS } from '../../types/purchaseRequest';
import { UNIT_TYPE_LABELS } from '../../types/listing';
import {
  ArrowLeft,
  Search,
  MessageCircle,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

export const BuyerPurchaseRequestsPage: React.FC = () => {
  const { user } = useAuth();
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [requestsList, setRequestsList] = useState<PurchaseRequest[]>([]);

  const refreshRequests = useCallback(() => {
    if (!user) return;
    setRequestsList(dbService.getPurchaseRequests({ buyerId: user.id }));
  }, [user]);

  useEffect(() => {
    refreshRequests();

    if (!user) return;

    // Realtime channel subscription for instant status transitions
    const unsubscribe = realtimeService.subscribeToBuyerPurchaseRequests(user.id, (updatedReq) => {
      setRequestsList((prev) => {
        const index = prev.findIndex((r) => r.id === updatedReq.id || r.public_request_id === updatedReq.public_request_id);
        if (index >= 0) {
          const updated = [...prev];
          updated[index] = updatedReq;
          return updated;
        }
        return [updatedReq, ...prev];
      });
    });

    return () => unsubscribe();
  }, [user, refreshRequests]);

  const requests = requestsList;

  const filteredRequests = requests.filter((req) => {
    if (selectedStatus !== 'ALL' && req.status !== selectedStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        req.public_request_id.toLowerCase().includes(q) ||
        req.product_title.toLowerCase().includes(q) ||
        req.seller_name.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getStatusBadge = (status: PurchaseRequestStatus) => {
    switch (status) {
      case 'ACCEPTED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>Seller Accepted</span>
          </span>
        );
      case 'REQUESTED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-950 text-amber-300 border border-amber-500/40 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <span>Requested</span>
          </span>
        );
      case 'SELLER_VIEWED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-950 text-cyan-300 border border-cyan-500/40 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <span>Seller Viewed</span>
          </span>
        );
      case 'REJECTED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-950 text-red-300 border border-red-500/40 flex items-center gap-1">
            <XCircle className="w-3 h-3" />
            <span>Declined</span>
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-950 text-blue-300 border border-blue-500/40 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>Reported Completed</span>
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-ocean-900 text-slate-400 border border-ocean-700">
            {PURCHASE_REQUEST_STATUS_LABELS[status] || status}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-8 px-3 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-ocean-800">
          <div className="flex items-center gap-3">
            <Link
              to="/account"
              className="p-2.5 rounded-2xl bg-ocean-900 hover:bg-ocean-850 text-slate-300 border border-ocean-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-white font-heading">
                  My Purchase Requests
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-aqua-950 text-cyanGlow border border-aqua-500/30 text-xs font-bold font-mono">
                  {requests.length}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Direct breeder inquiries and purchase connections across Dakshina Kannada & Udupi
              </p>
            </div>
          </div>

          <Link
            to="/search"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-aqua-500 text-ocean-950 text-xs font-bold shadow-glow-cyan/40 hover:brightness-110 transition-all self-start sm:self-auto"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Browse Fish & Gear</span>
          </Link>
        </div>

        {/* Filters & Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {[
              { id: 'ALL', label: 'All' },
              { id: 'REQUESTED', label: 'Active Requests' },
              { id: 'ACCEPTED', label: 'Accepted' },
              { id: 'COMPLETED', label: 'Completed' },
              { id: 'REJECTED', label: 'Declined' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedStatus(tab.id)}
                className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all border ${
                  selectedStatus === tab.id
                    ? 'bg-aqua-500 text-ocean-950 border-aqua-400 shadow-glow-cyan/30'
                    : 'bg-ocean-900/80 text-slate-400 border-ocean-800 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search request ID, fish..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl glass-input text-xs"
            />
          </div>
        </div>

        {/* Requests List */}
        {filteredRequests.length > 0 ? (
          <div className="space-y-3">
            {filteredRequests.map((req) => (
              <div
                key={req.id}
                className="glass-panel p-4 sm:p-5 rounded-3xl border border-ocean-800/80 hover:border-cyanGlow/40 transition-all space-y-4 shadow-lg group"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-ocean-800/60">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono font-bold text-xs text-cyanGlow bg-ocean-900 px-2.5 py-1 rounded-xl border border-ocean-700">
                      #{req.public_request_id}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(req.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  {getStatusBadge(req.status)}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  {/* Product Info */}
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={req.product_image}
                      alt=""
                      className="w-16 h-16 rounded-2xl object-cover border border-ocean-700 flex-shrink-0"
                    />
                    <div className="min-w-0 space-y-1">
                      <h3 className="font-bold text-white text-sm sm:text-base truncate group-hover:text-cyanGlow transition-colors">
                        {req.product_title}
                      </h3>
                      <p className="text-xs text-slate-400">
                        Breeder: <strong className="text-slate-200">{req.seller_name}</strong>
                      </p>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-white">
                          {req.quantity} {UNIT_TYPE_LABELS[req.unit_type] || req.unit_type}
                        </span>
                        <span className="text-slate-500">•</span>
                        <span className="font-mono font-extrabold text-cyanGlow">
                          ₹{(req.quantity * req.price_at_request).toLocaleString('en-IN')}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          (@ ₹{req.price_at_request.toLocaleString('en-IN')})
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-auto flex-shrink-0 pt-2 sm:pt-0">
                    {req.status === 'ACCEPTED' && (
                      <a
                        href={`https://wa.me/91${req.seller_phone || '9880000002'}?text=${encodeURIComponent(
                          `Hi! I am following up on accepted purchase request #${req.public_request_id} for "${req.product_title}".`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md"
                      >
                        <MessageCircle className="w-4 h-4 fill-current" />
                        <span className="hidden sm:inline">WhatsApp</span>
                      </a>
                    )}

                    <Link
                      to={`/account/requests/${req.id}`}
                      className="px-4 py-2.5 rounded-xl bg-ocean-850 hover:bg-ocean-800 text-slate-200 hover:text-white border border-ocean-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <span>View Details</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {req.seller_response_note && (
                  <div className="p-3 rounded-2xl bg-ocean-900/60 border border-ocean-800 text-xs text-slate-300">
                    <strong className="text-cyanGlow block text-[11px] mb-0.5">Breeder Note:</strong>
                    "{req.seller_response_note}"
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="p-8 sm:p-12 rounded-3xl glass-panel border border-ocean-800 text-center space-y-4 py-16">
            <div className="w-14 h-14 rounded-3xl bg-ocean-900 border border-ocean-700 text-slate-400 flex items-center justify-center mx-auto text-2xl">
              🐟
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white">No Purchase Requests Found</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                {selectedStatus !== 'ALL'
                  ? `You have no purchase requests matching "${selectedStatus}".`
                  : "You haven't sent any direct purchase requests to coastal breeders yet."}
              </p>
            </div>
            <div className="pt-2">
              <Link
                to="/search"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-aqua-500 text-ocean-950 text-xs font-bold shadow-glow-cyan"
              >
                <span>Browse Live Stock in Kudla</span>
              </Link>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
