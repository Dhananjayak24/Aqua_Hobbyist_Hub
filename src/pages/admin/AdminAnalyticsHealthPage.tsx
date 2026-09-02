import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { analyticsService } from '../../services/analyticsService';
import { AnalyticsHealthReport } from '../../types/analytics';
import {
  Activity,
  CheckCircle,
  AlertTriangle,
  AlertOctagon,
  RefreshCw,
  Eye,
  Search,
  ShoppingCart,
  Heart,
  Send,
  MessageCircle,
  Phone,
  Shield,
  Layers,
  Sparkles,
  Info,
  Clock,
} from 'lucide-react';

export const AdminAnalyticsHealthPage: React.FC = () => {
  const [report, setReport] = useState<AnalyticsHealthReport>(() => dbService.getAnalyticsHealthReport());
  const [isTestMode, setIsTestMode] = useState<boolean>(() => analyticsService.isTestMode());
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadData = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setReport(dbService.getAnalyticsHealthReport());
      setIsRefreshing(false);
    }, 300);
  };

  const handleToggleTestMode = () => {
    const next = !isTestMode;
    setIsTestMode(next);
    analyticsService.setTestMode(next);
    loadData();
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalEvents = report.total_events;

  const eventCategoryIcons: Record<string, React.ReactNode> = {
    SESSION_STARTED: <Activity className="w-4 h-4 text-blue-400" />,
    PAGE_VIEW: <Eye className="w-4 h-4 text-slate-400" />,
    LOCATION_SELECTED: <Layers className="w-4 h-4 text-cyanGlow" />,
    SEARCH: <Search className="w-4 h-4 text-cyanGlow" />,
    ZERO_RESULT_SEARCH: <AlertTriangle className="w-4 h-4 text-amber-400" />,
    PRODUCT_VIEW: <Eye className="w-4 h-4 text-emerald-400" />,
    OUT_OF_STOCK_VIEW: <Clock className="w-4 h-4 text-amber-400" />,
    WISHLIST_ADD: <Heart className="w-4 h-4 text-rose-400" />,
    CART_ADD: <ShoppingCart className="w-4 h-4 text-teal-400" />,
    BUY_NOW_CLICK: <Sparkles className="w-4 h-4 text-amber-300" />,
    PURCHASE_REQUEST_STARTED: <Send className="w-4 h-4 text-cyanGlow" />,
    PURCHASE_REQUEST_CREATED: <Send className="w-4 h-4 text-emerald-400" />,
    PURCHASE_REQUEST_VIEWED: <Eye className="w-4 h-4 text-sky-400" />,
    PURCHASE_REQUEST_ACCEPTED: <CheckCircle className="w-4 h-4 text-emerald-400" />,
    PURCHASE_REQUEST_REJECTED: <AlertOctagon className="w-4 h-4 text-rose-400" />,
    PURCHASE_REQUEST_COMPLETED: <CheckCircle className="w-4 h-4 text-emerald-300" />,
    WHATSAPP_CLICK: <MessageCircle className="w-4 h-4 text-emerald-400" />,
    SELLER_PHONE_CLICK: <Phone className="w-4 h-4 text-blue-400" />,
    AVAILABILITY_REQUEST_CREATED: <Clock className="w-4 h-4 text-amber-400" />,
    DEMAND_REQUEST_CREATED: <Sparkles className="w-4 h-4 text-cyanGlow" />,
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-aqua-500/10 text-cyanGlow border border-aqua-500/20">
              PHASE 5 DATA ENGINE
            </span>
            {isTestMode && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                TEST MODE ACTIVE
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
            Analytics & Ingestion Health
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Monitoring data quality, canonical event integrity, actor segregation & privacy safeguards
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleTestMode}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
              isTestMode
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                : 'bg-ocean-900/60 border-ocean-700 text-slate-400 hover:text-white'
            }`}
          >
            {isTestMode ? 'Disable Test Mode' : 'Enable Test Mode'}
          </button>

          <Link
            to="/admin/analytics/events"
            className="px-4 py-2 rounded-xl bg-ocean-800 hover:bg-ocean-700 text-white text-xs font-semibold border border-ocean-700 transition-all flex items-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Event Explorer</span>
          </Link>

          <button
            onClick={loadData}
            disabled={isRefreshing}
            className="p-2 rounded-xl bg-ocean-800 hover:bg-ocean-700 text-slate-300 hover:text-white border border-ocean-700 transition-all disabled:opacity-50"
            title="Refresh Ingestion Metrics"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Governance & Privacy Notice */}
      <div className="p-4 rounded-2xl bg-ocean-900/60 border border-ocean-800 text-xs text-slate-300 flex items-start gap-3">
        <Shield className="w-5 h-5 text-cyanGlow flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold text-white flex items-center gap-2">
            <span>First-Party Data Governance & Privacy Guarantee</span>
            <span className="text-[10px] text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/20">
              Compliant
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            All behavioral telemetry is collected first-party without external trackers. No passwords, OTPs, auth tokens, phone numbers, emails, or raw GPS coordinates are ever stored in event logs. Admin actions and seller self-views are automatically segregated.
          </p>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Events */}
        <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Events</span>
            <Activity className="w-4 h-4 text-cyanGlow" />
          </div>
          <div className="text-3xl font-extrabold text-white">{report.total_events.toLocaleString()}</div>
          <div className="text-[11px] text-slate-400">
            <span className="text-emerald-400 font-semibold">{report.successful_writes}</span> successful writes
          </div>
        </div>

        {/* Events Today */}
        <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Logged Today</span>
            <Clock className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">{report.events_today.toLocaleString()}</div>
          <div className="text-[11px] text-slate-400">
            <span>{report.events_this_week.toLocaleString()} this past week</span>
          </div>
        </div>

        {/* Ingestion Health */}
        <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Ingestion Health</span>
            {report.failed_writes === 0 ? (
              <CheckCircle className="w-4 h-4 text-emerald-400" />
            ) : (
              <AlertOctagon className="w-4 h-4 text-rose-400" />
            )}
          </div>
          <div className="text-3xl font-extrabold text-emerald-400">
            {report.failed_writes === 0 ? '100%' : `${Math.round((report.successful_writes / (report.successful_writes + report.failed_writes)) * 100)}%`}
          </div>
          <div className="text-[11px] text-slate-400">
            {report.failed_writes === 0 ? (
              <span className="text-emerald-400">0 write errors recorded</span>
            ) : (
              <span className="text-rose-400">{report.failed_writes} write errors logged</span>
            )}
          </div>
        </div>

        {/* Actor Breakdown */}
        <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Actor Breakdown</span>
            <Layers className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold text-white flex items-center gap-2">
            <span className="text-cyanGlow">{report.actor_breakdown.buyer}B</span>
            <span className="text-slate-600">•</span>
            <span className="text-amber-400">{report.actor_breakdown.seller}S</span>
            <span className="text-slate-600">•</span>
            <span className="text-purple-400">{report.actor_breakdown.admin}A</span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-400">{report.actor_breakdown.anonymous}Anon</span>
          </div>
          <div className="text-[11px] text-slate-400">
            <span>Buyers & Anonymous: {Math.round(((report.actor_breakdown.buyer + report.actor_breakdown.anonymous) / Math.max(1, totalEvents)) * 100)}%</span>
          </div>
        </div>
      </div>

      {/* Quality Sanity Checks & Flags */}
      <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyanGlow" />
              <span>Data Quality & Sanity Guardrails</span>
            </h3>
            <p className="text-xs text-slate-400">
              Automated analytical filtering checks ensuring reliable future demand calculations
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            Sanity Active
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="p-3.5 rounded-2xl bg-ocean-900/50 border border-ocean-800/80 space-y-1 text-center">
            <div className="text-[11px] text-slate-400">Missing Headers</div>
            <div className={`text-lg font-bold ${report.quality_flags.missing_required_fields === 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {report.quality_flags.missing_required_fields}
            </div>
            <div className="text-[10px] text-slate-500">Target: 0</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-ocean-900/50 border border-ocean-800/80 space-y-1 text-center">
            <div className="text-[11px] text-slate-400">Seller Self-Views</div>
            <div className="text-lg font-bold text-amber-300">
              {report.quality_flags.seller_self_activity}
            </div>
            <div className="text-[10px] text-slate-500">Auto-Segregated</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-ocean-900/50 border border-ocean-800/80 space-y-1 text-center">
            <div className="text-[11px] text-slate-400">Admin Browsing</div>
            <div className="text-lg font-bold text-purple-300">
              {report.quality_flags.admin_activity}
            </div>
            <div className="text-[10px] text-slate-500">Excluded from Demand</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-ocean-900/50 border border-ocean-800/80 space-y-1 text-center">
            <div className="text-[11px] text-slate-400">Test Account Data</div>
            <div className="text-lg font-bold text-sky-300">
              {report.quality_flags.test_events}
            </div>
            <div className="text-[10px] text-slate-500">Flagged is_test</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-ocean-900/50 border border-ocean-800/80 space-y-1 text-center">
            <div className="text-[11px] text-slate-400">Duplicate Views</div>
            <div className="text-lg font-bold text-slate-300">
              {report.quality_flags.duplicate_warnings}
            </div>
            <div className="text-[10px] text-slate-500">&lt;15s Throttled</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-ocean-900/50 border border-ocean-800/80 space-y-1 text-center">
            <div className="text-[11px] text-slate-400">Zero-Result Searches</div>
            <div className="text-lg font-bold text-cyanGlow">
              {report.quality_flags.zero_result_searches}
            </div>
            <div className="text-[10px] text-slate-500">Unmet Demand Signal</div>
          </div>
        </div>
      </div>

      {/* Anomalies / Instrumentation Warnings */}
      {report.anomalies.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>Telemetry Health Observations & Alerts ({report.anomalies.length})</span>
          </h3>
          <div className="space-y-2">
            {report.anomalies.map((a) => (
              <div
                key={a.id}
                className={`p-4 rounded-2xl border flex items-start gap-3 ${
                  a.level === 'ALERT'
                    ? 'bg-rose-950/40 border-rose-800/80 text-rose-200'
                    : a.level === 'WARNING'
                    ? 'bg-amber-950/40 border-amber-800/80 text-amber-200'
                    : 'bg-ocean-900/60 border-ocean-800 text-slate-300'
                }`}
              >
                {a.level === 'ALERT' ? (
                  <AlertOctagon className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
                ) : a.level === 'WARNING' ? (
                  <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                ) : (
                  <Info className="w-5 h-5 text-cyanGlow flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="text-xs font-bold text-white">{a.title}</div>
                  <div className="text-[11px] opacity-90 mt-0.5">{a.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Canonical Event Type Coverage Matrix */}
      <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyanGlow" />
              <span>Canonical Event Taxonomy Coverage</span>
            </h3>
            <p className="text-xs text-slate-400">
              Verified count of structured events across discovery, purchase intent, breeder contact, and unmet demand
            </p>
          </div>
          <span className="text-xs text-slate-400">
            {Object.keys(report.event_types_count).length} Active Event Types
          </span>
        </div>

        {totalEvents === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            No analytics data yet. Complete buyer interactions on the marketplace to record real events.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(report.event_types_count)
              .sort((a, b) => b[1] - a[1])
              .map(([eventName, count]) => {
                const pct = Math.round((count / totalEvents) * 100);
                const icon = eventCategoryIcons[eventName] || <Activity className="w-4 h-4 text-slate-400" />;

                return (
                  <div
                    key={eventName}
                    className="p-3.5 rounded-2xl bg-ocean-900/60 border border-ocean-800/80 flex items-center justify-between hover:border-ocean-700 transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded-xl bg-ocean-950 border border-ocean-800 flex-shrink-0">
                        {icon}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{eventName}</div>
                        <div className="text-[10px] text-slate-400">{pct}% of total traffic</div>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0 pl-2">
                      <div className="text-sm font-extrabold text-cyanGlow">{count.toLocaleString()}</div>
                      <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold bg-ocean-950 text-slate-400 border border-ocean-800">
                        Active
                      </span>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {/* Orphaned Media Diagnostic Panel */}
      <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyanGlow" />
              <span>Storage & Media Integrity Scanner</span>
            </h3>
            <p className="text-xs text-slate-400">
              Scans all active listing photos, breeder KYC documents, and promotion banners to verify referential integrity
            </p>
          </div>
          {(() => {
            const mediaReport = dbService.getOrphanedMediaReport();
            return (
              <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                mediaReport.orphanedReferences.length === 0
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : 'bg-amber-500/10 text-amber-300 border-amber-500/20'
              }`}>
                {mediaReport.orphanedReferences.length === 0 ? 'All Media Bound' : `${mediaReport.orphanedReferences.length} Orphaned Files`}
              </span>
            );
          })()}
        </div>

        {(() => {
          const mediaReport = dbService.getOrphanedMediaReport();
          return (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-ocean-900/50 border border-ocean-800/80 text-center">
                  <div className="text-[11px] text-slate-400">Total Media References</div>
                  <div className="text-lg font-bold text-white">{mediaReport.totalMediaReferences}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-ocean-900/50 border border-ocean-800/80 text-center">
                  <div className="text-[11px] text-slate-400">Valid Bound Media</div>
                  <div className="text-lg font-bold text-emerald-400">{mediaReport.validMediaCount}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-ocean-900/50 border border-ocean-800/80 text-center">
                  <div className="text-[11px] text-slate-400">Orphaned Media</div>
                  <div className={`text-lg font-bold ${mediaReport.orphanedReferences.length === 0 ? 'text-emerald-400' : 'text-amber-300'}`}>
                    {mediaReport.orphanedReferences.length}
                  </div>
                </div>
              </div>

              {mediaReport.orphanedReferences.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-800/60 space-y-2">
                  <div className="text-xs font-bold text-amber-300">Orphaned File Audit Log:</div>
                  <ul className="text-[11px] text-slate-300 space-y-1">
                    {mediaReport.orphanedReferences.map((ref, i) => (
                      <li key={i} className="flex items-center justify-between">
                        <span className="font-mono text-[10px] text-amber-200 truncate max-w-xs">{ref.path}</span>
                        <span className="text-slate-400">{ref.reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })()}
      </div>
    </div>
  );
};
