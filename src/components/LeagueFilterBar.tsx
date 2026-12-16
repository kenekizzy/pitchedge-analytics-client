'use client';

import { RefreshCw, Search, Trophy } from 'lucide-react';
import { useMemo } from 'react';
import {
  CategoryFilterValue,
  COMPETITION_CATEGORIES,
  DOMESTIC_CUP_CATALOG,
  LEAGUE_CATALOG,
  LeagueMeta,
  SUB_LEAGUE_CATALOG,
  TOP_LEAGUE_CATALOG,
  UEFA_COMPETITION_CATALOG,
} from '@/lib/leagues';
import { CompetitionCategory } from '@/types/football';

interface LeagueFilterBarProps {
  selectedCategory: CategoryFilterValue;
  onSelectCategory: (cat: CategoryFilterValue) => void;
  selectedLeague: string;
  onSelectLeague: (code: string) => void;
  days: number;
  onDaysChange: (days: number) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  countsByCategory: Record<CompetitionCategory, number>;
  countsByLeague: Record<string, number>;
  totalCount: number;
  loading: boolean;
  onRefresh: () => void;
}

const CATALOG_BY_CATEGORY: Record<CompetitionCategory, LeagueMeta[]> = {
  uefa: UEFA_COMPETITION_CATALOG,
  top_league: TOP_LEAGUE_CATALOG,
  sub_league: SUB_LEAGUE_CATALOG,
  domestic_cup: DOMESTIC_CUP_CATALOG,
};

function getPillActiveClass(category: CompetitionCategory): string {
  switch (category) {
    case 'uefa':
      return 'bg-indigo-500 text-white font-semibold';
    case 'sub_league':
      return 'bg-sky-500 text-slate-950 font-semibold';
    case 'domestic_cup':
      return 'bg-amber-500 text-slate-950 font-semibold';
    case 'top_league':
    default:
      return 'bg-emerald-500 text-slate-950 font-semibold';
  }
}

export function LeagueFilterBar({
  selectedCategory,
  onSelectCategory,
  selectedLeague,
  onSelectLeague,
  days,
  onDaysChange,
  searchQuery,
  onSearchChange,
  countsByCategory,
  countsByLeague,
  totalCount,
  loading,
  onRefresh,
}: LeagueFilterBarProps) {
  const visibleCompetitions = useMemo(() => {
    if (selectedCategory === 'ALL') {
      // Only show competitions that actually have fixtures in the current date window,
      // sorted by fixture count descending (tie-broken by catalog order).
      return LEAGUE_CATALOG.filter((lg) => (countsByLeague[lg.code] ?? 0) > 0).sort(
        (a, b) => (countsByLeague[b.code] ?? 0) - (countsByLeague[a.code] ?? 0),
      );
    }
    return CATALOG_BY_CATEGORY[selectedCategory];
  }, [selectedCategory, countsByLeague]);

  const activeCategoryCount =
    selectedCategory === 'ALL' ? totalCount : (countsByCategory[selectedCategory] ?? 0);

  const activeCategoryMeta =
    COMPETITION_CATEGORIES.find((c) => c.key === selectedCategory) ?? COMPETITION_CATEGORIES[0];

  return (
    <div className="space-y-2.5 rounded-2xl bg-pitch-900/90 p-3.5 ring-1 ring-slate-800/90">
      {/* Search, Date Window & Refresh */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 basis-[170px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search team, cup, or venue..."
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

      {/* Row 1: Sticky Category Tabs */}
      <div
        role="tablist"
        aria-label="Competition Categories"
        className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5"
      >
        {COMPETITION_CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.key;
          const count =
            cat.key === 'ALL' ? totalCount : (countsByCategory[cat.key] ?? 0);

          return (
            <button
              key={cat.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectCategory(cat.key)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs transition ${
                isActive
                  ? cat.activeClass
                  : 'bg-pitch-950 font-medium text-slate-300 ring-1 ring-slate-800 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {cat.key === 'domestic_cup' && (
                <Trophy
                  className={`h-3 w-3 ${isActive ? 'text-slate-950' : 'text-amber-400'}`}
                />
              )}
              <span>{cat.label}</span>
              <span
                className={`rounded px-1 py-0.5 text-[10px] tabular-nums ${
                  isActive
                    ? cat.key === 'uefa'
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-950/20 text-slate-950'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Row 2: Scoped Competition Pills */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-slate-800/70 pt-2 pb-0.5">
        <button
          type="button"
          onClick={() => onSelectLeague('ALL')}
          className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
            selectedLeague === 'ALL'
              ? activeCategoryMeta.activeClass
              : 'bg-pitch-950 text-slate-300 ring-1 ring-slate-800 hover:bg-slate-800'
          }`}
        >
          All {selectedCategory === 'ALL' ? '' : activeCategoryMeta.shortLabel} ({activeCategoryCount})
        </button>

        {visibleCompetitions.map((lg) => {
          const count = countsByLeague[lg.code] ?? 0;
          const active = selectedLeague === lg.code;
          const pillActive = getPillActiveClass(lg.category);

          return (
            <button
              key={lg.code}
              type="button"
              onClick={() => onSelectLeague(lg.code)}
              className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                active
                  ? pillActive
                  : count === 0
                    ? 'bg-pitch-950/60 text-slate-500 ring-1 ring-slate-800/70 hover:bg-slate-800/70 hover:text-slate-300'
                    : 'bg-pitch-950 text-slate-300 ring-1 ring-slate-800 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {lg.category === 'domestic_cup' && (
                <Trophy
                  className={`h-2.5 w-2.5 shrink-0 ${
                    active ? 'text-slate-950' : 'text-amber-400/80'
                  }`}
                />
              )}
              <span>{lg.shortLabel}</span>
              <span
                className={`ml-0.5 rounded px-1 py-0.5 text-[10px] tabular-nums ${
                  active
                    ? lg.category === 'uefa'
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-950/20 text-slate-950'
                    : 'bg-slate-800/90 text-slate-400'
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
