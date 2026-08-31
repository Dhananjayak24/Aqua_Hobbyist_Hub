import React, { useState, useMemo } from 'react';
import { opportunityEngineService } from '../../../services/opportunityEngineService';
import { OpportunityFilter } from '../../../types/opportunity';
import { OpportunityHeader } from '../../../components/admin/opportunities/OpportunityHeader';
import { OpportunityNav } from '../../../components/admin/opportunities/OpportunityNav';
import { OpportunityCard } from '../../../components/admin/opportunities/OpportunityCard';
import { Tag } from 'lucide-react';

export const OpportunityPricesPage: React.FC = () => {
  const [filter, setFilter] = useState<OpportunityFilter>({
    dateRange: 'LAST_30_DAYS',
    taluk: 'ALL',
    categoryId: 'ALL',
    speciesId: 'ALL',
    opportunityType: 'PRICE',
    minScore: 0,
    minConfidence: 'ALL',
  });

  const opportunities = useMemo(
    () => opportunityEngineService.getAllOpportunities({ ...filter, opportunityType: 'PRICE' }),
    [filter]
  );

  const handleExportCSV = () => {
    const csv = opportunityEngineService.exportOpportunitiesCSV(opportunities, 'price_opportunities');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `price_opportunities_${new Date().toISOString().split('T')[0]}.csv`);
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
        exportTitle="Export Prices CSV"
        totalOpportunitiesCount={opportunities.length}
      />

      <OpportunityNav />

      {/* Info Header */}
      <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 flex items-start gap-3">
        <Tag className="w-5 h-5 text-cyanGlow flex-shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <h2 className="text-xs font-bold text-white uppercase tracking-wider">
            Price Opportunities & Buyer Budget Mismatch Gaps
          </h2>
          <p className="text-[11px] text-slate-400">
            Identifies categories where buyer requested budgets (e.g. ₹300–₹500 for beginner pairs) fall significantly below current active seller listing prices (₹650+).
          </p>
        </div>
      </div>

      {/* Price Opportunities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {opportunities.map((opp, idx) => (
          <OpportunityCard key={opp.id} opportunity={opp} rank={idx + 1} />
        ))}
      </div>
    </div>
  );
};
