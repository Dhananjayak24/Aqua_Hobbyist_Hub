import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { marketIntelligenceService } from '../../../services/marketIntelligenceService';
import { MarketIntelligenceFilter } from '../../../types/marketIntelligence';
import { MarketIntelligenceHeader } from '../../../components/admin/marketIntelligence/MarketIntelligenceHeader';
import { MarketIntelligenceNav } from '../../../components/admin/marketIntelligence/MarketIntelligenceNav';
import {
  Clock,
  Calendar,
  TrendingUp,
  Info,
} from 'lucide-react';

export const MarketIntelligenceTimePage: React.FC = () => {
  const [filter, setFilter] = useState<MarketIntelligenceFilter>({
    dateRange: 'LAST_30_DAYS',
    taluk: 'ALL',
    categoryId: 'ALL',
    speciesId: 'ALL',
  });

  const { hourlyDistribution, weekdayDistribution, dailyTrends, monthlySeasonal, hasSufficientSeasonalData } =
    useMemo(() => marketIntelligenceService.getTimeIntelligence(filter), [filter]);

  const maxHourlyCount = Math.max(1, ...hourlyDistribution.map((h) => h.totalEvents));
  const maxWeekdayCount = Math.max(1, ...weekdayDistribution.map((w) => w.totalEvents));

  const handleExportCSV = () => {
    const csv = marketIntelligenceService.exportIntelligenceCSV('DEMAND', filter);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `aqua_kudla_time_intelligence_${filter.dateRange.toLowerCase()}.csv`);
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
          <span className="text-white">Time Trends</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
          Temporal Dynamics & Activity Time Patterns
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Peak browsing hours (IST), weekday distribution, and 7-day rolling traffic trends
        </p>
      </div>

      {/* Global Filter Bar */}
      <MarketIntelligenceHeader
        filter={filter}
        onFilterChange={setFilter}
        onExportCSV={handleExportCSV}
        exportTitle="Export Time Trends CSV"
      />

      {/* Sub-Navigation */}
      <MarketIntelligenceNav />

      {/* Timezone Note */}
      <div className="p-3.5 rounded-2xl bg-ocean-900/50 border border-ocean-800 text-xs text-slate-300 flex items-center gap-3">
        <Clock className="w-4 h-4 text-cyanGlow flex-shrink-0" />
        <span className="text-[11px] text-slate-400">
          <strong>Timezone Standard:</strong> All temporal distributions are converted and presented in local <em>Asia/Kolkata (IST)</em> time.
        </span>
      </div>

      {/* 24-Hour Activity Bar Chart */}
      <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyanGlow" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              24-Hour Peak Activity Distribution (IST)
            </h2>
          </div>
          <span className="text-xs text-slate-400">00:00 to 23:00</span>
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-12 lg:grid-cols-24 gap-1.5 pt-4">
          {hourlyDistribution.map((h) => {
            const pct = Math.round((h.totalEvents / maxHourlyCount) * 100);
            return (
              <div key={h.hour} className="flex flex-col items-center gap-1.5">
                <div className="text-[10px] text-slate-400 font-mono font-bold">
                  {h.totalEvents}
                </div>
                <div className="w-full h-28 bg-ocean-950 rounded-lg p-0.5 flex flex-col justify-end border border-ocean-800">
                  <div
                    style={{ height: `${Math.max(4, pct)}%` }}
                    className="w-full bg-gradient-to-t from-aqua-600 to-cyanGlow rounded transition-all"
                    title={`${h.label}: ${h.totalEvents} events (${h.searches} searches, ${h.views} views, ${h.purchaseRequests} requests)`}
                  />
                </div>
                <div className="text-[10px] text-slate-500 font-mono">{h.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Weekday vs Weekend Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Day-of-Week Distribution
            </h2>
          </div>

          <div className="space-y-2.5">
            {weekdayDistribution.map((w) => {
              const pct = Math.round((w.totalEvents / maxWeekdayCount) * 100);
              return (
                <div key={w.day} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">{w.day}</span>
                    <span className="font-bold text-cyanGlow font-mono">{w.totalEvents} events</span>
                  </div>
                  <div className="w-full h-2.5 bg-ocean-950 rounded-full overflow-hidden border border-ocean-800">
                    <div
                      style={{ width: `${Math.max(2, pct)}%` }}
                      className="h-full bg-gradient-to-r from-aqua-500 to-cyanGlow rounded-full"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Seasonal Baseline Requirement */}
        <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-purple-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Monthly Baseline & Seasonality
            </h2>
          </div>

          {!hasSufficientSeasonalData ? (
            <div className="p-6 rounded-2xl bg-ocean-950/80 border border-ocean-800 text-center space-y-2">
              <Info className="w-6 h-6 text-amber-400 mx-auto" />
              <h3 className="font-bold text-white text-xs">Seasonal Analysis Requires &ge; 3 Months of Historical Data</h3>
              <p className="text-[11px] text-slate-400 max-w-sm mx-auto leading-relaxed">
                To prevent false seasonal claims (e.g. monsoon fish breeding cycles vs school holiday effects), seasonal conclusions require at least 3 full months of observed marketplace events.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {monthlySeasonal.map((m) => (
                <div key={m.month} className="p-3 rounded-xl bg-ocean-950 border border-ocean-800 flex items-center justify-between text-xs">
                  <span className="font-bold text-white">{m.month}</span>
                  <div className="text-slate-300 space-x-3">
                    <span>{m.searches} searches</span>
                    <span>{m.views} views</span>
                    <span className="text-cyanGlow font-bold">{m.purchaseRequests} requests</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 7-Day Moving Average Daily Timeline */}
      <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyanGlow" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Daily Activity Timeline & 7-Day Moving Averages
            </h2>
          </div>
          <span className="text-xs text-slate-400">Smooth baseline trend</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-ocean-900/90 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-ocean-800">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-center">Total Events</th>
                <th className="py-3 px-4 text-center">Searches</th>
                <th className="py-3 px-4 text-center">Product Views</th>
                <th className="py-3 px-4 text-center">Purchase Reqs</th>
                <th className="py-3 px-4 text-right">7-Day Moving Average</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ocean-800/60">
              {dailyTrends.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-xs text-slate-500">
                    No daily events recorded for selected time range.
                  </td>
                </tr>
              ) : (
                dailyTrends.slice(-14).map((d) => (
                  <tr key={d.date} className="hover:bg-ocean-900/40 transition-colors">
                    <td className="py-2.5 px-4 font-bold text-white">{d.label}</td>
                    <td className="py-2.5 px-4 text-center font-mono font-bold text-slate-200">{d.totalEvents}</td>
                    <td className="py-2.5 px-4 text-center text-cyanGlow">{d.searches}</td>
                    <td className="py-2.5 px-4 text-center text-emerald-400">{d.views}</td>
                    <td className="py-2.5 px-4 text-center text-white">{d.purchaseRequests}</td>
                    <td className="py-2.5 px-4 text-right font-mono font-bold text-purple-300">
                      {d.movingAvg7Day} events/day
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
