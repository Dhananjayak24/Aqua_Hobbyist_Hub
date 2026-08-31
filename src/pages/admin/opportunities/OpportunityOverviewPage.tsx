import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { opportunityEngineService } from '../../../services/opportunityEngineService';
import { OpportunityFilter, OpportunityRecord } from '../../../types/opportunity';
import { OpportunityHeader } from '../../../components/admin/opportunities/OpportunityHeader';
import { OpportunityNav } from '../../../components/admin/opportunities/OpportunityNav';
import { OpportunityCard } from '../../../components/admin/opportunities/OpportunityCard';
import { OpportunityComparatorModal } from '../../../components/admin/opportunities/OpportunityComparatorModal';
import {
  Activity,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Scale,
} from 'lucide-react';

export const OpportunityOverviewPage: React.FC = () => {
  const [filter, setFilter] = useState<OpportunityFilter>({
    dateRange: 'LAST_30_DAYS',
    taluk: 'ALL',
    categoryId: 'ALL',
    speciesId: 'ALL',
    minScore: 0,
    minConfidence: 'ALL',
  });

  const [compareA, setCompareA] = useState<OpportunityRecord | null>(null);
  const [compareB, setCompareB] = useState<OpportunityRecord | null>(null);

  const allOpportunities = useMemo(
    () => opportunityEngineService.getAllOpportunities(filter),
    [filter]
  );

  const topOpportunities = useMemo(
    () => allOpportunities.slice(0, 8),
    [allOpportunities]
  );

  // Score vs Confidence Matrix Breakdown
  const highConfidenceHighScores = useMemo(
    () => allOpportunities.filter((o) => o.opportunity_score >= 70 && o.confidence_level === 'HIGH'),
    [allOpportunities]
  );

  const lowConfidenceHighScores = useMemo(
    () => allOpportunities.filter((o) => o.opportunity_score >= 70 && (o.confidence_level === 'LOW' || o.confidence_level === 'INSUFFICIENT')),
    [allOpportunities]
  );


  const watchedCount = useMemo(
    () => allOpportunities.filter((o) => o.is_watched).length,
    [allOpportunities]
  );

  const validatedCount = useMemo(
    () => allOpportunities.filter((o) => o.status === 'VALIDATED').length,
    [allOpportunities]
  );

  const handleExportCSV = () => {
    const csv = opportunityEngineService.exportOpportunitiesCSV(allOpportunities, 'opportunities_overview');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `aqua_kudla_opportunities_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCompare = (opp: OpportunityRecord) => {
    if (!compareA) {
      setCompareA(opp);
    } else if (!compareB && compareA.id !== opp.id) {
      setCompareB(opp);
    } else {
      setCompareA(opp);
      setCompareB(null);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <OpportunityHeader
        filter={filter}
        onFilterChange={setFilter}
        onExportCSV={handleExportCSV}
        exportTitle="Export All CSV"
        totalOpportunitiesCount={allOpportunities.length}
      />

      <OpportunityNav />

      {/* Decision Support Philosophy Banner */}
      <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-700/80 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">
              Transparent Decision Support — Descriptive Evidence, Not Automated Claims
            </h2>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Every Opportunity Score (0–100) is calculated deterministically from active demand signals, verified seller scarcity, and unfulfilled search queries. The score measures <strong className="text-slate-200">strength of observed market signals</strong>, not guaranteed commercial profit.
            </p>
          </div>
        </div>
        <Link
          to="/admin/opportunities/methodology"
          className="text-xs text-cyanGlow hover:underline whitespace-nowrap font-bold flex items-center gap-1 self-center"
        >
          <span>Methodology</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Executive KPI Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        <div className="p-4 rounded-2xl bg-ocean-900/60 border border-ocean-800 space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase">Total Opportunities</span>
          <p className="text-xl font-black text-white font-heading">{allOpportunities.length}</p>
          <span className="text-[10px] text-cyanGlow font-medium">Across DK & Udupi</span>
        </div>

        <div className="p-4 rounded-2xl bg-ocean-900/60 border border-ocean-800 space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase">High Priority (Score &ge; 75)</span>
          <p className="text-xl font-black text-amber-300 font-heading">
            {allOpportunities.filter((o) => o.opportunity_score >= 75).length}
          </p>
          <span className="text-[10px] text-amber-400 font-medium">Strong observed signals</span>
        </div>

        <div className="p-4 rounded-2xl bg-ocean-900/60 border border-ocean-800 space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase">Zero-Seller Deficits</span>
          <p className="text-xl font-black text-rose-400 font-heading">
            {allOpportunities.filter((o) => o.supply_signals.hasZeroSellers).length}
          </p>
          <span className="text-[10px] text-rose-300 font-medium">Unmet demand</span>
        </div>

        <div className="p-4 rounded-2xl bg-ocean-900/60 border border-ocean-800 space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase">Watched by Admin</span>
          <p className="text-xl font-black text-purple-300 font-heading">{watchedCount}</p>
          <span className="text-[10px] text-purple-400 font-medium">In active watchlist</span>
        </div>

        <div className="p-4 rounded-2xl bg-ocean-900/60 border border-ocean-800 space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase">Validated Signals</span>
          <p className="text-xl font-black text-emerald-300 font-heading">{validatedCount}</p>
          <span className="text-[10px] text-emerald-400 font-medium">Investigated by admin</span>
        </div>

        <div className="p-4 rounded-2xl bg-ocean-900/60 border border-ocean-800 space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase">Algorithm Version</span>
          <p className="text-xl font-black text-cyanGlow font-mono font-heading">
            {allOpportunities[0]?.algorithm_version || 'v1.0'}
          </p>
          <span className="text-[10px] text-slate-400 font-medium">Configured weights</span>
        </div>
      </div>

      {/* Score vs Confidence 4-Quadrant Priority Matrix */}
      <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-cyanGlow" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Score vs Confidence Strategic Matrix
            </h2>
          </div>
          <span className="text-xs text-slate-400">Sample-awareness segmentation</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Quadrant 1: High Score + High Confidence (Strongest Actionable Opportunities) */}
          <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-800/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>High Score + High/Medium Confidence ({highConfidenceHighScores.length})</span>
              </span>
              <span className="text-[10px] font-bold bg-emerald-900/80 text-emerald-200 px-2 py-0.5 rounded">
                Top Priority
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Significant volume with verified multi-signal consistency across views, wishlists, and purchase requests.
            </p>
            <div className="divide-y divide-emerald-900/40 pt-1">
              {highConfidenceHighScores.slice(0, 3).map((item) => (
                <div key={item.id} className="py-2 flex items-center justify-between text-xs">
                  <span className="text-white font-semibold truncate max-w-[220px]">{item.entity_name}</span>
                  <span className="text-amber-300 font-bold font-mono">{item.opportunity_score}/100</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quadrant 2: High Score + Low Confidence (Investigate / Collect More Data) */}
          <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-800/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>High Score + Low Confidence ({lowConfidenceHighScores.length})</span>
              </span>
              <span className="text-[10px] font-bold bg-amber-900/80 text-amber-200 px-2 py-0.5 rounded">
                Investigate
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Promising signals but limited sample size (N &lt; 20). Worth watching closely before recommending breeding pairs.
            </p>
            <div className="divide-y divide-amber-900/40 pt-1">
              {lowConfidenceHighScores.slice(0, 3).map((item) => (
                <div key={item.id} className="py-2 flex items-center justify-between text-xs">
                  <span className="text-white font-semibold truncate max-w-[220px]">{item.entity_name}</span>
                  <span className="text-amber-300 font-bold font-mono">{item.opportunity_score}/100</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Active Comparator Sticky Trigger if items selected */}
      {(compareA || compareB) && (
        <div className="p-4 rounded-2xl bg-ocean-900 border border-cyan-500/50 flex items-center justify-between gap-3 sticky bottom-4 z-30 shadow-2xl backdrop-blur-md">
          <div className="flex items-center gap-3">
            <Scale className="w-5 h-5 text-cyanGlow" />
            <div className="text-xs">
              <span className="text-slate-300 font-medium">Selected for comparison: </span>
              <strong className="text-white">{compareA?.entity_name || 'None'}</strong>
              <span className="text-slate-400"> vs </span>
              <strong className="text-white">{compareB?.entity_name || 'Select another'}</strong>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {compareA && compareB && (
              <button
                onClick={() => setCompareA(compareA)}
                className="px-3.5 py-1.5 rounded-xl bg-cyanGlow text-ocean-950 font-bold text-xs shadow-glow-cyan"
              >
                Open Side-by-Side Comparison
              </button>
            )}
            <button
              onClick={() => {
                setCompareA(null);
                setCompareB(null);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-ocean-800 text-slate-300 hover:text-white text-xs font-semibold"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Top Ranked Opportunities Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-white font-heading">
              Top Ranked Opportunities (Sorted by Score)
            </h2>
          </div>
          <span className="text-xs text-slate-400">
            Showing top {topOpportunities.length} of {allOpportunities.length} detected
          </span>
        </div>

        {topOpportunities.length === 0 ? (
          <div className="glass-panel p-12 text-center text-slate-400 space-y-2">
            <Activity className="w-8 h-8 text-slate-600 mx-auto" />
            <h3 className="font-bold text-white">No opportunities match the current filter criteria</h3>
            <p className="text-xs text-slate-500">Try adjusting minimum score threshold or selecting All Coastal Taluks.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {topOpportunities.map((opp, idx) => (
              <OpportunityCard
                key={opp.id}
                opportunity={opp}
                rank={idx + 1}
                onCompare={handleCompare}
              />
            ))}
          </div>
        )}
      </div>

      {/* Comparison Modal */}
      {compareA && compareB && (
        <OpportunityComparatorModal
          oppA={compareA}
          oppB={compareB}
          onClose={() => {
            setCompareA(null);
            setCompareB(null);
          }}
        />
      )}
    </div>
  );
};
