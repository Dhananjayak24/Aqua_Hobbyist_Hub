import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { realtimeService } from '../../services/realtimeService';
import { isSupabaseConfigured } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { UNIT_TYPE_LABELS } from '../../types/listing';
import {
  Plus,
  Edit,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Clock,
  Search,
  ExternalLink,
  Package,
  RefreshCw,
  Layers,
  Copy,
} from 'lucide-react';

export const SellerListingsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const validTabs = ['ALL', 'APPROVED', 'PENDING_REVIEW', 'DRAFT', 'REJECTED', 'OUT_OF_STOCK'];
  const tabParam = searchParams.get('tab');
  const initialTab = tabParam && validTabs.includes(tabParam) ? tabParam : 'ALL';

  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  useEffect(() => {
    if (tabParam && validTabs.includes(tabParam) && tabParam !== activeTab) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    if (tabId === 'ALL') {
      searchParams.delete('tab');
    } else {
      searchParams.set('tab', tabId);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const syncFromCloud = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    setIsSyncing(true);
    try {
      await dbService.syncWithSupabase();
      setRefreshKey((k) => k + 1);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  const userId = user?.id;

  useEffect(() => {
    const unsubDb = dbService.subscribe(() => setRefreshKey((k) => k + 1));
    syncFromCloud();

    if (!userId) return unsubDb;

    const unsubListings = realtimeService.subscribeToListingUpdates(userId, () => {
      syncFromCloud();
    });

    return () => {
      unsubDb();
      unsubListings();
    };
  }, [userId, syncFromCloud]);

  const rawListings = useMemo(() => {
    return userId ? dbService.getListingsBySeller(userId) : [];
  }, [userId, refreshKey]);

  const filteredListings = useMemo(() => {
    return rawListings.filter((item) => {
      // Tab filter
      if (activeTab !== 'ALL') {
        if (activeTab === 'OUT_OF_STOCK') {
          if (item.stock_quantity > 0 && item.status !== 'OUT_OF_STOCK') return false;
        } else if (activeTab === 'REJECTED') {
          if (item.status !== 'REJECTED' && item.status !== 'REQUEST_CHANGES') return false;
        } else if (item.status !== activeTab) {
          return false;
        }
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const text = `${item.title} ${item.strain || ''} ${item.brand || ''}`.toLowerCase();
        if (!text.includes(q)) return false;
      }

      return true;
    });
  }, [rawListings, activeTab, searchQuery]);

  const counts = useMemo(() => {
    return {
      all: rawListings.length,
      approved: rawListings.filter((l) => l.status === 'APPROVED' && l.stock_quantity > 0).length,
      pending: rawListings.filter((l) => l.status === 'PENDING_REVIEW').length,
      draft: rawListings.filter((l) => l.status === 'DRAFT').length,
      rejected: rawListings.filter((l) => l.status === 'REJECTED' || l.status === 'REQUEST_CHANGES').length,
      outOfStock: rawListings.filter((l) => l.status === 'OUT_OF_STOCK' || l.stock_quantity === 0).length,
    };
  }, [rawListings]);

  const handleStockUpdate = (listingId: string, delta: number) => {
    const listing = rawListings.find((l) => l.id === listingId);
    if (!listing) return;
    const newStock = Math.max(0, listing.stock_quantity + delta);
    dbService.updateListingStock(listingId, newStock);
    setRefreshKey((k) => k + 1);
    showToast({
      type: 'info',
      title: 'Stock Updated',
      message: `Stock updated to ${newStock} units.`,
    });
  };

  const handleDuplicate = async (listingId: string) => {
    const source = rawListings.find((l) => l.id === listingId);
    if (!source || !user) return;
    const now = new Date().toISOString();
    const cloned = {
      ...source,
      id: `lst_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      title: `${source.title} (Copy)`,
      status: 'DRAFT' as const,
      views_count: 0,
      created_at: now,
      updated_at: now,
    };
    const res = await dbService.saveListingAsync(cloned);
    if (res.success) {
      setRefreshKey((k) => k + 1);
      handleTabChange('DRAFT');
      showToast({
        type: 'success',
        title: 'Listing Duplicated',
        message: 'Saved a copy in Drafts. Tap Edit to adjust title, price, or photo.',
      });
    } else {
      showToast({
        type: 'error',
        title: 'Duplicate Failed',
        message: res.error || 'Could not duplicate listing.',
      });
    }
  };

  const handleDelete = (listingId: string) => {
    if (window.confirm('Are you sure you want to remove this listing?')) {
      dbService.deleteListing(listingId);
      setRefreshKey((k) => k + 1);
      showToast({
        type: 'success',
        title: 'Listing Removed',
        message: 'The listing has been permanently deleted.',
      });
    }
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-8 px-3 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-ocean-800">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-aqua-950/80 border border-aqua-500/30 text-cyanGlow text-xs font-bold mb-2">
              <Package className="w-3.5 h-3.5" />
              <span>Seller Inventory Control</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
              Manage Product Listings
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Create, edit, and track the status of your live ornamental fish and gear
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
            {isSupabaseConfigured() && (
              <button
                type="button"
                onClick={syncFromCloud}
                disabled={isSyncing}
                className="px-3.5 py-2.5 sm:py-3 rounded-2xl bg-ocean-900 hover:bg-ocean-800 border border-ocean-700 text-slate-200 hover:text-cyanGlow text-xs font-semibold flex items-center gap-1.5 transition-all disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-cyanGlow' : ''}`} />
                <span>{isSyncing ? 'Syncing...' : 'Sync'}</span>
              </button>
            )}
            <Link
              to="/seller/listings/bulk"
              className="px-4 py-2.5 sm:py-3 rounded-2xl bg-aqua-950/90 hover:bg-aqua-900 border border-aqua-500/50 text-cyanGlow font-bold text-xs flex items-center gap-1.5 transition-all flex-shrink-0"
            >
              <Layers className="w-4 h-4" />
              <span>Quick Bulk Add</span>
            </Link>
            <Link
              to="/seller/listings/new"
              className="px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-xs shadow-glow-cyan flex items-center gap-2 transition-all flex-shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Listing</span>
            </Link>
          </div>
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {[
            { id: 'ALL', label: 'All Items', count: counts.all },
            { id: 'APPROVED', label: 'Live / Approved', count: counts.approved },
            { id: 'PENDING_REVIEW', label: 'Pending Review', count: counts.pending },
            { id: 'DRAFT', label: 'Drafts', count: counts.draft },
            { id: 'REJECTED', label: 'Needs Changes / Rejected', count: counts.rejected },
            { id: 'OUT_OF_STOCK', label: 'Out of Stock', count: counts.outOfStock },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 border ${
                activeTab === tab.id
                  ? 'bg-aqua-500 text-ocean-950 border-aqua-400 shadow-glow-cyan/40'
                  : 'bg-ocean-900/80 hover:bg-ocean-850 text-slate-400 hover:text-white border-ocean-800'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                activeTab === tab.id ? 'bg-ocean-950 text-cyanGlow' : 'bg-ocean-800 text-slate-400'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search inside listings */}
        <div className="relative max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search your listings..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl glass-input"
          />
        </div>

        {/* Listings Table / Cards */}
        {filteredListings.length > 0 ? (
          <div className="glass-panel rounded-3xl border border-ocean-700/80 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-ocean-900/90 text-[10px] uppercase font-bold text-slate-400 border-b border-ocean-800">
                  <tr>
                    <th className="py-3 px-4">Product Details</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Stock</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ocean-800/60">
                  {filteredListings.map((item) => (
                    <tr key={item.id} className="hover:bg-ocean-900/40 transition-colors">
                      {/* Title & Thumbnail */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.images?.[0] || '/assets/other ornamental fishes.jpg'}
                            alt=""
                            className="w-12 h-12 rounded-xl object-cover bg-ocean-900 border border-ocean-800 flex-shrink-0"
                          />
                          <div className="space-y-0.5">
                            <Link
                              to={`/product/${item.id}`}
                              className="font-bold text-white hover:text-cyanGlow transition-colors line-clamp-1"
                            >
                              {item.title}
                            </Link>
                            <div className="flex items-center gap-2 text-[10px] text-slate-400">
                              <span>{UNIT_TYPE_LABELS[item.unit_type] || item.unit_type}</span>
                              {item.strain && <span>• {item.strain}</span>}
                              <span>• {item.locality || item.taluk}</span>
                            </div>
                            {item.admin_notes && (item.status === 'REJECTED' || item.status === 'REQUEST_CHANGES') && (
                              <p className="text-[10px] text-rose-300 bg-rose-950/60 p-1 rounded border border-rose-900 mt-1">
                                <strong>Admin Note:</strong> {item.admin_notes}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Price */}
                      <td className="py-3.5 px-4 whitespace-nowrap font-mono font-semibold text-white">
                        ₹{item.selling_price.toLocaleString('en-IN')}
                        {item.original_price && (
                          <span className="text-[10px] text-slate-500 line-through block">
                            ₹{item.original_price.toLocaleString('en-IN')}
                          </span>
                        )}
                      </td>

                      {/* Stock Quick Control */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleStockUpdate(item.id, -1)}
                            className="w-6 h-6 rounded-lg bg-ocean-900 hover:bg-ocean-800 border border-ocean-700 text-slate-300 font-bold flex items-center justify-center"
                          >
                            -
                          </button>
                          <span className="px-2 font-mono font-bold text-xs text-white min-w-[2rem] text-center">
                            {item.stock_quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleStockUpdate(item.id, 1)}
                            className="w-6 h-6 rounded-lg bg-ocean-900 hover:bg-ocean-800 border border-ocean-700 text-slate-300 font-bold flex items-center justify-center"
                          >
                            +
                          </button>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {item.status === 'APPROVED' && item.stock_quantity > 0 && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Approved & Live</span>
                          </span>
                        )}
                        {item.status === 'PENDING_REVIEW' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800">
                            <Clock className="w-3 h-3" />
                            <span>In Review</span>
                          </span>
                        )}
                        {item.status === 'DRAFT' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-900 text-slate-400 border border-slate-700">
                            <span>Draft</span>
                          </span>
                        )}
                        {(item.status === 'REJECTED' || item.status === 'REQUEST_CHANGES') && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800">
                            <AlertCircle className="w-3 h-3" />
                            <span>{item.status === 'REJECTED' ? 'Rejected' : 'Changes Needed'}</span>
                          </span>
                        )}
                        {(item.status === 'OUT_OF_STOCK' || item.stock_quantity === 0) && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-900 text-slate-400 border border-slate-700">
                            <span>Out of Stock</span>
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/product/${item.id}`}
                            className="p-1.5 rounded-lg bg-ocean-900 hover:bg-ocean-800 text-cyanGlow border border-ocean-700"
                            title="View Public Page"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                          <Link
                            to={`/seller/listings/edit/${item.id}`}
                            className="p-1.5 rounded-lg bg-ocean-900 hover:bg-ocean-800 text-slate-300 hover:text-white border border-ocean-700"
                            title="Edit Listing"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(item.id)}
                            className="p-1.5 rounded-lg bg-ocean-900 hover:bg-aqua-950 text-slate-300 hover:text-cyanGlow border border-ocean-700"
                            title="Duplicate as Draft"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            className="p-1.5 rounded-lg bg-ocean-900 hover:bg-rose-950 text-slate-400 hover:text-rose-400 border border-ocean-700"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="p-12 rounded-3xl glass-panel border border-ocean-700/80 text-center space-y-3 py-16">
            <Package className="w-10 h-10 text-cyanGlow mx-auto" />
            <h3 className="text-base font-bold text-white">No listings found in this tab</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              You do not have any listings matching this status filter.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
              <Link
                to="/seller/listings/bulk"
                className="px-4 py-2.5 rounded-xl bg-aqua-950 text-cyanGlow border border-aqua-500/40 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Quick Bulk Add</span>
              </Link>
              <Link
                to="/seller/listings/new"
                className="px-5 py-2.5 rounded-xl bg-aqua-500 text-ocean-950 text-xs font-bold shadow-glow-cyan"
              >
                + Create New Listing
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
