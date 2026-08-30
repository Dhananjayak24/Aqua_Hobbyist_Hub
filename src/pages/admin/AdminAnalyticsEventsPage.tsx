import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { AnalyticsEvent, AnalyticsFilterParams } from '../../types/analytics';
import {
  Search,
  Download,
  Eye,
  RefreshCw,
  X,
  Copy,
  Check,
  Shield,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export const AdminAnalyticsEventsPage: React.FC = () => {
  const [filters, setFilters] = useState<AnalyticsFilterParams>({
    event_name: 'ALL',
    actor_type: 'ALL',
    taluk: 'ALL',
    district: 'ALL',
    search_query: '',
  });

  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);
  const [selectedEvent, setSelectedEvent] = useState<AnalyticsEvent | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Fetch filtered paginated data
  const { events, total } = useMemo(() => {
    return dbService.getAnalyticsEvents(filters, page, pageSize);
  }, [filters, page, pageSize]);

  const totalPages = Math.ceil(total / pageSize) || 1;

  const handleFilterChange = (key: keyof AnalyticsFilterParams, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1); // Reset to page 1 on filter
  };

  const handleResetFilters = () => {
    setFilters({
      event_name: 'ALL',
      actor_type: 'ALL',
      taluk: 'ALL',
      district: 'ALL',
      search_query: '',
    });
    setPage(1);
  };

  const handleExportCSV = () => {
    const csvContent = dbService.exportAnalyticsEventsCSV(filters);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `aqua_kudla_events_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyJSON = () => {
    if (!selectedEvent) return;
    navigator.clipboard.writeText(JSON.stringify(selectedEvent, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatIST = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  const getActorBadge = (actor: string, isSelf?: boolean, isAdmin?: boolean) => {
    if (isAdmin || actor === 'ADMIN') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-950/80 text-purple-300 border border-purple-800/80">
          ADMIN
        </span>
      );
    }
    if (actor === 'SELLER') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-950/80 text-amber-300 border border-amber-800/80">
          {isSelf ? 'SELLER (SELF)' : 'SELLER'}
        </span>
      );
    }
    if (actor === 'BUYER') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-950/80 text-cyanGlow border border-aqua-500/30">
          BUYER
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-ocean-900 text-slate-400 border border-ocean-800">
        ANONYMOUS
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Link
              to="/admin/analytics/health"
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-cyanGlow"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Ingestion Health</span>
            </Link>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
            Event Explorer
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Inspect canonical raw events, discovery search terms, and direct breeder leads
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-xs shadow-glow-cyan transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Export Privacy-Safe CSV</span>
          </button>
        </div>
      </div>

      {/* Admin Raw Data Warning */}
      <div className="p-3.5 rounded-2xl bg-ocean-900/50 border border-ocean-800/80 text-xs text-slate-300 flex items-center gap-3">
        <Shield className="w-4 h-4 text-amber-400 flex-shrink-0" />
        <span className="text-[11px] text-slate-400">
          <strong>Administrative Notice:</strong> Behavioral analytics may contain sensitive patterns. Use only for legitimate marketplace operations and aggregated analysis.
        </span>
      </div>

      {/* Filter Toolbar */}
      <div className="glass-panel p-4 sm:p-5 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Keyword Search */}
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search event ID, keyword, product, seller, session..."
              value={filters.search_query || ''}
              onChange={(e) => handleFilterChange('search_query', e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs placeholder:text-slate-500 text-slate-100"
            />
          </div>

          {/* Event Type Filter */}
          <div>
            <select
              value={filters.event_name || 'ALL'}
              onChange={(e) => handleFilterChange('event_name', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl glass-input text-xs text-slate-200"
            >
              <option value="ALL">All Event Types</option>
              <option value="SEARCH">SEARCH</option>
              <option value="ZERO_RESULT_SEARCH">ZERO_RESULT_SEARCH</option>
              <option value="PRODUCT_VIEW">PRODUCT_VIEW</option>
              <option value="OUT_OF_STOCK_VIEW">OUT_OF_STOCK_VIEW</option>
              <option value="WISHLIST_ADD">WISHLIST_ADD</option>
              <option value="CART_ADD">CART_ADD</option>
              <option value="BUY_NOW_CLICK">BUY_NOW_CLICK</option>
              <option value="PURCHASE_REQUEST_STARTED">PURCHASE_REQUEST_STARTED</option>
              <option value="PURCHASE_REQUEST_CREATED">PURCHASE_REQUEST_CREATED</option>
              <option value="PURCHASE_REQUEST_VIEWED">PURCHASE_REQUEST_VIEWED</option>
              <option value="PURCHASE_REQUEST_ACCEPTED">PURCHASE_REQUEST_ACCEPTED</option>
              <option value="PURCHASE_REQUEST_COMPLETED">PURCHASE_REQUEST_COMPLETED</option>
              <option value="WHATSAPP_CLICK">WHATSAPP_CLICK</option>
              <option value="SELLER_PHONE_CLICK">SELLER_PHONE_CLICK</option>
              <option value="AVAILABILITY_REQUEST_CREATED">AVAILABILITY_REQUEST_CREATED</option>
              <option value="DEMAND_REQUEST_CREATED">DEMAND_REQUEST_CREATED</option>
              <option value="LOCATION_SELECTED">LOCATION_SELECTED</option>
              <option value="SESSION_STARTED">SESSION_STARTED</option>
            </select>
          </div>

          {/* Actor Filter */}
          <div>
            <select
              value={filters.actor_type || 'ALL'}
              onChange={(e) => handleFilterChange('actor_type', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl glass-input text-xs text-slate-200"
            >
              <option value="ALL">All Actors</option>
              <option value="BUYER">BUYER</option>
              <option value="SELLER">SELLER</option>
              <option value="ADMIN">ADMIN</option>
              <option value="ANONYMOUS">ANONYMOUS</option>
            </select>
          </div>

          {/* Taluk Filter */}
          <div>
            <select
              value={filters.taluk || 'ALL'}
              onChange={(e) => handleFilterChange('taluk', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl glass-input text-xs text-slate-200"
            >
              <option value="ALL">All Coastal Taluks</option>
              <optgroup label="Dakshina Kannada">
                <option value="Mangalore">Mangalore</option>
                <option value="Puttur">Puttur</option>
                <option value="Bantwal">Bantwal</option>
                <option value="Belthangady">Belthangady</option>
                <option value="Sullia">Sullia</option>
                <option value="Moodbidri">Moodbidri</option>
                <option value="Kadaba">Kadaba</option>
                <option value="Ullal">Ullal</option>
                <option value="Mulki">Mulki</option>
              </optgroup>
              <optgroup label="Udupi">
                <option value="Udupi">Udupi</option>
                <option value="Kundapura">Kundapura</option>
                <option value="Karkala">Karkala</option>
                <option value="Kaup">Kaup</option>
                <option value="Byndoor">Byndoor</option>
                <option value="Brahmavar">Brahmavar</option>
                <option value="Hebri">Hebri</option>
              </optgroup>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-ocean-800/80 text-xs">
          <div className="text-slate-400">
            Showing <strong className="text-white">{events.length}</strong> of{' '}
            <strong className="text-white">{total}</strong> events
          </div>
          <button
            onClick={handleResetFilters}
            className="text-cyanGlow hover:underline text-xs flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reset Filters</span>
          </button>
        </div>
      </div>

      {/* Events Table */}
      <div className="glass-panel rounded-3xl border border-ocean-700/80 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-ocean-900/90 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-ocean-800">
              <tr>
                <th className="py-3.5 px-4">Timestamp (IST)</th>
                <th className="py-3.5 px-4">Event Name</th>
                <th className="py-3.5 px-4">Actor</th>
                <th className="py-3.5 px-4">Location</th>
                <th className="py-3.5 px-4">Details / Context</th>
                <th className="py-3.5 px-4">Device</th>
                <th className="py-3.5 px-4 text-right">Payload</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ocean-800/60">
              {events.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                    No matching events found for the selected filter criteria.
                  </td>
                </tr>
              ) : (
                events.map((e) => (
                  <tr key={e.event_id} className="hover:bg-ocean-900/40 transition-colors">
                    {/* Timestamp */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-200">{formatIST(e.timestamp)}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{e.event_id}</div>
                    </td>

                    {/* Event Name */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-bold text-white text-xs bg-ocean-950 px-2 py-1 rounded-lg border border-ocean-800 inline-block">
                        {e.event_name || e.event_type}
                      </span>
                    </td>

                    {/* Actor */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {getActorBadge(e.actor_type || 'ANONYMOUS', e.self_activity, e.is_admin)}
                    </td>

                    {/* Location */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {e.taluk ? (
                        <div>
                          <div className="font-semibold text-slate-200">{e.taluk}</div>
                          {e.locality && <div className="text-[10px] text-slate-500">{e.locality}</div>}
                        </div>
                      ) : (
                        <span className="text-slate-600 text-[11px]">—</span>
                      )}
                    </td>

                    {/* Details / Context */}
                    <td className="py-3 px-4 max-w-xs truncate">
                      {e.search_query && (
                        <div className="text-xs">
                          <span className="text-slate-500">Query: </span>
                          <span className="text-cyanGlow font-semibold">"{e.search_query}"</span>
                          {e.result_count !== undefined && (
                            <span className="text-[10px] text-slate-400 ml-1.5">({e.result_count} results)</span>
                          )}
                        </div>
                      )}
                      {e.listing_id && (
                        <div className="text-[11px] text-slate-300">
                          <span className="text-slate-500">Listing: </span>
                          <span className="font-mono text-slate-300">{e.listing_id}</span>
                          {e.price !== undefined && (
                            <span className="text-emerald-400 font-bold ml-1.5">₹{e.price}</span>
                          )}
                        </div>
                      )}
                      {e.purchase_request_id && (
                        <div className="text-[11px] text-slate-300">
                          <span className="text-slate-500">Request: </span>
                          <span className="font-mono text-cyanGlow">{e.purchase_request_id}</span>
                        </div>
                      )}
                      {!e.search_query && !e.listing_id && !e.purchase_request_id && (
                        <span className="text-slate-500 text-[11px]">{e.page_url || e.page_type || '—'}</span>
                      )}
                    </td>

                    {/* Device */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-[11px] text-slate-400 capitalize">
                        {e.device_type?.toLowerCase() || 'desktop'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => setSelectedEvent(e)}
                        className="px-2.5 py-1.5 rounded-lg bg-ocean-800 hover:bg-ocean-700 text-slate-200 text-[11px] font-semibold border border-ocean-700 transition-all inline-flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 bg-ocean-950/80 border-t border-ocean-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="bg-ocean-900 border border-ocean-800 rounded-lg px-2 py-1 text-slate-200 text-xs"
            >
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <span>
              Page <strong>{page}</strong> of <strong>{totalPages}</strong>
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="p-1.5 rounded-lg bg-ocean-900 border border-ocean-800 text-slate-300 hover:text-white disabled:opacity-40 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="p-1.5 rounded-lg bg-ocean-900 border border-ocean-800 text-slate-300 hover:text-white disabled:opacity-40 transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Inspect Event Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ocean-950/80 backdrop-blur-sm animate-fade-in">
          <div className="glass-panel p-6 rounded-3xl border border-ocean-700 max-w-2xl w-full space-y-4 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-ocean-800 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-ocean-950 text-cyanGlow border border-ocean-800">
                  {selectedEvent.event_id}
                </span>
                <span className="font-bold text-white text-sm">
                  {selectedEvent.event_name || selectedEvent.event_type}
                </span>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-1">
              <pre className="p-4 rounded-2xl bg-ocean-950 border border-ocean-800 text-slate-300 text-[11px] font-mono whitespace-pre-wrap break-all leading-relaxed">
                {JSON.stringify(selectedEvent, null, 2)}
              </pre>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-ocean-800 flex-shrink-0">
              <div className="text-[11px] text-slate-500">
                Logged {formatIST(selectedEvent.timestamp)} (UTC {selectedEvent.timestamp})
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyJSON}
                  className="px-4 py-2 rounded-xl bg-ocean-800 hover:bg-ocean-700 text-white text-xs font-semibold border border-ocean-700 transition-all flex items-center gap-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy JSON'}</span>
                </button>
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="px-4 py-2 rounded-xl bg-aqua-500 text-ocean-950 text-xs font-bold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
