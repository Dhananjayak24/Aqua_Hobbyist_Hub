import React from 'react';
import { Link } from 'react-router-dom';
import { MarketIntelligenceNav } from '../../../components/admin/marketIntelligence/MarketIntelligenceNav';
import {
  ShieldCheck,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';

export const MarketIntelligenceDefinitionsPage: React.FC = () => {
  const definitions = [
    {
      metric: 'Total Sessions',
      formula: 'Count of distinct session_id values within the selected time window.',
      source: 'SESSION_STARTED, PAGE_VIEW',
      exclusions: 'Admin moderation sessions, test accounts.',
      threshold: 'N/A',
      interpretation: 'Number of individual browsing sessions initiated on the marketplace.',
      limitation: 'Does not equal unique individual people; one user may open multiple sessions across days.',
    },
    {
      metric: 'Product Views',
      formula: 'Sum of valid PRODUCT_VIEW events for approved catalog listings.',
      source: 'PRODUCT_VIEW, OUT_OF_STOCK_VIEW',
      exclusions: 'Admin audits, test events, and seller self-views (self_activity: true).',
      threshold: '≥ 10 views for ranking confidence.',
      interpretation: 'Specimen consideration and detail inspection frequency.',
      limitation: 'Does NOT mean units sold or confirmed buyer purchase commitment.',
    },
    {
      metric: 'Purchase Requests',
      formula: 'Count of operational PURCHASE_REQUEST_CREATED records.',
      source: 'PURCHASE_REQUEST_CREATED',
      exclusions: 'Test requests, seller self-orders.',
      threshold: '≥ 5 requests for meaningful comparison.',
      interpretation: 'High-intent formal inquiry submitted to a verified coastal breeder.',
      limitation: 'Does NOT equal completed offline cash/UPI payments or delivered orders.',
    },
    {
      metric: 'Unfulfilled Demand',
      formula: 'Aggregated collection of ZERO_RESULT_SEARCH + AVAILABILITY_REQUEST_CREATED + DEMAND_REQUEST_CREATED.',
      source: 'ZERO_RESULT_SEARCH, AVAILABILITY_REQUEST_CREATED, DEMAND_REQUEST_CREATED',
      exclusions: 'Admin tests, seller self-inquiries.',
      threshold: '≥ 5 searches/requests to qualify as an unmet gap.',
      interpretation: 'Demonstrated buyer interest for specimens not actively listed by coastal breeders.',
      limitation: 'Is NOT a synthetic opportunity score; represents actual recorded inquiries.',
    },
    {
      metric: 'Normalized Intent Rate',
      formula: '(Purchase Requests / Sessions in Taluk) × 100.',
      source: 'PURCHASE_REQUEST_CREATED / Sessions in location.',
      exclusions: 'Admin sessions.',
      threshold: 'Denominator ≥ 20 sessions to prevent skewed percentages.',
      interpretation: 'Relative buyer conversion efficiency in smaller taluks compared to high-traffic cities.',
      limitation: 'Small sample sizes ($N < 20$) can produce volatile rate spikes.',
    },
    {
      metric: 'Observed Listing Price Range',
      formula: 'Minimum, median, and maximum selling_price recorded on active approved listings.',
      source: 'listings.selling_price',
      exclusions: 'Suspended, rejected, and test listings.',
      threshold: '≥ 3 listings per variety for median accuracy.',
      interpretation: 'Current asking prices offered by registered coastal breeders.',
      limitation: 'Does not represent final negotiated transacted prices or official market rates.',
    },
    {
      metric: 'WhatsApp & Phone Leads',
      formula: 'Count of WHATSAPP_CLICK and SELLER_PHONE_CLICK telemetry events.',
      source: 'WHATSAPP_CLICK, SELLER_PHONE_CLICK',
      exclusions: 'Seller clicking own profile buttons.',
      threshold: 'N/A',
      interpretation: 'Buyer clicking direct contact buttons to initiate external peer communication.',
      limitation: 'Does NOT indicate whether a conversation actually occurred on WhatsApp or resulted in a transaction.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
          <Link to="/admin/market-intelligence" className="hover:text-cyanGlow">
            Market Intelligence
          </Link>
          <span>/</span>
          <span className="text-white">Metric Definitions & Data Dictionary</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
          Analytics Metrics & Methodology Dictionary
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Official mathematical formulas, underlying telemetry sources, data exclusions, and business limitations
        </p>
      </div>

      {/* Sub-Navigation */}
      <MarketIntelligenceNav />

      {/* Core Principles Banner */}
      <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-3 shadow-xl">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            Governance & Data Honesty Charter
          </h2>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Aqua Hobbyists Kudla operates under strict data honesty. No metric is generated through predictive simulations, random seed extrapolation, or black-box algorithms. Every chart, table, and percentage is reproducible directly from canonical raw telemetry events.
        </p>
      </div>

      {/* Definitions Cards */}
      <div className="space-y-4">
        {definitions.map((d) => (
          <div
            key={d.metric}
            className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-3 shadow-lg"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-ocean-800 pb-2.5">
              <h3 className="text-base font-bold text-cyanGlow">{d.metric}</h3>
              <span className="text-[10px] font-mono text-slate-400 bg-ocean-950 px-2.5 py-1 rounded-lg border border-ocean-800 self-start sm:self-auto">
                Source: {d.source}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Formula & Calculation
                </span>
                <p className="text-slate-200 font-mono text-[11px] bg-ocean-950/60 p-2.5 rounded-xl border border-ocean-800/80">
                  {d.formula}
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Exclusions & Hygiene
                </span>
                <p className="text-slate-300 text-[11px] bg-ocean-950/60 p-2.5 rounded-xl border border-ocean-800/80">
                  {d.exclusions} (Minimum Threshold: {d.threshold})
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
              <div className="p-3 rounded-2xl bg-emerald-950/30 border border-emerald-800/40 text-emerald-200 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-xs text-emerald-300">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>What This Metric Represents</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">{d.interpretation}</p>
              </div>

              <div className="p-3 rounded-2xl bg-amber-950/30 border border-amber-800/40 text-amber-200 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-xs text-amber-300">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Important Business Limitations</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">{d.limitation}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
