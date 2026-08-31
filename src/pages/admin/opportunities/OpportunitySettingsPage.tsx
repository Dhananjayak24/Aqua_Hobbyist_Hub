import React, { useState } from 'react';
import { dbService } from '../../../services/dbService';
import { opportunityEngineService } from '../../../services/opportunityEngineService';
import { ScoringWeightsConfig } from '../../../types/opportunity';
import { OpportunityNav } from '../../../components/admin/opportunities/OpportunityNav';
import { Settings, Save, AlertTriangle, ShieldCheck, History, Sliders } from 'lucide-react';

export const OpportunitySettingsPage: React.FC = () => {
  const currentSettings = dbService.getOpportunitySettings();
  const audits = dbService.getOpportunityWeightAudits();

  const [form, setForm] = useState<ScoringWeightsConfig>({ ...currentSettings });
  const [reason, setReason] = useState<string>('Tuning model component sensitivity');
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const currentSum =
    Number(form.demandWeight || 0) +
    Number(form.supplyScarcityWeight || 0) +
    Number(form.purchaseIntentWeight || 0) +
    Number(form.unfulfilledDemandWeight || 0) +
    Number(form.trendWeight || 0) +
    Number(form.priceWeight || 0) +
    Number(form.locationWeight || 0);

  const isValidSum = Math.round(currentSum) === 100;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidSum) {
      setSaveMessage({
        type: 'error',
        text: `Weights must sum to exactly 100%. Current total is ${currentSum}%.`,
      });
      return;
    }

    const res = opportunityEngineService.updateSettings(
      form,
      'Super Admin',
      reason.trim() || 'Manual configuration update'
    );

    if (res.success && res.settings) {
      setForm(res.settings);
      setSaveMessage({
        type: 'success',
        text: `Scoring configuration saved successfully! Created new Algorithm Version: ${res.settings.algorithmVersion}.`,
      });
    } else {
      setSaveMessage({
        type: 'error',
        text: res.error || 'Failed to update opportunity settings.',
      });
    }
  };

  const handleResetDefaults = () => {
    setForm({
      demandWeight: 25,
      supplyScarcityWeight: 20,
      purchaseIntentWeight: 20,
      unfulfilledDemandWeight: 15,
      trendWeight: 10,
      priceWeight: 5,
      locationWeight: 5,
      minScoreThreshold: 60,
      minSampleThreshold: 5,
      algorithmVersion: form.algorithmVersion,
      updatedAt: new Date().toISOString(),
      updatedBy: 'Default Reset',
    });
    setSaveMessage(null);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Title */}
      <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 shadow-xl space-y-1">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-amber-400" />
          <h1 className="text-xl font-bold text-white font-heading">
            Opportunity Scoring Engine Configuration & Weight Audits
          </h1>
        </div>
        <p className="text-xs text-slate-400">
          Configure transparent component weights and thresholds. Every modification produces an immutable algorithm version with full audit history.
        </p>
      </div>

      <OpportunityNav />

      {saveMessage && (
        <div
          className={`p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2 animate-fade-in ${
            saveMessage.type === 'success'
              ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
              : 'bg-rose-950/80 text-rose-300 border-rose-800'
          }`}
        >
          {saveMessage.type === 'success' ? (
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          )}
          <span>{saveMessage.text}</span>
        </div>
      )}

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Component Weights (2 Cols) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-5 shadow-xl">
          <div className="flex items-center justify-between border-b border-ocean-800 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyanGlow" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Scoring Component Weights (Must Sum to 100%)
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Current Total:</span>
              <span
                className={`font-mono font-bold text-sm px-2 py-0.5 rounded-lg border ${
                  isValidSum
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                    : 'bg-rose-950 text-rose-300 border-rose-800'
                }`}
              >
                {currentSum}%
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {/* Demand Weight */}
            <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-bold text-white">Demand Strength Weight</label>
                  <p className="text-[10px] text-slate-400">Searches, product page views, and wishlist adds.</p>
                </div>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={form.demandWeight}
                    onChange={(e) => setForm({ ...form, demandWeight: Number(e.target.value) })}
                    className="w-16 bg-ocean-900 border border-ocean-700 rounded-xl px-2.5 py-1 text-center text-xs text-white font-mono font-bold focus:outline-none focus:border-cyanGlow"
                  />
                  <span className="text-xs text-slate-400">%</span>
                </div>
              </div>
            </div>

            {/* Supply Scarcity Weight */}
            <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-bold text-white">Supply Scarcity Weight</label>
                  <p className="text-[10px] text-slate-400">Zero-seller deficits and single breeder dependency risks.</p>
                </div>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={form.supplyScarcityWeight}
                    onChange={(e) => setForm({ ...form, supplyScarcityWeight: Number(e.target.value) })}
                    className="w-16 bg-ocean-900 border border-ocean-700 rounded-xl px-2.5 py-1 text-center text-xs text-white font-mono font-bold focus:outline-none focus:border-cyanGlow"
                  />
                  <span className="text-xs text-slate-400">%</span>
                </div>
              </div>
            </div>

            {/* Purchase Intent Weight */}
            <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-bold text-white">Purchase Intent Weight</label>
                  <p className="text-[10px] text-slate-400">Direct Buy Now clicks and peer purchase request submissions.</p>
                </div>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={form.purchaseIntentWeight}
                    onChange={(e) => setForm({ ...form, purchaseIntentWeight: Number(e.target.value) })}
                    className="w-16 bg-ocean-900 border border-ocean-700 rounded-xl px-2.5 py-1 text-center text-xs text-white font-mono font-bold focus:outline-none focus:border-cyanGlow"
                  />
                  <span className="text-xs text-slate-400">%</span>
                </div>
              </div>
            </div>

            {/* Unfulfilled Demand Weight */}
            <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-bold text-white">Unfulfilled Demand Weight</label>
                  <p className="text-[10px] text-slate-400">Zero-result searches, restock alerts, and "I Want This" broadcasts.</p>
                </div>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={form.unfulfilledDemandWeight}
                    onChange={(e) => setForm({ ...form, unfulfilledDemandWeight: Number(e.target.value) })}
                    className="w-16 bg-ocean-900 border border-ocean-700 rounded-xl px-2.5 py-1 text-center text-xs text-white font-mono font-bold focus:outline-none focus:border-cyanGlow"
                  />
                  <span className="text-xs text-slate-400">%</span>
                </div>
              </div>
            </div>

            {/* Trend Weight */}
            <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-bold text-white">Trend Velocity Weight</label>
                  <p className="text-[10px] text-slate-400">Period-over-period growth with sample size volume gating.</p>
                </div>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={form.trendWeight}
                    onChange={(e) => setForm({ ...form, trendWeight: Number(e.target.value) })}
                    className="w-16 bg-ocean-900 border border-ocean-700 rounded-xl px-2.5 py-1 text-center text-xs text-white font-mono font-bold focus:outline-none focus:border-cyanGlow"
                  />
                  <span className="text-xs text-slate-400">%</span>
                </div>
              </div>
            </div>

            {/* Price Opportunity Weight */}
            <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-bold text-white">Price Opportunity Weight</label>
                  <p className="text-[10px] text-slate-400">Buyer budget mismatches and affordable demand band gaps.</p>
                </div>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={form.priceWeight}
                    onChange={(e) => setForm({ ...form, priceWeight: Number(e.target.value) })}
                    className="w-16 bg-ocean-900 border border-ocean-700 rounded-xl px-2.5 py-1 text-center text-xs text-white font-mono font-bold focus:outline-none focus:border-cyanGlow"
                  />
                  <span className="text-xs text-slate-400">%</span>
                </div>
              </div>
            </div>

            {/* Location Strength Weight */}
            <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-bold text-white">Location Strength Weight</label>
                  <p className="text-[10px] text-slate-400">Normalized purchase request rate per 100 sessions in coastal taluks.</p>
                </div>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={form.locationWeight}
                    onChange={(e) => setForm({ ...form, locationWeight: Number(e.target.value) })}
                    className="w-16 bg-ocean-900 border border-ocean-700 rounded-xl px-2.5 py-1 text-center text-xs text-white font-mono font-bold focus:outline-none focus:border-cyanGlow"
                  />
                  <span className="text-xs text-slate-400">%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Thresholds & Version Audit Log */}
        <div className="space-y-6">
          {/* Thresholds & Reason Box */}
          <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Thresholds & Audit Reason
            </h2>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Minimum Score Display Threshold
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={form.minScoreThreshold}
                  onChange={(e) => setForm({ ...form, minScoreThreshold: Number(e.target.value) })}
                  className="w-full bg-ocean-950 border border-ocean-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyanGlow"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Minimum Sample Size Threshold (N)
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={form.minSampleThreshold}
                  onChange={(e) => setForm({ ...form, minSampleThreshold: Number(e.target.value) })}
                  className="w-full bg-ocean-950 border border-ocean-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyanGlow"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Audit Reason for Modification
                </label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explain why weights or thresholds are being adjusted..."
                  className="w-full bg-ocean-950 border border-ocean-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyanGlow"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center gap-2">
              <button
                type="submit"
                disabled={!isValidSum}
                className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-ocean-950 font-bold text-xs shadow-glow-amber transition-all disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>Save New Algorithm Version</span>
              </button>
              <button
                type="button"
                onClick={handleResetDefaults}
                className="px-3 py-2.5 rounded-xl bg-ocean-900 text-slate-400 hover:text-white text-xs font-semibold"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Audit History Log */}
          <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-3 shadow-xl">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-cyanGlow" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Algorithm Version History ({audits.length})
              </h3>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {audits.length === 0 ? (
                <p className="text-[11px] text-slate-500 py-2 text-center">No previous weight audits recorded.</p>
              ) : (
                audits.map((a) => (
                  <div key={a.id} className="p-2.5 rounded-xl bg-ocean-950/80 border border-ocean-800 text-[11px] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-300 font-mono">{a.algorithmVersion}</span>
                      <span className="text-[10px] text-slate-400">{new Date(a.timestamp).toLocaleDateString('en-IN')}</span>
                    </div>
                    <p className="text-slate-300">{a.reason}</p>
                    <p className="text-[10px] text-slate-500">By {a.changedBy}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
