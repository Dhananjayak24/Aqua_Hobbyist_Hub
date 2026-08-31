import React, { useState, useMemo } from 'react';
import { opportunityEngineService } from '../../../services/opportunityEngineService';
import { OpportunityFilter } from '../../../types/opportunity';
import { OpportunityNav } from '../../../components/admin/opportunities/OpportunityNav';
import {
  FileSpreadsheet,
  Printer,
  Download,
  Calendar,
  Sparkles,
  ShieldCheck,
  MapPin,
  TrendingUp,
  Compass,
  Fish,
} from 'lucide-react';

export const OpportunityReportPage: React.FC = () => {
  const [dateRange, setDateRange] = useState<'LAST_30_DAYS' | 'LAST_90_DAYS' | 'LAST_6_MONTHS'>('LAST_30_DAYS');

  const filter: OpportunityFilter = {
    dateRange,
    taluk: 'ALL',
    categoryId: 'ALL',
    speciesId: 'ALL',
    minScore: 0,
    minConfidence: 'ALL',
  };

  const allOpportunities = useMemo(
    () => opportunityEngineService.getAllOpportunities(filter),
    [dateRange]
  );

  const topVarieties = useMemo(
    () => allOpportunities.filter((o) => o.opportunity_type === 'VARIETY').slice(0, 5),
    [allOpportunities]
  );

  const topLocations = useMemo(
    () => allOpportunities.filter((o) => o.opportunity_type === 'LOCATION').slice(0, 5),
    [allOpportunities]
  );

  const topGaps = useMemo(
    () => allOpportunities.filter((o) => o.opportunity_type === 'SUPPLY_GAP').slice(0, 5),
    [allOpportunities]
  );

  const topTrends = useMemo(
    () => allOpportunities.filter((o) => o.opportunity_type === 'TREND').slice(0, 5),
    [allOpportunities]
  );

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const csv = opportunityEngineService.exportOpportunitiesCSV(allOpportunities, 'executive_market_report');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `aqua_kudla_executive_report_${dateRange}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Title & Controls */}
      <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-amber-400" />
            <h1 className="text-xl font-bold text-white font-heading">
              Executive Market Opportunity Briefing
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Comprehensive printable intelligence summary across ornamental varieties, coastal taluks, supply deficits, and emerging search trends.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 bg-ocean-950 px-3 py-1.5 rounded-xl border border-ocean-800 text-xs text-slate-300">
            <Calendar className="w-3.5 h-3.5 text-cyanGlow" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as any)}
              className="bg-transparent text-white font-bold focus:outline-none"
            >
              <option value="LAST_30_DAYS">Last 30 Days</option>
              <option value="LAST_90_DAYS">Last 90 Days</option>
              <option value="LAST_6_MONTHS">Last 6 Months</option>
            </select>
          </div>

          <button
            onClick={handlePrint}
            className="px-3.5 py-2 rounded-xl bg-ocean-900 text-slate-300 hover:text-white border border-ocean-700 text-xs font-bold flex items-center gap-2 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-cyanGlow text-ocean-950 font-bold text-xs shadow-glow-cyan flex items-center gap-2 hover:bg-cyan-300 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <OpportunityNav />

      {/* Printable Report Document Card */}
      <div className="glass-panel p-8 rounded-3xl border border-ocean-700/80 space-y-8 shadow-2xl bg-ocean-950/60">
        {/* Document Header */}
        <div className="border-b border-ocean-800 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 tracking-wider">
              CONFIDENTIAL &bull; ADMIN BRIEFING
            </span>
            <h2 className="text-2xl font-black text-white mt-2 font-heading">
              Aqua Hobbyists Kudla — Market Opportunity Report
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Region: Dakshina Kannada & Udupi Coastal Belt &bull; Timeframe: {dateRange.replace(/_/g, ' ')}
            </p>
          </div>

          <div className="text-right text-xs text-slate-400 font-mono space-y-0.5">
            <p>Generated: {new Date().toLocaleDateString('en-IN')}</p>
            <p>Engine: Algorithm {allOpportunities[0]?.algorithm_version || 'v1.0'}</p>
            <p className="text-emerald-400 font-bold">Status: Real-Time Verified</p>
          </div>
        </div>

        {/* Section 1: Executive KPI Summary */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>1. Market Overview & Executive Statistics</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-ocean-900/60 border border-ocean-800">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Total Opportunities</span>
              <p className="text-2xl font-black text-white font-heading">{allOpportunities.length}</p>
            </div>
            <div className="p-4 rounded-2xl bg-ocean-900/60 border border-ocean-800">
              <span className="text-[10px] text-slate-400 uppercase font-bold">High Priority (&ge;75 Score)</span>
              <p className="text-2xl font-black text-amber-300 font-heading">
                {allOpportunities.filter((o) => o.opportunity_score >= 75).length}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-ocean-900/60 border border-ocean-800">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Zero Seller Deficits</span>
              <p className="text-2xl font-black text-rose-400 font-heading">
                {allOpportunities.filter((o) => o.supply_signals.hasZeroSellers).length}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-ocean-900/60 border border-ocean-800">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Admin Validated</span>
              <p className="text-2xl font-black text-emerald-400 font-heading">
                {allOpportunities.filter((o) => o.status === 'VALIDATED').length}
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: Top Ornamental Variety Opportunities */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Fish className="w-4 h-4 text-cyanGlow" />
            <span>2. Top Ornamental Fish Variety Opportunities</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-ocean-900/90 text-[11px] font-bold text-slate-400 uppercase border-b border-ocean-800">
                <tr>
                  <th className="py-2.5 px-3">Variety / Species</th>
                  <th className="py-2.5 px-3">Taluk</th>
                  <th className="py-2.5 px-3 text-center">Score</th>
                  <th className="py-2.5 px-3 text-center">Confidence</th>
                  <th className="py-2.5 px-3 text-center">Demand Signals</th>
                  <th className="py-2.5 px-3 text-center">Active Sellers</th>
                  <th className="py-2.5 px-3 text-right">Median Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ocean-800/60">
                {topVarieties.map((v) => (
                  <tr key={v.id}>
                    <td className="py-2 px-3 font-bold text-white">{v.entity_name}</td>
                    <td className="py-2 px-3 text-slate-400">{v.taluk}</td>
                    <td className="py-2 px-3 text-center font-mono font-bold text-amber-300">{v.opportunity_score}/100</td>
                    <td className="py-2 px-3 text-center">
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-bold bg-ocean-900 border border-ocean-700">
                        {v.confidence_level}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-center text-cyanGlow font-mono">{v.demand_signals.totalDemandSignals}</td>
                    <td className="py-2 px-3 text-center text-white">{v.supply_signals.activeSellersCount}</td>
                    <td className="py-2 px-3 text-right font-mono text-emerald-400">
                      ₹{v.price_signals.medianObservedPrice || 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 3: Location Hub Opportunities */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <MapPin className="w-4 h-4 text-cyanGlow" />
            <span>3. Top Coastal Taluk Opportunities</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {topLocations.map((loc) => (
              <div key={loc.id} className="p-3 rounded-2xl bg-ocean-900/60 border border-ocean-800 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">{loc.entity_name}</span>
                  <span className="text-[10px] font-bold text-cyanGlow font-mono">{loc.opportunity_score}/100</span>
                </div>
                <p className="text-[11px] text-slate-400">{loc.evidence_summary}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Critical Supply Gaps */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Compass className="w-4 h-4 text-rose-400" />
            <span>4. Critical Supply Gaps & Restock Alerts</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {topGaps.map((g) => (
              <div key={g.id} className="p-3.5 rounded-2xl bg-ocean-900/60 border border-rose-900/40 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">{g.entity_name}</span>
                  <span className="text-[10px] font-bold text-rose-400 bg-rose-950 px-2 py-0.5 rounded border border-rose-800">
                    {g.opportunity_score}/100 Score
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">{g.evidence_summary}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 5: Emerging Keyword Trends */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-amber-400" />
            <span>5. High-Velocity Search Query Trends</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {topTrends.map((t) => (
              <div key={t.id} className="p-3 rounded-2xl bg-ocean-900/60 border border-ocean-800 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">{t.entity_name}</span>
                  <span className="text-[10px] font-bold text-amber-300 font-mono">{t.opportunity_score}/100</span>
                </div>
                <p className="text-[11px] text-slate-400">{t.evidence_summary}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Data Governance & Representation Notice */}
        <div className="p-4 rounded-2xl bg-ocean-900/40 border border-ocean-800 text-[11px] text-slate-400 space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-slate-200">
            <ShieldCheck className="w-4 h-4 text-cyanGlow" />
            <span>Data Governance & Decision Support Disclaimer</span>
          </div>
          <p>
            Insights reflect telemetry and operational data collected strictly within Aqua Hobbyists Kudla. Low activity in a specific rural locality does not imply lack of real-world demand. Opportunity Scores serve as decision support to guide breeder outreach and do not constitute financial forecasts.
          </p>
        </div>
      </div>
    </div>
  );
};
