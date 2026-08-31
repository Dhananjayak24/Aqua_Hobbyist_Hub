import React, { useState, useMemo } from 'react';
import { opportunityEngineService } from '../../../services/opportunityEngineService';
import { OpportunityFilter } from '../../../types/opportunity';
import { OpportunityHeader } from '../../../components/admin/opportunities/OpportunityHeader';
import { OpportunityNav } from '../../../components/admin/opportunities/OpportunityNav';
import { OpportunityCard } from '../../../components/admin/opportunities/OpportunityCard';
import { Utensils } from 'lucide-react';

export const OpportunityFoodPage: React.FC = () => {
  const [filter, setFilter] = useState<OpportunityFilter>({
    dateRange: 'LAST_30_DAYS',
    taluk: 'ALL',
    categoryId: 'cat_food',
    speciesId: 'ALL',
    opportunityType: 'FOOD',
    minScore: 0,
    minConfidence: 'ALL',
  });

  const opportunities = useMemo(
    () => opportunityEngineService.getAllOpportunities({ ...filter, opportunityType: 'FOOD' }),
    [filter]
  );

  const handleExportCSV = () => {
    const csv = opportunityEngineService.exportOpportunitiesCSV(opportunities, 'food_opportunities');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `food_opportunities_${new Date().toISOString().split('T')[0]}.csv`);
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
        exportTitle="Export Food CSV"
        totalOpportunitiesCount={opportunities.length}
      />

      <OpportunityNav />

      {/* Info Header */}
      <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 flex items-start gap-3">
        <Utensils className="w-5 h-5 text-cyanGlow flex-shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <h2 className="text-xs font-bold text-white uppercase tracking-wider">
            Fish Food & Nutrition Brand Opportunities
          </h2>
          <p className="text-[11px] text-slate-400">
            Assesses demand for specialty pellet sizes (micro vs slow-sinking), high-protein breeding feeds, and branded nutrition vs local retail availability.
          </p>
        </div>
      </div>

      {/* Food Opportunities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {opportunities.map((opp, idx) => (
          <OpportunityCard key={opp.id} opportunity={opp} rank={idx + 1} />
        ))}
      </div>
    </div>
  );
};
