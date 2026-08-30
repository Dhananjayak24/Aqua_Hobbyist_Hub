import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { marketIntelligenceService } from '../../../services/marketIntelligenceService';
import { MarketIntelligenceFilter } from '../../../types/marketIntelligence';
import { MarketIntelligenceHeader } from '../../../components/admin/marketIntelligence/MarketIntelligenceHeader';
import { MarketIntelligenceNav } from '../../../components/admin/marketIntelligence/MarketIntelligenceNav';
import {
  Users,
  Search,
  Eye,
  Inbox,
  Radar,
  PhoneCall,
  ShieldCheck,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  Sparkles,
  MapPin,
  Flame,
  Compass,
} from 'lucide-react';

export const MarketIntelligenceOverviewPage: React.FC = () => {
  const [filter, setFilter] = useState<MarketIntelligenceFilter>({
    dateRange: 'LAST_30_DAYS',
    taluk: 'ALL',
    categoryId: 'ALL',
    speciesId: 'ALL',
  });

  const kpis = useMemo(() => marketIntelligenceService.getMarketPulseKPIs(filter), [filter]);
  const insights = useMemo(() => marketIntelligenceService.getFactualInsights(filter), [filter]);
  const alerts = useMemo(() => marketIntelligenceService.getNeedsAttentionAlerts(filter), [filter]);
  const demand = useMemo(() => marketIntelligenceService.getDemandIntelligence(filter).slice(0, 5), [filter]);
  const locations = useMemo(() => marketIntelligenceService.getLocationIntelligence(filter).slice(0, 5), [filter]);
  const gaps = useMemo(() => marketIntelligenceService.getDemandSupplyGaps(filter).slice(0, 4), [filter]);
  const funnel = useMemo(() => marketIntelligenceService.getBuyerFunnel(filter), [filter]);

  const handleExportOverview = () => {
    const csv = marketIntelligenceService.exportIntelligenceCSV('DEMAND', filter);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `aqua_kudla_market_intelligence_${filter.dateRange.toLowerCase()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
          <Link to="/admin/dashboard" className="hover:text-cyanGlow">
            Admin
          </Link>
          <span>/</span>
          <span className="text-white">Market Intelligence</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
          Coastal Market Intelligence Hub
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Transparent, evidence-based market analytics across Dakshina Kannada & Udupi
        </p>
      </div>

      {/* Global Filter Bar */}
      <MarketIntelligenceHeader
        filter={filter}
        onFilterChange={setFilter}
        onExportCSV={handleExportOverview}
        exportTitle="Export Market Data CSV"
      />

      {/* Sub-Navigation */}
      <MarketIntelligenceNav />

      {/* Data Quality & Methodology Banner */}
      <div className="p-4 rounded-2xl bg-ocean-900/60 border border-ocean-800 text-xs text-slate-300 flex items-start gap-3.5">
        <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold text-white flex items-center gap-2">
            <span>Descriptive Data Integrity Guarantee</span>
            <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
              Zero Synthetic Trends
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            All metrics reflect genuine buyer actions. Internal admin audits, developer test sessions, and seller self-views are systematically excluded. Ranks and rates display exact sample sizes ($N$) to guarantee transparent analysis.
          </p>
        </div>
      </div>

      {/* Needs Attention Alerts */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((alt) => (
            <div
              key={alt.id}
              className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 text-xs ${
                alt.severity === 'ALERT'
                  ? 'bg-rose-950/40 border-rose-800/80 text-rose-200'
                  : alt.severity === 'WARNING'
                  ? 'bg-amber-950/40 border-amber-800/80 text-amber-200'
                  : 'bg-ocean-900 border-ocean-800 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <div>
                  <strong className="text-white mr-1.5">{alt.title}:</strong>
                  <span className="text-slate-300 text-[11px]">{alt.description}</span>
                </div>
              </div>
              {alt.linkPath && (
                <Link
                  to={alt.linkPath}
                  className="text-xs font-bold text-cyanGlow hover:underline whitespace-nowrap flex items-center gap-1"
                >
                  <span>{alt.linkText || 'Inspect'}</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Market Pulse Top KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Sessions */}
        <div className="glass-panel p-3.5 rounded-2xl border border-ocean-700/80 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Sessions</span>
            <Users className="w-3.5 h-3.5 text-cyanGlow" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-white">{kpis.totalSessions}</div>
          <div className="text-[10px] text-slate-500">{kpis.uniqueVisitors} unique visitors</div>
        </div>

        {/* Searches */}
        <div className="glass-panel p-3.5 rounded-2xl border border-ocean-700/80 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Searches</span>
            <Search className="w-3.5 h-3.5 text-cyanGlow" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-cyanGlow">{kpis.totalSearches}</div>
          <div className="text-[10px] text-slate-500">{kpis.uniqueSearchers} unique searchers</div>
        </div>

        {/* Product Views */}
        <div className="glass-panel p-3.5 rounded-2xl border border-ocean-700/80 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Product Views</span>
            <Eye className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-emerald-400">{kpis.productViews}</div>
          <div className="text-[10px] text-slate-500">{kpis.uniqueProductViewers} unique viewers</div>
        </div>

        {/* Purchase Requests */}
        <div className="glass-panel p-3.5 rounded-2xl border border-ocean-700/80 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Purchase Requests</span>
            <Inbox className="w-3.5 h-3.5 text-cyanGlow" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-white">{kpis.purchaseRequests}</div>
          <div className="text-[10px] text-slate-500">{kpis.buyNowClicks} Buy Now clicks</div>
        </div>

        {/* Demand Broadcasts */}
        <div className="glass-panel p-3.5 rounded-2xl border border-ocean-700/80 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Demand Alerts</span>
            <Radar className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-amber-400">{kpis.demandRequests}</div>
          <div className="text-[10px] text-slate-500">{kpis.availabilityRequests} restock alerts</div>
        </div>

        {/* Direct Contacts */}
        <div className="glass-panel p-3.5 rounded-2xl border border-ocean-700/80 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>WhatsApp Leads</span>
            <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-white">{kpis.whatsappClicks}</div>
          <div className="text-[10px] text-slate-500">{kpis.sellerPhoneClicks} phone actions</div>
        </div>
      </div>

      {/* Factual Evidence Insight Cards */}
      {insights.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyanGlow" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Observed Market Insights (Evidence-Backed)
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {insights.map((ins) => (
              <div
                key={ins.id}
                className="glass-panel p-4 rounded-2xl border border-ocean-700/80 space-y-2 shadow-lg hover:border-cyanGlow/40 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cyanGlow">{ins.title}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      ins.confidence === 'HIGH'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        : 'bg-amber-950 text-amber-300 border border-amber-800'
                    }`}
                  >
                    Sample N = {ins.sampleSize} ({ins.confidence} CONFIDENCE)
                  </span>
                </div>
                <p className="text-xs text-white font-medium">{ins.observation}</p>
                <div className="text-[11px] text-slate-400 bg-ocean-950/70 p-2.5 rounded-xl border border-ocean-800">
                  <strong className="text-slate-300">Underlying Evidence:</strong> {ins.evidenceText}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Grid: Demand Snapshot & Regional Ranking */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Demanded Varieties / Specimens */}
        <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white">Top Demanded Specimens</h3>
            </div>
            <Link
              to="/admin/market-intelligence/demand"
              className="text-xs text-cyanGlow hover:underline flex items-center gap-1 font-semibold"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="divide-y divide-ocean-800/60">
            {demand.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">No demand data recorded in this window.</div>
            ) : (
              demand.map((d, i) => (
                <div key={d.id} className="py-3 flex items-center justify-between text-xs">
                  <div className="space-y-0.5">
                    <div className="font-bold text-white flex items-center gap-2">
                      <span className="text-slate-500 font-mono text-[11px]">#{i + 1}</span>
                      <span>{d.title}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {d.categoryName} {d.speciesName && `• ${d.speciesName}`} {d.topTaluk && `• Top: ${d.topTaluk}`}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold text-cyanGlow text-sm">{d.totalDemandSignals} signals</div>
                    <div className="text-[10px] text-slate-500">
                      {d.purchaseRequestsCount} reqs • {d.viewsCount} views
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Top Coastal Locations */}
        <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-cyanGlow" />
              <h3 className="text-sm font-bold text-white">Regional Demand Hubs</h3>
            </div>
            <Link
              to="/admin/market-intelligence/locations"
              className="text-xs text-cyanGlow hover:underline flex items-center gap-1 font-semibold"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="divide-y divide-ocean-800/60">
            {locations.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">No location data recorded.</div>
            ) : (
              locations.map((loc, i) => (
                <div key={loc.taluk} className="py-3 flex items-center justify-between text-xs">
                  <div className="space-y-0.5">
                    <div className="font-bold text-white flex items-center gap-2">
                      <span className="text-slate-500 font-mono text-[11px]">#{i + 1}</span>
                      <span>{loc.taluk}</span>
                      <span className="text-[10px] text-slate-400">({loc.district})</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {loc.activeSellersCount} breeder(s) • Top demand: {loc.topDemandedSpecies || 'Guppy'}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-white text-xs">{loc.purchaseRequestsCount} purchase requests</div>
                    <div className="text-[10px] text-emerald-400">
                      {loc.requestsPer100Sessions} reqs / 100 sessions
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Unfulfilled Supply Gaps Preview */}
      <div className="glass-panel p-5 rounded-3xl border border-rose-900/40 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-rose-400" />
            <h3 className="text-sm font-bold text-white">High Priority Unfulfilled Supply Gaps</h3>
          </div>
          <Link
            to="/admin/market-intelligence/gaps"
            className="text-xs text-rose-400 hover:underline flex items-center gap-1 font-semibold"
          >
            <span>Inspect All Gaps</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {gaps.map((g) => (
            <div
              key={g.entityId}
              className="p-3.5 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-2 hover:border-rose-800/60 transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-xs truncate max-w-[150px]">{g.entityName}</span>
                <span className="text-[10px] font-bold text-rose-400 bg-rose-950/80 px-2 py-0.5 rounded border border-rose-800">
                  {g.demandSignalsCount} signals
                </span>
              </div>
              <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                {g.evidenceSummary}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Funnel Progress Snapshot */}
      <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyanGlow" />
            <h3 className="text-sm font-bold text-white">9-Stage Buyer Conversion Journey</h3>
          </div>
          <Link
            to="/admin/market-intelligence/funnel"
            className="text-xs text-cyanGlow hover:underline flex items-center gap-1 font-semibold"
          >
            <span>Full Funnel Analysis</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2">
          {funnel.map((st) => (
            <div
              key={st.stageKey}
              className="p-3 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-1 text-center"
            >
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">
                {st.stageName}
              </div>
              <div className="text-base font-extrabold text-white">{st.count}</div>
              <div className="text-[10px] text-cyanGlow font-semibold">{st.conversionRateFromTrafficPct}% from traffic</div>
              {st.smallSampleWarning && (
                <div className="text-[9px] text-amber-400 font-medium">N &lt; 20 (Sample)</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
