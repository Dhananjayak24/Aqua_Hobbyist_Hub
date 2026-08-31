import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { dbService } from '../../../services/dbService';
import { opportunityEngineService } from '../../../services/opportunityEngineService';
import { OpportunityRecord, OpportunityStatus } from '../../../types/opportunity';
import { OpportunityNav } from '../../../components/admin/opportunities/OpportunityNav';
import {
  ArrowLeft,
  Sparkles,
  Bookmark,
  Activity,
  Sliders,
  AlertCircle,
  HelpCircle,
  Save,
  CheckCircle2,
  MapPin,
} from 'lucide-react';

export const OpportunityDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const allOpportunities = useMemo(
    () =>
      opportunityEngineService.getAllOpportunities({
        dateRange: 'LAST_30_DAYS',
        taluk: 'ALL',
        categoryId: 'ALL',
        speciesId: 'ALL',
      }),
    []
  );

  const initialOpp = allOpportunities.find((o) => o.id === id);

  const [opp, setOpp] = useState<OpportunityRecord | undefined>(initialOpp);
  const [adminNote, setAdminNote] = useState<string>(initialOpp?.admin_notes || '');
  const [validationNote, setValidationNote] = useState<string>(
    initialOpp?.validation_record?.validation_note || ''
  );
  const [status, setStatus] = useState<OpportunityStatus>(initialOpp?.status || 'NEW');
  const [isWatched, setIsWatched] = useState<boolean>(initialOpp?.is_watched || false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  if (!opp) {
    return (
      <div className="space-y-6 pb-16">
        <OpportunityNav />
        <div className="glass-panel p-12 text-center text-slate-400 space-y-3">
          <AlertCircle className="w-10 h-10 text-amber-400 mx-auto" />
          <h2 className="text-lg font-bold text-white">Opportunity Not Found</h2>
          <p className="text-xs text-slate-500">
            The requested opportunity ID "{id}" could not be located in active memory.
          </p>
          <Link
            to="/admin/opportunities"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-ocean-900 text-cyanGlow border border-ocean-700 text-xs font-bold hover:bg-ocean-800"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Opportunities Hub</span>
          </Link>
        </div>
      </div>
    );
  }

  const d = opp.demand_signals;
  const s = opp.supply_signals;
  const p = opp.price_signals;
  const t = opp.trend_signals;
  const b = opp.score_breakdown;
  const weights = opportunityEngineService.getSettings();

  const handleSaveNotes = () => {
    dbService.addOpportunityNote(opp.id, adminNote);
    setSaveFeedback('Internal notes saved successfully.');
    setTimeout(() => setSaveFeedback(null), 3000);
  };

  const handleToggleWatch = () => {
    const updated = dbService.toggleOpportunityWatch(opp.id);
    if (updated) {
      setIsWatched(updated.is_watched);
      setStatus(updated.status);
    }
  };

  const handleStatusChange = (newStatus: OpportunityStatus) => {
    setStatus(newStatus);
    dbService.updateOpportunityStatus(opp.id, newStatus);
  };

  const handleValidate = () => {
    if (!validationNote.trim()) {
      alert('Please enter a validation note documenting your market verification findings.');
      return;
    }
    const updated = dbService.validateOpportunity(opp.id, 'Super Admin', validationNote);
    if (updated) {
      setOpp(updated);
      setStatus('VALIDATED');
      setSaveFeedback('Opportunity marked as VALIDATED by admin.');
      setTimeout(() => setSaveFeedback(null), 3000);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Top Back Navigation Bar */}
      <div className="flex items-center justify-between">
        <Link
          to="/admin/opportunities"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Opportunities Hub</span>
        </Link>

        <div className="flex items-center gap-2">
          <select
            value={status}
            onChange={(e) => handleStatusChange(e.target.value as OpportunityStatus)}
            className="bg-ocean-900 border border-ocean-700 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none"
          >
            <option value="NEW">Status: New</option>
            <option value="WATCHING">Status: Watching</option>
            <option value="INVESTIGATING">Status: Investigating</option>
            <option value="VALIDATED">Status: Validated</option>
            <option value="DISMISSED">Status: Dismissed</option>
          </select>

          <button
            onClick={handleToggleWatch}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
              isWatched
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-glow-amber'
                : 'bg-ocean-900 text-slate-400 hover:text-white border-ocean-700'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isWatched ? 'fill-amber-400' : ''}`} />
            <span>{isWatched ? 'Watched in Active List' : 'Add to Watchlist'}</span>
          </button>
        </div>
      </div>

      <OpportunityNav />

      {/* Main Opportunity Banner Header */}
      <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-ocean-800 pb-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-ocean-800 text-cyanGlow border border-ocean-700">
                {opp.opportunity_type}
              </span>
              {opp.taluk && (
                <span className="text-[10px] font-bold text-slate-300 bg-ocean-950 px-2.5 py-0.5 rounded border border-ocean-800 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-cyanGlow" />
                  <span>{opp.taluk}, {opp.district || 'Dakshina Kannada'}</span>
                </span>
              )}
              <span className="text-[10px] font-bold text-slate-400 bg-ocean-950 px-2 py-0.5 rounded border border-ocean-800">
                Algorithm {opp.algorithm_version}
              </span>
            </div>
            <h1 className="text-2xl font-black text-white font-heading">{opp.entity_name}</h1>
            <p className="text-xs text-slate-400">
              ID: <span className="font-mono text-slate-300">{opp.id}</span> &bull; Category:{' '}
              <span className="text-slate-300 font-semibold">{opp.category_name || 'General'}</span>
            </p>
          </div>

          {/* Score & Confidence Badges */}
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-ocean-950/90 border border-ocean-800 text-center min-w-[110px]">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Opportunity Score</span>
              <span className="text-2xl font-black text-amber-300 font-heading">{opp.opportunity_score}</span>
              <span className="text-[10px] text-slate-500 font-bold block">/ 100 pts</span>
            </div>
            <div className="p-3 rounded-2xl bg-ocean-950/90 border border-ocean-800 text-center min-w-[110px]">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Confidence Level</span>
              <span
                className={`inline-block mt-1 px-2 py-0.5 rounded text-[11px] font-extrabold ${
                  opp.confidence_level === 'HIGH'
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    : opp.confidence_level === 'MEDIUM'
                    ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                    : 'bg-amber-950 text-amber-300 border border-amber-800'
                }`}
              >
                {opp.confidence_level}
              </span>
              <span className="text-[10px] text-slate-400 block mt-1">Sample N = {opp.sample_size}</span>
            </div>
          </div>
        </div>

        {/* Evidence Banner */}
        <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Why this surfaced as an opportunity:</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed font-medium">
            {opp.evidence_summary}
          </p>
        </div>
      </div>

      {/* Grid: Score Breakdown vs Underlying Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Score Component Breakdown */}
        <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-ocean-800 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyanGlow" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Score Contribution Breakdown
              </h2>
            </div>
            <span className="text-xs text-slate-400 font-mono">Sum: {opp.opportunity_score} pts</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-ocean-950/60 border border-ocean-800 space-y-1">
              <div className="flex justify-between font-bold">
                <span className="text-white">Demand Strength</span>
                <span className="text-cyanGlow font-mono">{b.demandStrength} / {weights.demandWeight} pts</span>
              </div>
              <div className="w-full h-1.5 bg-ocean-900 rounded-full overflow-hidden">
                <div style={{ width: `${(b.demandStrength / weights.demandWeight) * 100}%` }} className="h-full bg-cyanGlow rounded-full" />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-ocean-950/60 border border-ocean-800 space-y-1">
              <div className="flex justify-between font-bold">
                <span className="text-white">Supply Scarcity</span>
                <span className="text-amber-400 font-mono">{b.supplyScarcity} / {weights.supplyScarcityWeight} pts</span>
              </div>
              <div className="w-full h-1.5 bg-ocean-900 rounded-full overflow-hidden">
                <div style={{ width: `${(b.supplyScarcity / weights.supplyScarcityWeight) * 100}%` }} className="h-full bg-amber-400 rounded-full" />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-ocean-950/60 border border-ocean-800 space-y-1">
              <div className="flex justify-between font-bold">
                <span className="text-white">Purchase Intent</span>
                <span className="text-emerald-400 font-mono">{b.purchaseIntent} / {weights.purchaseIntentWeight} pts</span>
              </div>
              <div className="w-full h-1.5 bg-ocean-900 rounded-full overflow-hidden">
                <div style={{ width: `${(b.purchaseIntent / weights.purchaseIntentWeight) * 100}%` }} className="h-full bg-emerald-400 rounded-full" />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-ocean-950/60 border border-ocean-800 space-y-1">
              <div className="flex justify-between font-bold">
                <span className="text-white">Unfulfilled Demand</span>
                <span className="text-purple-400 font-mono">{b.unfulfilledDemand} / {weights.unfulfilledDemandWeight} pts</span>
              </div>
              <div className="w-full h-1.5 bg-ocean-900 rounded-full overflow-hidden">
                <div style={{ width: `${(b.unfulfilledDemand / weights.unfulfilledDemandWeight) * 100}%` }} className="h-full bg-purple-400 rounded-full" />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-ocean-950/60 border border-ocean-800 space-y-1">
              <div className="flex justify-between font-bold">
                <span className="text-white">Trend Velocity</span>
                <span className="text-rose-400 font-mono">{b.trendStrength} / {weights.trendWeight} pts</span>
              </div>
              <div className="w-full h-1.5 bg-ocean-900 rounded-full overflow-hidden">
                <div style={{ width: `${(b.trendStrength / weights.trendWeight) * 100}%` }} className="h-full bg-rose-400 rounded-full" />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-ocean-950/60 border border-ocean-800 space-y-1">
              <div className="flex justify-between font-bold">
                <span className="text-white">Price Opportunity</span>
                <span className="text-blue-400 font-mono">{b.priceOpportunity} / {weights.priceWeight} pts</span>
              </div>
              <div className="w-full h-1.5 bg-ocean-900 rounded-full overflow-hidden">
                <div style={{ width: `${(b.priceOpportunity / weights.priceWeight) * 100}%` }} className="h-full bg-blue-400 rounded-full" />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-ocean-950/60 border border-ocean-800 space-y-1">
              <div className="flex justify-between font-bold">
                <span className="text-white">Location Strength</span>
                <span className="text-orange-400 font-mono">{b.locationStrength} / {weights.locationWeight} pts</span>
              </div>
              <div className="w-full h-1.5 bg-ocean-900 rounded-full overflow-hidden">
                <div style={{ width: `${(b.locationStrength / weights.locationWeight) * 100}%` }} className="h-full bg-orange-400 rounded-full" />
              </div>
            </div>
          </div>
        </div>

        {/* Raw Signal Telemetry Matrix */}
        <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-ocean-800 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Underlying Telemetry & Signals
              </h2>
            </div>
            <span className="text-xs text-slate-400">Total N = {opp.sample_size}</span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-ocean-950/80 border border-ocean-800">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Searches</span>
              <p className="text-base font-bold text-white">{d.searchesCount}</p>
              <p className="text-[10px] text-slate-500">{d.uniqueSearchers} unique searchers</p>
            </div>

            <div className="p-3 rounded-xl bg-ocean-950/80 border border-ocean-800">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Product Views</span>
              <p className="text-base font-bold text-white">{d.viewsCount}</p>
              <p className="text-[10px] text-slate-500">{d.wishlistCount} wishlist adds</p>
            </div>

            <div className="p-3 rounded-xl bg-ocean-950/80 border border-ocean-800">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Purchase Requests</span>
              <p className="text-base font-bold text-cyanGlow">{d.purchaseRequestsCount}</p>
              <p className="text-[10px] text-slate-500">{d.buyNowCount} buy now clicks</p>
            </div>

            <div className="p-3 rounded-xl bg-ocean-950/80 border border-ocean-800">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Unmet Inquiries</span>
              <p className="text-base font-bold text-purple-400">
                {d.availabilityRequestsCount + d.demandRequestsCount}
              </p>
              <p className="text-[10px] text-slate-500">{d.availabilityRequestsCount} restock &bull; {d.demandRequestsCount} broadcast</p>
            </div>

            <div className="p-3 rounded-xl bg-ocean-950/80 border border-ocean-800">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Active Breeders</span>
              <p className="text-base font-bold text-white">
                {s.activeSellersCount === 0 ? <span className="text-rose-400">0 Sellers</span> : `${s.activeSellersCount} Seller(s)`}
              </p>
              <p className="text-[10px] text-slate-500">{s.activeListingsCount} active listings</p>
            </div>

            <div className="p-3 rounded-xl bg-ocean-950/80 border border-ocean-800">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Observed Price Range</span>
              <p className="text-base font-bold text-emerald-400">
                {p.medianObservedPrice ? `₹${p.medianObservedPrice} median` : 'Limited'}
              </p>
              <p className="text-[10px] text-slate-500">
                {p.minObservedPrice ? `₹${p.minObservedPrice}–₹${p.maxObservedPrice}` : 'No active listings'}
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-ocean-950/90 border border-ocean-800 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Trend Velocity Context</span>
            <p className="text-xs text-slate-300">{t.trendSummary}</p>
          </div>
        </div>
      </div>

      {/* Limitations & Questions to Investigate */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Limitations & Caveats */}
        <div className="glass-panel p-6 rounded-3xl border border-amber-900/40 space-y-3 shadow-xl">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-amber-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Analytical Limitations & Caveats
            </h2>
          </div>
          <ul className="list-disc list-inside space-y-2 text-xs text-slate-300 leading-relaxed">
            {opp.limitations.map((lim, i) => (
              <li key={i}>{lim}</li>
            ))}
          </ul>
        </div>

        {/* Suggested Next Investigations */}
        <div className="glass-panel p-6 rounded-3xl border border-cyan-900/40 space-y-3 shadow-xl">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-cyanGlow" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Suggested Next Investigations
            </h2>
          </div>
          <ul className="list-disc list-inside space-y-2 text-xs text-slate-300 leading-relaxed">
            {opp.suggested_investigation.map((inv, i) => (
              <li key={i}>{inv}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Admin Workflow: Notes & Manual Validation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Internal Admin Notes */}
        <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Internal Admin Notes
            </h2>
            <span className="text-[10px] text-slate-400">Private to Administrators</span>
          </div>

          <textarea
            rows={4}
            value={adminNote}
            onChange={(e) => setAdminNote(e.target.value)}
            placeholder="Add internal breeder outreach notes, wholesale cost checks, or delivery insights..."
            className="w-full bg-ocean-950 border border-ocean-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyanGlow"
          />

          <div className="flex items-center justify-between">
            <button
              onClick={handleSaveNotes}
              className="px-4 py-2 rounded-xl bg-ocean-900 text-cyanGlow border border-cyan-500/40 text-xs font-bold hover:bg-ocean-800 flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Save Notes</span>
            </button>
            {saveFeedback && <span className="text-xs text-emerald-400 font-semibold">{saveFeedback}</span>}
          </div>
        </div>

        {/* Manual Validation Workflow */}
        <div className="glass-panel p-6 rounded-3xl border border-emerald-900/50 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Manual Market Validation Flow
            </h2>
            <span className="text-[10px] text-emerald-300 font-bold bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
              Current: {status}
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Once you speak with local breeders or verify physical supply availability in this taluk, document your findings below to mark as VALIDATED.
          </p>

          <textarea
            rows={3}
            value={validationNote}
            onChange={(e) => setValidationNote(e.target.value)}
            placeholder="Document external verification details (e.g. spoken with Puttur breeder, wholesale supply secured)..."
            className="w-full bg-ocean-950 border border-ocean-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
          />

          <div className="flex items-center justify-between">
            <button
              onClick={handleValidate}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 shadow-glow-cyan transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Mark Opportunity as VALIDATED</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
