import React from 'react';
import { OpportunityNav } from '../../../components/admin/opportunities/OpportunityNav';
import { BookOpen, ShieldCheck, CheckCircle2, AlertTriangle, Info, Sliders, Scale } from 'lucide-react';

export const OpportunityMethodologyPage: React.FC = () => {
  return (
    <div className="space-y-6 pb-16">
      {/* Title */}
      <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 shadow-xl space-y-1">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-amber-400" />
          <h1 className="text-xl font-bold text-white font-heading">
            Opportunity Intelligence Engine — Methodology & Data Governance
          </h1>
        </div>
        <p className="text-xs text-slate-400">
          Complete mathematical formulation, normalization standards, confidence thresholds, and commercial limitations for Phase 7 decision support.
        </p>
      </div>

      <OpportunityNav />

      {/* 1. Core Principles */}
      <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-cyanGlow" />
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            1. Decision Support Architecture Principles
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300">
          <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-2">
            <h3 className="font-bold text-amber-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-amber-400" />
              <span>Evidence-Based Signals</span>
            </h3>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Every score is computed deterministically from real, stored telemetry events and marketplace listings. No synthetic trends, fabricated scores, or arbitrary black-box AI outputs.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-2">
            <h3 className="font-bold text-cyanGlow flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-cyanGlow" />
              <span>Score vs Confidence Separation</span>
            </h3>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              An opportunity can present a high Opportunity Score (e.g. 84/100) alongside LOW confidence if sample size $N$ or unique user count is small. Confidence measures observation reliability, not score magnitude.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-2">
            <h3 className="font-bold text-rose-300 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>No Profit Guarantees</span>
            </h3>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              The engine measures <em>observed attention relative to current local supply</em>. It does not predict net profit, mortality rates, feed expenses, or guaranteed commercial turnover.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Mathematical Scoring Formulas */}
      <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
        <div className="flex items-center gap-2">
          <Sliders className="w-5 h-5 text-amber-400" />
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            2. Scoring Components & Normalized Weight Formulas
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-ocean-900/90 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-ocean-800">
              <tr>
                <th className="py-3 px-4">Component</th>
                <th className="py-3 px-4">Default Weight</th>
                <th className="py-3 px-4">Signals & Normalized Formula</th>
                <th className="py-3 px-4">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ocean-800/60">
              <tr>
                <td className="py-3 px-4 font-bold text-cyanGlow">Demand Strength</td>
                <td className="py-3 px-4 font-mono font-bold text-white">25%</td>
                <td className="py-3 px-4 font-mono text-[11px] text-slate-300">
                  (Searches + 2*Views + 3*Wishlists + 4*Carts) / MaxNorm * 25
                </td>
                <td className="py-3 px-4 text-slate-400">Measures discovery interest and product engagement.</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-amber-300">Supply Scarcity</td>
                <td className="py-3 px-4 font-mono font-bold text-white">20%</td>
                <td className="py-3 px-4 font-mono text-[11px] text-slate-300">
                  0 Sellers &rarr; 100%, 1 Seller &rarr; 85%, 2 Sellers &rarr; 65%, &ge;5 &rarr; 15%
                </td>
                <td className="py-3 px-4 text-slate-400">Identifies local monopoly risks and shortage deficits.</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-emerald-400">Purchase Intent</td>
                <td className="py-3 px-4 font-mono font-bold text-white">20%</td>
                <td className="py-3 px-4 font-mono text-[11px] text-slate-300">
                  ((BuyNow + 2*PurchaseRequests) / Views) * 20
                </td>
                <td className="py-3 px-4 text-slate-400">Filters high-intent transactions from idle browsing.</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-purple-400">Unfulfilled Demand</td>
                <td className="py-3 px-4 font-mono font-bold text-white">15%</td>
                <td className="py-3 px-4 font-mono text-[11px] text-slate-300">
                  (ZeroResultSearches + RestockAlerts + DemandBroadcasts) * 15
                </td>
                <td className="py-3 px-4 text-slate-400">Direct unmet buyer inquiries with zero active stock.</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-rose-400">Trend Velocity</td>
                <td className="py-3 px-4 font-mono font-bold text-white">10%</td>
                <td className="py-3 px-4 font-mono text-[11px] text-slate-300">
                  Period-over-Period Growth Rate (T vs T-1, Gated N &ge; 10)
                </td>
                <td className="py-3 px-4 text-slate-400">Measures accelerating buyer interest over time.</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-blue-400">Price Opportunity</td>
                <td className="py-3 px-4 font-mono font-bold text-white">5%</td>
                <td className="py-3 px-4 font-mono text-[11px] text-slate-300">
                  Buyer Budget vs Observed Listing Price Delta
                </td>
                <td className="py-3 px-4 text-slate-400">Identifies affordable demand tiers and budget mismatches.</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-orange-400">Location Strength</td>
                <td className="py-3 px-4 font-mono font-bold text-white">5%</td>
                <td className="py-3 px-4 font-mono text-[11px] text-slate-300">
                  Purchase Requests per 100 Sessions in Target Taluk
                </td>
                <td className="py-3 px-4 text-slate-400">Evaluates local market efficiency without large-city bias.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Sample Size Gating & Confidence Rules */}
      <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
        <div className="flex items-center gap-2">
          <Info className="w-5 h-5 text-purple-400" />
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            3. Sample Size Thresholds & Confidence Tier Rules
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-1.5">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
              INSUFFICIENT (N &lt; 5)
            </span>
            <p className="text-slate-300 font-bold mt-1">Fewer than 5 Signals</p>
            <p className="text-[11px] text-slate-500">Too few observations to form reliable signal inferences.</p>
          </div>

          <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-1.5">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
              LOW (5 &le; N &lt; 20)
            </span>
            <p className="text-slate-300 font-bold mt-1">Early Emerging Signals</p>
            <p className="text-[11px] text-slate-500">Requires further monitoring before commercial commitment.</p>
          </div>

          <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-1.5">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
              MEDIUM (20 &le; N &lt; 50)
            </span>
            <p className="text-slate-300 font-bold mt-1">Observed Multi-Signal</p>
            <p className="text-[11px] text-slate-500">Consistent interest across unique users and intent channels.</p>
          </div>

          <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-1.5">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
              HIGH (N &ge; 50)
            </span>
            <p className="text-slate-300 font-bold mt-1">Robust Empirical Baseline</p>
            <p className="text-[11px] text-slate-500">High volume with confirmed buyer purchase request demand.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
