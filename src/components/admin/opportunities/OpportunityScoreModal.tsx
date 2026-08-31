import React from 'react';
import { OpportunityRecord } from '../../../types/opportunity';
import { opportunityEngineService } from '../../../services/opportunityEngineService';
import { X, Info } from 'lucide-react';

interface Props {
  opportunity: OpportunityRecord;
  onClose: () => void;
}

export const OpportunityScoreModal: React.FC<Props> = ({ opportunity, onClose }) => {
  const weights = opportunityEngineService.getSettings();
  const b = opportunity.score_breakdown;

  const components = [
    {
      name: 'Demand Strength',
      score: b.demandStrength,
      max: weights.demandWeight,
      desc: 'Normalized volume of searches, views, wishlists, and carts.',
      color: 'text-cyanGlow',
      barColor: 'bg-cyanGlow',
    },
    {
      name: 'Supply Scarcity',
      score: b.supplyScarcity,
      max: weights.supplyScarcityWeight,
      desc: 'Absence or low density of active verified sellers & approved listings.',
      color: 'text-amber-400',
      barColor: 'bg-amber-400',
    },
    {
      name: 'Purchase Intent',
      score: b.purchaseIntent,
      max: weights.purchaseIntentWeight,
      desc: 'Rate of high-commercial buy-now clicks and peer purchase requests.',
      color: 'text-emerald-400',
      barColor: 'bg-emerald-400',
    },
    {
      name: 'Unfulfilled Demand',
      score: b.unfulfilledDemand,
      max: weights.unfulfilledDemandWeight,
      desc: 'Zero-result search queries, restock alerts, and "I Want This" broadcasts.',
      color: 'text-purple-400',
      barColor: 'bg-purple-400',
    },
    {
      name: 'Trend Strength',
      score: b.trendStrength,
      max: weights.trendWeight,
      desc: 'Period-over-period growth velocity gated by minimum sample size.',
      color: 'text-rose-400',
      barColor: 'bg-rose-400',
    },
    {
      name: 'Price Opportunity',
      score: b.priceOpportunity,
      max: weights.priceWeight,
      desc: 'Affordable demand gaps and observed buyer budget mismatches.',
      color: 'text-blue-400',
      barColor: 'bg-blue-400',
    },
    {
      name: 'Location Strength',
      score: b.locationStrength,
      max: weights.locationWeight,
      desc: 'Normalized purchase intent efficiency per 100 sessions in target taluk.',
      color: 'text-orange-400',
      barColor: 'bg-orange-400',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ocean-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-ocean-900 border border-ocean-700/80 rounded-3xl p-6 max-w-lg w-full space-y-5 shadow-2xl overflow-y-auto max-h-[90vh]">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-ocean-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                Algorithm {opportunity.algorithm_version}
              </span>
              <span className="text-[10px] text-slate-400">Deterministic Computation</span>
            </div>
            <h2 className="text-base font-bold text-white mt-1">Score Breakdown: {opportunity.entity_name}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-xl text-slate-400 hover:text-white hover:bg-ocean-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Total Score Banner */}
        <div className="p-4 rounded-2xl bg-ocean-950/90 border border-ocean-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">Total Opportunity Score</p>
            <p className="text-2xl font-black text-amber-300 font-heading">
              {opportunity.opportunity_score} <span className="text-sm font-bold text-slate-500">/ 100 pts</span>
            </p>
          </div>
          <div className="text-right">
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                opportunity.confidence_level === 'HIGH'
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                  : opportunity.confidence_level === 'MEDIUM'
                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                  : 'bg-amber-950 text-amber-300 border border-amber-800'
              }`}
            >
              {opportunity.confidence_level} CONFIDENCE
            </span>
            <p className="text-[10px] text-slate-400 mt-1">Sample N = {opportunity.sample_size}</p>
          </div>
        </div>

        {/* Component Bars */}
        <div className="space-y-3">
          {components.map((c) => {
            const pct = Math.round((c.score / c.max) * 100);
            return (
              <div key={c.name} className="p-3 rounded-xl bg-ocean-950/60 border border-ocean-800/80 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white">{c.name}</span>
                  <span className={`font-mono font-bold ${c.color}`}>
                    {c.score} <span className="text-slate-500 font-normal">/ {c.max} pts</span>
                  </span>
                </div>
                <div className="w-full h-2 bg-ocean-900 rounded-full overflow-hidden border border-ocean-800">
                  <div style={{ width: `${Math.max(3, pct)}%` }} className={`h-full ${c.barColor} rounded-full`} />
                </div>
                <p className="text-[10px] text-slate-400">{c.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Disclaimer */}
        <div className="p-3 rounded-xl bg-ocean-950/80 border border-ocean-800 flex items-start gap-2.5 text-[11px] text-slate-400">
          <Info className="w-4 h-4 text-cyanGlow flex-shrink-0 mt-0.5" />
          <p>
            The Opportunity Score reflects observed platform attention and relative supply scarcity. It does not estimate profit margins, breeding survival rates, or sales guarantees.
          </p>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-ocean-800 text-white font-bold text-xs hover:bg-ocean-700 transition-colors"
        >
          Close Breakdown
        </button>
      </div>
    </div>
  );
};
