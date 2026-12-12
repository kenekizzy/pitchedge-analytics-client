'use client';

import { RefreshCw, Search } from 'lucide-react';
import { LEAGUE_CATALOG } from '@/lib/leagues';

interface LeagueFilterBarProps {
  selectedLeague: string;
  onSelectLeague: (code: string) => void;
  days: number;
  onDaysChange: (days: number) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  countsByLeague: Record<string, number>;
  totalCount: number;
  loading: boolean;
  onRefresh: () => void;
}

export function LeagueFilterBar({
  selectedLeague,
  onSelectLeague,
  days,
  onDaysChange,
  searchQuery,
  onSearchChange,
  countsByLeague,
  totalCount,
  loading,
  onRefresh,
}: LeagueFilterBarProps) {
  return (
    <div className="space-y-3 rounded-2xl bg-pitch-900/90 p-3.5 ring-1 ring-slate-800/90">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 basis-[180px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search team or venue..."
            className="w-full rounded-xl bg-pitch-950 py-2.5 pl-9 pr-3 text-sm text-slate-100 placeholder-slate-500 ring-1 ring-slate-800 focus:outline-none focus:ring-emerald-500/50 sm:py-2"
          />
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-pitch-950 p-1 ring-1 ring-slate-800">
          {[7, 10, 14].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onDaysChange(d)}
              className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                days === d
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {d}d
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          title="Fetch fresh schedules from ESPN"
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-pitch-950 px-3 py-2 text-xs font-medium text-slate-300 ring-1 ring-slate-800 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
        <button
          type="button"
          onClick={() => onSelectLeague('ALL')}
          className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            selectedLeague === 'ALL'
              ? 'bg-emerald-500 text-slate-950'
              : 'bg-pitch-950 text-slate-300 ring-1 ring-slate-800 hover:bg-slate-800'
          }`}
        >
          All ({totalCount})
        </button>

        {LEAGUE_CATALOG.map((lg) => {
          const count = countsByLeague[lg.code] ?? 0;
          const active = selectedLeague === lg.code;
          return (
            <button
              key={lg.code}
              type="button"
              onClick={() => onSelectLeague(lg.code)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? 'bg-emerald-500 text-slate-950 font-semibold'
                  : 'bg-pitch-950 text-slate-300 ring-1 ring-slate-800 hover:bg-slate-800'
              }`}
            >
              <span>{lg.label}</span>
              <span
                className={`ml-1.5 rounded px-1 py-0.5 text-[10px] ${
                  active ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
