import React from 'react';
import { OpportunityRecord } from '../../../types/opportunity';
import { X, Scale } from 'lucide-react';

interface Props {
  oppA: OpportunityRecord;
  oppB: OpportunityRecord;
  onClose: () => void;
}

export const OpportunityComparatorModal: React.FC<Props> = ({ oppA, oppB, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ocean-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-ocean-900 border border-ocean-700/80 rounded-3xl p-6 max-w-4xl w-full space-y-6 shadow-2xl overflow-y-auto max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ocean-800 pb-3">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-cyanGlow" />
            <h2 className="text-lg font-bold text-white font-heading">
              Side-by-Side Opportunity Comparator
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-xl text-slate-400 hover:text-white hover:bg-ocean-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Comparison Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Opportunity A */}
          <div className="p-5 rounded-2xl bg-ocean-950 border border-ocean-800 space-y-4">
            <div>
              <span className="text-[10px] font-bold text-cyanGlow uppercase px-2 py-0.5 rounded bg-ocean-900 border border-ocean-700">
                Option A: {oppA.opportunity_type}
              </span>
              <h3 className="text-base font-bold text-white mt-1 font-heading">{oppA.entity_name}</h3>
              <p className="text-xs text-slate-400">{oppA.taluk || 'Dakshina Kannada'} • {oppA.category_name}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-ocean-900/60 border border-ocean-800 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold">Opportunity Score</p>
                <p className="text-2xl font-black text-amber-300 font-heading">{oppA.opportunity_score}/100</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                  {oppA.confidence_level}
                </span>
                <p className="text-[10px] text-slate-400 mt-1">Sample N = {oppA.sample_size}</p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex justify-between py-1 border-b border-ocean-900">
                <span className="text-slate-400">Demand Signals</span>
                <span className="font-bold text-white">{oppA.demand_signals.totalDemandSignals}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-ocean-900">
                <span className="text-slate-400">Purchase Requests</span>
                <span className="font-bold text-cyanGlow">{oppA.demand_signals.purchaseRequestsCount}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-ocean-900">
                <span className="text-slate-400">Active Sellers</span>
                <span className="font-bold text-white">{oppA.supply_signals.activeSellersCount}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-ocean-900">
                <span className="text-slate-400">Active Listings</span>
                <span className="font-bold text-white">{oppA.supply_signals.activeListingsCount}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-ocean-900">
                <span className="text-slate-400">Median Observed Price</span>
                <span className="font-bold text-emerald-400">₹{oppA.price_signals.medianObservedPrice || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-ocean-900">
                <span className="text-slate-400">Trend Direction</span>
                <span className="font-bold text-purple-400">{oppA.trend_signals.direction}</span>
              </div>
            </div>
          </div>

          {/* Opportunity B */}
          <div className="p-5 rounded-2xl bg-ocean-950 border border-ocean-800 space-y-4">
            <div>
              <span className="text-[10px] font-bold text-cyanGlow uppercase px-2 py-0.5 rounded bg-ocean-900 border border-ocean-700">
                Option B: {oppB.opportunity_type}
              </span>
              <h3 className="text-base font-bold text-white mt-1 font-heading">{oppB.entity_name}</h3>
              <p className="text-xs text-slate-400">{oppB.taluk || 'Dakshina Kannada'} • {oppB.category_name}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-ocean-900/60 border border-ocean-800 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold">Opportunity Score</p>
                <p className="text-2xl font-black text-amber-300 font-heading">{oppB.opportunity_score}/100</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                  {oppB.confidence_level}
                </span>
                <p className="text-[10px] text-slate-400 mt-1">Sample N = {oppB.sample_size}</p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex justify-between py-1 border-b border-ocean-900">
                <span className="text-slate-400">Demand Signals</span>
                <span className="font-bold text-white">{oppB.demand_signals.totalDemandSignals}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-ocean-900">
                <span className="text-slate-400">Purchase Requests</span>
                <span className="font-bold text-cyanGlow">{oppB.demand_signals.purchaseRequestsCount}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-ocean-900">
                <span className="text-slate-400">Active Sellers</span>
                <span className="font-bold text-white">{oppB.supply_signals.activeSellersCount}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-ocean-900">
                <span className="text-slate-400">Active Listings</span>
                <span className="font-bold text-white">{oppB.supply_signals.activeListingsCount}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-ocean-900">
                <span className="text-slate-400">Median Observed Price</span>
                <span className="font-bold text-emerald-400">₹{oppB.price_signals.medianObservedPrice || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-ocean-900">
                <span className="text-slate-400">Trend Direction</span>
                <span className="font-bold text-purple-400">{oppB.trend_signals.direction}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-ocean-800 text-white font-bold text-xs hover:bg-ocean-700 transition-colors"
        >
          Close Comparator
        </button>
      </div>
    </div>
  );
};
