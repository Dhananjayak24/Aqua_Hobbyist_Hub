import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { marketIntelligenceService } from '../../../services/marketIntelligenceService';
import { MarketIntelligenceFilter } from '../../../types/marketIntelligence';
import { MarketIntelligenceHeader } from '../../../components/admin/marketIntelligence/MarketIntelligenceHeader';
import { MarketIntelligenceNav } from '../../../components/admin/marketIntelligence/MarketIntelligenceNav';
import {
  ArrowDown,
  Info,
} from 'lucide-react';

export const MarketIntelligenceFunnelPage: React.FC = () => {
  const [filter, setFilter] = useState<MarketIntelligenceFilter>({
    dateRange: 'LAST_30_DAYS',
    taluk: 'ALL',
    categoryId: 'ALL',
    speciesId: 'ALL',
  });

  const funnelStages = useMemo(() => marketIntelligenceService.getBuyerFunnel(filter), [filter]);

  const handleExportCSV = () => {
    const csv = marketIntelligenceService.exportIntelligenceCSV('DEMAND', filter);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `aqua_kudla_funnel_intelligence_${filter.dateRange.toLowerCase()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
          <Link to="/admin/market-intelligence" className="hover:text-cyanGlow">
            Market Intelligence
          </Link>
          <span>/</span>
          <span className="text-white">Buyer Funnel</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
          9-Stage Buyer Conversion Journey
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Conversion rates, dropoffs, and progression from initial browsing through breeder acceptance
        </p>
      </div>

      {/* Global Filter Bar */}
      <MarketIntelligenceHeader
        filter={filter}
        onFilterChange={setFilter}
        onExportCSV={handleExportCSV}
        exportTitle="Export Funnel CSV"
      />

      {/* Sub-Navigation */}
      <MarketIntelligenceNav />

      {/* Funnel Disclaimer Note */}
      <div className="p-3.5 rounded-2xl bg-ocean-900/50 border border-ocean-800 text-xs text-slate-300 flex items-center gap-3">
        <Info className="w-4 h-4 text-cyanGlow flex-shrink-0" />
        <span className="text-[11px] text-slate-400">
          <strong>Small Sample Rule:</strong> Any stage with fewer than 20 observations ($N &lt; 20$) is explicitly flagged to avoid over-interpreting percentage rates.
        </span>
      </div>

      {/* Visual Funnel Cards */}
      <div className="space-y-3">
        {funnelStages.map((stage, idx) => (
          <div key={stage.stageKey} className="space-y-2">
            <div className="glass-panel p-4 sm:p-5 rounded-3xl border border-ocean-700/80 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <span className="w-8 h-8 rounded-xl bg-cyan-950 text-cyanGlow border border-aqua-500/30 font-bold text-xs flex items-center justify-center font-mono">
                  {stage.stageNumber}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-white text-sm sm:text-base">{stage.stageName}</h3>
                    {stage.smallSampleWarning && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-950 text-amber-300 border border-amber-800">
                        N &lt; 20 (Limited Sample)
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {stage.uniqueUsers} unique user(s) recorded in this stage
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-6 self-end sm:self-auto">
                <div className="text-right">
                  <div className="text-xl sm:text-2xl font-extrabold text-white">{stage.count}</div>
                  <div className="text-[10px] text-slate-500">observed events</div>
                </div>

                <div className="text-right pl-4 border-l border-ocean-800">
                  <div className="text-sm font-extrabold text-cyanGlow">
                    {stage.conversionRateFromTrafficPct}%
                  </div>
                  <div className="text-[10px] text-slate-400">of initial traffic</div>
                </div>
              </div>
            </div>

            {/* Dropoff Indicator */}
            {idx < funnelStages.length - 1 && (
              <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500 py-0.5">
                <ArrowDown className="w-3.5 h-3.5 text-slate-600" />
                <span>
                  Dropoff: <strong className="text-slate-400">{funnelStages[idx + 1].dropoffRateFromPrevPct}%</strong> between {stage.stageName} and {funnelStages[idx + 1].stageName}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
