import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { OpportunityRecord, OpportunityStatus } from '../../../types/opportunity';
import { dbService } from '../../../services/dbService';
import { OpportunityScoreModal } from './OpportunityScoreModal';
import {
  Bookmark,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  Store,
  Scale,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface Props {
  opportunity: OpportunityRecord;
  onUpdate?: () => void;
  onCompare?: (opp: OpportunityRecord) => void;
  rank?: number;
}

export const OpportunityCard: React.FC<Props> = ({
  opportunity,
  onUpdate,
  onCompare,
  rank,
}) => {
  const [showScoreModal, setShowScoreModal] = useState(false);
  const [showLimitations, setShowLimitations] = useState(false);
  const [status, setStatus] = useState<OpportunityStatus>(opportunity.status);
  const [isWatched, setIsWatched] = useState<boolean>(opportunity.is_watched);

  const handleStatusChange = (newStatus: OpportunityStatus) => {
    setStatus(newStatus);
    dbService.updateOpportunityStatus(opportunity.id, newStatus);
    if (onUpdate) onUpdate();
  };

  const handleToggleWatch = () => {
    const updated = dbService.toggleOpportunityWatch(opportunity.id);
    if (updated) {
      setIsWatched(updated.is_watched);
      setStatus(updated.status);
      if (onUpdate) onUpdate();
    }
  };

  const d = opportunity.demand_signals;
  const s = opportunity.supply_signals;
  const p = opportunity.price_signals;

  return (
    <>
      <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl hover:border-cyan-500/40 transition-all">
        {/* Card Header: Rank, Type, Entity, and Watch Button */}
        <div className="flex items-start justify-between gap-3 border-b border-ocean-800/60 pb-3.5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              {rank !== undefined && (
                <span className="font-mono font-bold text-xs text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
                  #{rank}
                </span>
              )}
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-ocean-800 text-cyanGlow border border-ocean-700">
                {opportunity.opportunity_type}
              </span>
              {opportunity.taluk && (
                <span className="text-[10px] font-bold text-slate-300 bg-ocean-950 px-2 py-0.5 rounded border border-ocean-800">
                  {opportunity.taluk} ({opportunity.district || 'DK'})
                </span>
              )}
              {opportunity.category_name && (
                <span className="text-[10px] text-slate-400">
                  • {opportunity.category_name}
                </span>
              )}
            </div>

            <Link
              to={`/admin/opportunities/${opportunity.id}`}
              className="text-base font-bold text-white hover:text-cyanGlow transition-colors block font-heading"
            >
              {opportunity.entity_name}
            </Link>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {onCompare && (
              <button
                onClick={() => onCompare(opportunity)}
                className="p-1.5 rounded-xl bg-ocean-900 text-slate-400 hover:text-white hover:bg-ocean-800 transition-colors"
                title="Compare with another opportunity"
              >
                <Scale className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={handleToggleWatch}
              className={`p-1.5 rounded-xl transition-all border ${
                isWatched
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-glow-amber'
                  : 'bg-ocean-900 text-slate-400 hover:text-white border-ocean-700'
              }`}
              title={isWatched ? 'Remove from Watchlist' : 'Add to Watchlist'}
            >
              <Bookmark className={`w-4 h-4 ${isWatched ? 'fill-amber-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* Score, Confidence & Quick Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Opportunity Score Block */}
          <div className="p-3.5 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Opportunity Score
              </span>
              <button
                onClick={() => setShowScoreModal(true)}
                className="text-[10px] text-cyanGlow hover:underline flex items-center gap-0.5"
                title="Inspect component weight calculations"
              >
                <span>Explain</span>
                <HelpCircle className="w-3 h-3" />
              </button>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-amber-300 font-heading">
                {opportunity.opportunity_score}
              </span>
              <span className="text-xs font-semibold text-slate-500">/ 100</span>
            </div>
            <div className="w-full h-1.5 bg-ocean-900 rounded-full overflow-hidden">
              <div
                style={{ width: `${Math.max(5, opportunity.opportunity_score)}%` }}
                className="h-full bg-gradient-to-r from-amber-500 to-cyanGlow rounded-full"
              />
            </div>
          </div>

          {/* Confidence Tier & Sample Size */}
          <div className="p-3.5 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Confidence & Sample
            </span>
            <div>
              <span
                className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                  opportunity.confidence_level === 'HIGH'
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    : opportunity.confidence_level === 'MEDIUM'
                    ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                    : 'bg-amber-950 text-amber-300 border border-amber-800'
                }`}
              >
                {opportunity.confidence_level}
              </span>
            </div>
            <p className="text-[11px] text-slate-300 font-mono">
              Sample N = <strong className="text-white">{opportunity.sample_size}</strong> signals
            </p>
          </div>

          {/* Supply & Seller Density */}
          <div className="p-3.5 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Active Supply
            </span>
            <div className="text-xs text-white font-bold flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-cyanGlow" />
              <span>
                {s.activeSellersCount === 0 ? (
                  <span className="text-rose-400 font-bold">0 Sellers (Deficit)</span>
                ) : (
                  `${s.activeSellersCount} Seller(s) • ${s.activeListingsCount} Listing(s)`
                )}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              {p.medianObservedPrice ? `Median Price: ₹${p.medianObservedPrice}` : 'Price Data Limited'}
            </p>
          </div>
        </div>

        {/* Evidence & Why it surfaced */}
        <div className="p-3.5 rounded-2xl bg-ocean-950/90 border border-ocean-800/90 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Why this surfaced as a potential opportunity:</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed font-medium">
            {opportunity.evidence_summary}
          </p>

          {/* Micro metrics pill row */}
          <div className="flex items-center gap-2 flex-wrap pt-1 text-[11px] text-slate-400">
            <span>Views: <strong className="text-slate-200">{d.viewsCount}</strong></span>
            <span>•</span>
            <span>Purchase Reqs: <strong className="text-cyanGlow">{d.purchaseRequestsCount}</strong></span>
            <span>•</span>
            <span>Restock Alerts: <strong className="text-amber-400">{d.availabilityRequestsCount}</strong></span>
            <span>•</span>
            <span>Demand Broadcasts: <strong className="text-purple-400">{d.demandRequestsCount}</strong></span>
          </div>
        </div>

        {/* Limitations & Caveats Accordion */}
        <div className="border-t border-ocean-800/80 pt-3">
          <button
            onClick={() => setShowLimitations(!showLimitations)}
            className="w-full flex items-center justify-between text-xs text-slate-400 hover:text-slate-200 transition-colors"
          >
            <div className="flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>What could make this misleading? ({opportunity.limitations.length} caveats)</span>
            </div>
            {showLimitations ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showLimitations && (
            <div className="mt-2.5 p-3 rounded-xl bg-ocean-950/70 border border-amber-900/30 space-y-1.5 text-[11px] text-slate-400 animate-fade-in">
              <ul className="list-disc list-inside space-y-1">
                {opportunity.limitations.map((lim, i) => (
                  <li key={i}>{lim}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Card Footer: Status Selector and Deep Dive Link */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-ocean-800/60">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400 font-bold uppercase">Status:</span>
            <select
              value={status}
              onChange={(e) => handleStatusChange(e.target.value as OpportunityStatus)}
              className={`text-[11px] font-bold rounded-lg px-2.5 py-1 bg-ocean-900 border focus:outline-none ${
                status === 'VALIDATED'
                  ? 'text-emerald-300 border-emerald-700 bg-emerald-950/40'
                  : status === 'INVESTIGATING'
                  ? 'text-cyanGlow border-cyan-700 bg-cyan-950/40'
                  : status === 'WATCHING'
                  ? 'text-amber-300 border-amber-700 bg-amber-950/40'
                  : status === 'DISMISSED'
                  ? 'text-slate-500 border-slate-700 bg-slate-900/40'
                  : 'text-slate-300 border-ocean-700'
              }`}
            >
              <option value="NEW">New</option>
              <option value="WATCHING">Watching</option>
              <option value="INVESTIGATING">Investigating</option>
              <option value="VALIDATED">Validated</option>
              <option value="DISMISSED">Dismissed</option>
            </select>
          </div>

          <Link
            to={`/admin/opportunities/${opportunity.id}`}
            className="text-xs text-cyanGlow hover:underline flex items-center gap-1 font-semibold"
          >
            <span>Full Evidence Detail</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Modal Trigger */}
      {showScoreModal && (
        <OpportunityScoreModal
          opportunity={opportunity}
          onClose={() => setShowScoreModal(false)}
        />
      )}
    </>
  );
};
