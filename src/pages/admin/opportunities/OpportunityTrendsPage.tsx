import React, { useState, useMemo } from 'react';
import { opportunityEngineService } from '../../../services/opportunityEngineService';
import { OpportunityFilter } from '../../../types/opportunity';
import { OpportunityHeader } from '../../../components/admin/opportunities/OpportunityHeader';
import { OpportunityNav } from '../../../components/admin/opportunities/OpportunityNav';
import { OpportunityCard } from '../../../components/admin/opportunities/OpportunityCard';
import { TrendingUp } from 'lucide-react';

export const OpportunityTrendsPage: React.FC = () => {
  const [filter, setFilter] = useState<OpportunityFilter>({
    dateRange: 'LAST_30_DAYS',
    taluk: 'ALL',
    categoryId: 'ALL',
    speciesId: 'ALL',
    opportunityType: 'TREND',
    minScore: 0,
    minConfidence: 'ALL',
  });

  const opportunities = useMemo(
    () => opportunityEngineService.getAllOpportunities({ ...filter, opportunityType: 'TREND' }),
    [filter]
  );

  const handleExportCSV = () => {
    const csv = opportunityEngineService.exportOpportunitiesCSV(opportunities, 'emerging_trends');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `emerging_trends_${new Date().toISOString().split('T')[0]}.csv`);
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
        exportTitle="Export Trends CSV"
        totalOpportunitiesCount={opportunities.length}
      />

      <OpportunityNav />

      {/* Info Header */}
      <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 flex items-start gap-3">
        <TrendingUp className="w-5 h-5 text-cyanGlow flex-shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <h2 className="text-xs font-bold text-white uppercase tracking-wider">
            Emerging Search Terms & Period-over-Period Activity Velocity
          </h2>
          <p className="text-[11px] text-slate-400">
            Captures rapidly rising search terms and unmapped colloquial queries with period comparison ($T$ vs $T-1$), preventing small number inflation through minimum sample gating ($N \ge 10$).
          </p>
        </div>
      </div>

      {/* Trends Opportunities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {opportunities.map((opp, idx) => (
          <OpportunityCard key={opp.id} opportunity={opp} rank={idx + 1} />
        ))}
      </div>
    </div>
  );
};
