import React, { useState, useEffect } from 'react';
import { MonetizationNav } from '../../../components/admin/monetization/MonetizationNav';
import { dbService } from '../../../services/dbService';
import { monetizationService } from '../../../services/monetizationService';
import { PromotionRecord } from '../../../types/monetization';
import {
  PlayCircle,
  PauseCircle,
  Clock,
  Eye,
  MousePointer,
  ShoppingBag,
  X,
} from 'lucide-react';

export const MonetizationActivePage: React.FC = () => {
  const [activePromotions, setActivePromotions] = useState<PromotionRecord[]>([]);
  const [pausedPromotions, setPausedPromotions] = useState<PromotionRecord[]>([]);
  const [actionPromo, setActionPromo] = useState<PromotionRecord | null>(null);
  const [actionType, setActionType] = useState<'PAUSE' | 'RESUME' | 'EXPIRE' | 'PRIORITY' | null>(null);
  const [actionReason, setActionReason] = useState<string>('');
  const [newPriority, setNewPriority] = useState<number>(5);

  const loadData = () => {
    const all = dbService.getPromotions();
    setActivePromotions(all.filter((p) => p.status === 'ACTIVE'));
    setPausedPromotions(all.filter((p) => p.status === 'PAUSED'));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleActionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionPromo || !actionType) return;

    if (actionType === 'PAUSE') {
      dbService.pausePromotion(actionPromo.id, actionReason.trim() || 'Admin moderation action', 'Admin');
    } else if (actionType === 'RESUME') {
      dbService.resumePromotion(actionPromo.id, 'Admin');
    } else if (actionType === 'EXPIRE') {
      dbService.expirePromotion(actionPromo.id, 'Admin');
    } else if (actionType === 'PRIORITY') {
      dbService.updatePromotion(actionPromo.id, { priority: newPriority }, 'Admin', `Priority set to ${newPriority}`);
    }

    setActionPromo(null);
    setActionType(null);
    setActionReason('');
    loadData();
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 pb-16">
      <MonetizationNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-ocean-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-widest font-bold text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                Live Placements
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Active Campaigns ({activePromotions.length})
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Manage live sponsored listings, adjust priority rotation, and pause or expire active placements.
            </p>
          </div>
        </div>

        {/* Active Grid */}
        <div className="space-y-4">
          {activePromotions.length === 0 ? (
            <div className="p-12 rounded-3xl glass-panel border border-ocean-800 text-center space-y-2">
              <PlayCircle className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-sm text-slate-400">No active campaigns running right now.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {activePromotions.map((p) => {
                const perf = monetizationService.getCampaignPerformance(p.id);
                return (
                  <div
                    key={p.id}
                    className="p-5 rounded-2xl glass-panel-glow border border-emerald-500/30 bg-ocean-900/40 space-y-4 shadow-xl"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500 text-ocean-950">
                            {p.promotion_type}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">Priority #{p.priority}</span>
                        </div>
                        <h3 className="text-base font-bold text-white mt-1.5">
                          {p.listing_title || 'Breeder Profile Spotlight'}
                        </h3>
                        <p className="text-xs text-slate-300">
                          Seller: <strong>{p.seller_business_name || p.seller_name}</strong> • {p.taluk}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-500/30">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        LIVE
                      </span>
                    </div>

                    {/* Performance metrics */}
                    <div className="grid grid-cols-4 gap-2 p-3 rounded-xl bg-ocean-950 border border-ocean-800 text-center">
                      <div>
                        <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                          <Eye className="w-3 h-3 text-cyanGlow" /> Views
                        </p>
                        <p className="text-sm font-bold text-white font-mono mt-0.5">{perf.impressions}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                          <MousePointer className="w-3 h-3 text-emerald-400" /> Clicks
                        </p>
                        <p className="text-sm font-bold text-white font-mono mt-0.5">{perf.clicks}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400">CTR</p>
                        <p className="text-sm font-bold text-cyanGlow font-mono mt-0.5">{perf.ctr}%</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                          <ShoppingBag className="w-3 h-3 text-amber-400" /> Leads
                        </p>
                        <p className="text-sm font-bold text-amber-400 font-mono mt-0.5">
                          {perf.purchase_requests + perf.whatsapp_clicks}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-ocean-800">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        Ends: {p.end_at ? new Date(p.end_at).toLocaleDateString() : 'N/A'}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setActionPromo(p);
                            setActionType('PRIORITY');
                            setNewPriority(p.priority || 5);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-ocean-800 hover:bg-ocean-750 text-slate-300 text-xs font-semibold"
                        >
                          Priority
                        </button>
                        <button
                          onClick={() => {
                            setActionPromo(p);
                            setActionType('PAUSE');
                            setActionReason('');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-amber-950/80 hover:bg-amber-900 text-amber-300 border border-amber-500/30 text-xs font-semibold"
                        >
                          Pause
                        </button>
                        <button
                          onClick={() => {
                            setActionPromo(p);
                            setActionType('EXPIRE');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-500/30 text-xs font-semibold"
                        >
                          Expire
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Paused Campaigns Section */}
        {pausedPromotions.length > 0 && (
          <div className="space-y-4 pt-6 border-t border-ocean-800">
            <h2 className="text-base font-bold text-slate-300 font-heading flex items-center gap-2">
              <PauseCircle className="w-4 h-4 text-amber-400" />
              <span>Paused Campaigns ({pausedPromotions.length})</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pausedPromotions.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-2xl glass-panel border border-amber-500/30 bg-ocean-950/60 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <span className="font-bold text-white">{p.listing_title || p.promotion_type}</span>
                    <p className="text-[11px] text-slate-400">
                      Seller: {p.seller_business_name || p.seller_name} • Reason: {p.paused_reason || 'Manual Pause'}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setActionPromo(p);
                      setActionType('RESUME');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-ocean-950 font-bold"
                  >
                    Resume
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Action Dialog Modal */}
      {actionPromo && actionType && (
        <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl glass-panel-glow border border-ocean-700 bg-ocean-900 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-ocean-800 pb-2">
              <h3 className="text-base font-bold text-white font-heading">
                {actionType === 'PAUSE'
                  ? 'Pause Promotion Campaign'
                  : actionType === 'RESUME'
                  ? 'Resume Promotion Campaign'
                  : actionType === 'EXPIRE'
                  ? 'Expire Promotion Campaign'
                  : 'Adjust Promotion Priority'}
              </h3>
              <button
                onClick={() => {
                  setActionPromo(null);
                  setActionType(null);
                }}
                className="p-1 rounded-lg hover:bg-ocean-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleActionSubmit} className="space-y-4 text-xs">
              <p className="text-slate-300">
                Target: <strong>{actionPromo.listing_title || actionPromo.promotion_type}</strong> (ID: {actionPromo.id})
              </p>

              {actionType === 'PRIORITY' ? (
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Priority Ranking (1 = Highest, 10 = Lowest)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={newPriority}
                    onChange={(e) => setNewPriority(Number(e.target.value))}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white font-mono"
                  />
                </div>
              ) : actionType === 'PAUSE' ? (
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Reason for Pausing *</label>
                  <textarea
                    value={actionReason}
                    onChange={(e) => setActionReason(e.target.value)}
                    required
                    rows={3}
                    placeholder="e.g. Listing out of stock temporarily or seller requested hold."
                    className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white"
                  />
                </div>
              ) : (
                <p className="text-slate-400 text-xs">
                  {actionType === 'RESUME'
                    ? 'This campaign will return to active status and resume appearing in public slots.'
                    : 'This campaign will be immediately marked EXPIRED and removed from public slots.'}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-ocean-800">
                <button
                  type="button"
                  onClick={() => {
                    setActionPromo(null);
                    setActionType(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-ocean-800 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition-all"
                >
                  Confirm Action
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
