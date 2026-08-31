import React, { useState, useMemo } from 'react';
import { opportunityEngineService } from '../../../services/opportunityEngineService';
import { OpportunityFilter } from '../../../types/opportunity';
import { OpportunityHeader } from '../../../components/admin/opportunities/OpportunityHeader';
import { OpportunityNav } from '../../../components/admin/opportunities/OpportunityNav';
import { OpportunityCard } from '../../../components/admin/opportunities/OpportunityCard';
import { TrendingDown } from 'lucide-react';

export const OpportunityDecliningPage: React.FC = () => {
  const [filter, setFilter] = useState<OpportunityFilter>({
    dateRange: 'LAST_30_DAYS',
    taluk: 'ALL',
    categoryId: 'ALL',
    speciesId: 'ALL',
    minScore: 0,
    minConfidence: 'ALL',
  });

  const decliningOpportunities = useMemo(
    () => opportunityEngineService.getDecliningSignals(filter),
    [filter]
  );

  const handleExportCSV = () => {
    const csv = opportunityEngineService.exportOpportunitiesCSV(decliningOpportunities, 'weak_signals');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `weak_signals_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-16">
      <OpportunityHeader
        filter={filter}
        onFilterChange={setFilter}
        onExportCSV={handleExportCSV}
        exportTitle="Export Weak Signals CSV"
        totalOpportunitiesCount={decliningOpportunities.length}
      />

      <OpportunityNav />

      {/* Info Header */}
      <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 flex items-start gap-3">
        <TrendingDown className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <h2 className="text-xs font-bold text-white uppercase tracking-wider">
            Weakening Signals & High Supply Saturated Entities
          </h2>
          <p className="text-[11px] text-slate-400">
            Presents items with diminishing search engagement, low purchase intent conversion, or abundant active listings relative to buyer demand. This is analytical intelligence, not an automated instruction to remove listings.
          </p>
        </div>
      </div>

      {/* Declining Signals Grid */}
      {decliningOpportunities.length === 0 ? (
        <div className="glass-panel p-12 text-center text-slate-400 space-y-2">
          <TrendingDown className="w-8 h-8 text-slate-600 mx-auto" />
          <h3 className="font-bold text-white">No weakening or saturated signals detected in this window</h3>
          <p className="text-xs text-slate-500">All observed catalog items maintain stable baseline demand relative to active supply.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {decliningOpportunities.map((opp, idx) => (
            <OpportunityCard key={opp.id} opportunity={opp} rank={idx + 1} />
          ))}
        </div>
      )}
    </div>
  );
};
