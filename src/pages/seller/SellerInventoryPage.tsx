import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { UNIT_TYPE_LABELS } from '../../types/listing';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Plus,
  Minus,
  Search,
  ArrowLeft,
} from 'lucide-react';

export const SellerInventoryPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const listings = useMemo(() => {
    return user ? dbService.getListingsBySeller(user.id) : [];
  }, [user, refreshKey]);

  const filtered = useMemo(() => {
    return listings.filter((item) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return item.title.toLowerCase().includes(q) || (item.strain && item.strain.toLowerCase().includes(q));
    });
  }, [listings, searchQuery]);

  const stats = useMemo(() => {
    return {
      inStock: listings.filter((l) => l.stock_quantity > 3).length,
      lowStock: listings.filter((l) => l.stock_quantity > 0 && l.stock_quantity <= 3).length,
      outOfStock: listings.filter((l) => l.stock_quantity === 0).length,
      totalUnits: listings.reduce((acc, l) => acc + l.stock_quantity, 0),
    };
  }, [listings]);

  const handleUpdate = (id: string, delta: number) => {
    const item = listings.find((l) => l.id === id);
    if (!item) return;
    const newQty = Math.max(0, item.stock_quantity + delta);
    dbService.updateListingStock(id, newQty);
    setRefreshKey((k) => k + 1);
    showToast({
      type: 'info',
      title: 'Stock Updated',
      message: `${item.title} quantity set to ${newQty}.`,
    });
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-8 px-3 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-ocean-800">
          <div className="flex items-center gap-3">
            <Link
              to="/seller/dashboard"
              className="p-2 rounded-xl bg-ocean-900 hover:bg-ocean-850 text-slate-300 border border-ocean-800"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
                Stock & Inventory Manager
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Monitor and adjust live stock counts in real time across all active species
              </p>
            </div>
          </div>

          <Link
            to="/seller/listings/new"
            className="px-5 py-2.5 rounded-xl bg-aqua-500 text-ocean-950 font-bold text-xs shadow-glow-cyan flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Stock Item</span>
          </Link>
        </div>

        {/* KPI Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="glass-panel p-4 rounded-2xl border border-ocean-700/80 space-y-1">
            <span className="text-[11px] text-slate-400 font-semibold block">Total In Stock</span>
            <span className="text-xl sm:text-2xl font-extrabold text-emerald-400 font-mono">
              {stats.inStock}
            </span>
          </div>

          <div className="glass-panel p-4 rounded-2xl border border-ocean-700/80 space-y-1">
            <span className="text-[11px] text-slate-400 font-semibold block">Low Stock (&le; 3 left)</span>
            <span className="text-xl sm:text-2xl font-extrabold text-amber-400 font-mono">
              {stats.lowStock}
            </span>
          </div>

          <div className="glass-panel p-4 rounded-2xl border border-ocean-700/80 space-y-1">
            <span className="text-[11px] text-slate-400 font-semibold block">Out of Stock</span>
            <span className="text-xl sm:text-2xl font-extrabold text-rose-400 font-mono">
              {stats.outOfStock}
            </span>
          </div>

          <div className="glass-panel p-4 rounded-2xl border border-ocean-700/80 space-y-1">
            <span className="text-[11px] text-slate-400 font-semibold block">Total Live Units</span>
            <span className="text-xl sm:text-2xl font-extrabold text-cyanGlow font-mono">
              {stats.totalUnits}
            </span>
          </div>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search stock by title or variety..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl glass-input"
          />
        </div>

        {/* Inventory List */}
        <div className="glass-panel rounded-3xl border border-ocean-700/80 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-ocean-900/90 text-[10px] uppercase font-bold text-slate-400 border-b border-ocean-800">
                <tr>
                  <th className="py-3 px-4">Item</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Status Indicator</th>
                  <th className="py-3 px-4 text-center">Current Quantity</th>
                  <th className="py-3 px-4 text-right">Quick Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ocean-800/60">
                {filtered.map((item) => {
                  const isZero = item.stock_quantity === 0;
                  const isLow = item.stock_quantity > 0 && item.stock_quantity <= 3;
                  return (
                    <tr key={item.id} className="hover:bg-ocean-900/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.images?.[0] || '/assets/other ornamental fishes.jpg'}
                            alt=""
                            className="w-10 h-10 rounded-xl object-cover bg-ocean-900 border border-ocean-800 flex-shrink-0"
                          />
                          <div>
                            <span className="font-bold text-white block truncate">{item.title}</span>
                            <span className="text-[10px] text-slate-400">
                              {UNIT_TYPE_LABELS[item.unit_type] || item.unit_type}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono font-semibold text-white">
                        ₹{item.selling_price}
                      </td>

                      <td className="py-3.5 px-4">
                        {isZero ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-400">
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Out of Stock</span>
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400 animate-pulse">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Low Stock</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>In Stock</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-center font-mono font-bold text-sm text-white">
                        {item.stock_quantity}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleUpdate(item.id, -5)}
                            className="px-2 py-1 rounded bg-ocean-900 hover:bg-ocean-800 text-slate-400 text-[10px] font-bold border border-ocean-700"
                            title="Minus 5"
                          >
                            -5
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdate(item.id, -1)}
                            className="w-7 h-7 rounded-lg bg-ocean-900 hover:bg-ocean-800 text-white font-bold flex items-center justify-center border border-ocean-700"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdate(item.id, 1)}
                            className="w-7 h-7 rounded-lg bg-ocean-900 hover:bg-ocean-800 text-cyanGlow font-bold flex items-center justify-center border border-ocean-700"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdate(item.id, 5)}
                            className="px-2 py-1 rounded bg-ocean-900 hover:bg-ocean-800 text-cyanGlow text-[10px] font-bold border border-ocean-700"
                            title="Plus 5"
                          >
                            +5
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
