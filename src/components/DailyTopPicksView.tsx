'use client';

import {
  AlertTriangle,
  ChevronRight,
  Clock,
  Flame,
  Loader2,
  RefreshCw,
  Trophy,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { getDailyTopPicks } from '@/lib/api';
import {
  CategoryFilterValue,
  getLeagueMeta,
  isCupCompetition,
  resolveCompetitionCategory,
} from '@/lib/leagues';
import { useSlowLoading } from '@/lib/useSlowLoading';
import {
  DailyTopResponse,
  MarketGroupKey,
  SelectedMatchContext,
} from '@/types/football';
import { TeamBadge } from './TeamBadge';

interface DailyTopPicksViewProps {
  selectedKey: string | null;
  onSelectPick: (ctx: SelectedMatchContext, key: string) => void;
}

const DAILY_CATEGORY_FILTERS: Array<{
  key: CategoryFilterValue;
  label: string;
  activeClass: string;
}> = [
  { key: 'ALL', label: 'All', activeClass: 'bg-emerald-500 text-slate-950 font-semibold' },
  {
    key: 'top_league',
    label: 'Top 10',
    activeClass: 'bg-emerald-500 text-slate-950 font-semibold',
  },
  {
    key: 'sub_league',
    label: 'Sub-Leagues',
    activeClass: 'bg-sky-500 text-slate-950 font-semibold',
  },
  {
    key: 'domestic_cup',
    label: 'Domestic Cups',
    activeClass: 'bg-amber-500 text-slate-950 font-semibold',
  },
  { key: 'uefa', label: 'UEFA', activeClass: 'bg-indigo-500 text-white font-semibold' },
];

const MARKET_FILTERS: Array<{ key: 'ALL' | MarketGroupKey; label: string }> = [
  { key: 'ALL', label: 'All 7 Markets' },
  { key: 'MATCH_RESULT_1X2', label: '1X2' },
  { key: 'DOUBLE_CHANCE', label: 'Double Chance' },
  { key: 'GOALS_OVER_UNDER', label: 'Goals O/U' },
  { key: 'BTTS', label: 'BTTS' },
  { key: 'FIRST_HALF_OVER_UNDER', label: '1st Half' },
  { key: 'BOOKINGS_OVER_UNDER', label: 'Bookings' },
  { key: 'CORNERS_OVER_UNDER', label: 'Corners' },
];

function formatDayTab(dateStr: string): string {
  const d = new Date(`${dateStr}T12:00:00Z`);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function formatLocalTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function DailyTopPicksView({ selectedKey, onSelectPick }: DailyTopPicksViewProps) {
  const [days, setDays] = useState(7);
  const [mode, setMode] = useState<'actionable' | 'raw'>('actionable');
  const [category, setCategory] = useState<CategoryFilterValue>('ALL');
  const [market, setMarket] = useState<'ALL' | MarketGroupKey>('ALL');
  const [data, setData] = useState<DailyTopResponse | null>(null);
  const [activeDate, setActiveDate] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isSlowLoading = useSlowLoading(loading, 4000);

  const loadDailyTop = useCallback(
    async (fresh = false) => {
      setLoading(true);
      setError(null);
      try {
        const res = await getDailyTopPicks({
          days,
          limit: 10,
          mode,
          market,
          category,
          fresh,
        });
        setData(res);
        setActiveDate((prev) => {
          if (prev && res.days.some((d) => d.date === prev)) return prev;
          return res.days[0]?.date ?? null;
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to compute Daily Top 10');
      } finally {
        setLoading(false);
      }
    },
    [days, mode, market, category],
  );

  useEffect(() => {
    void loadDailyTop(false);
  }, [loadDailyTop]);

  const currentDay = data?.days.find((d) => d.date === activeDate) ?? data?.days[0] ?? null;

  return (
    <div className="space-y-4">
      {/* Controls Card */}
      <div className="space-y-3 rounded-2xl bg-pitch-900/95 p-4 ring-1 ring-slate-800/90">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-400" />
            <div>
              <h2 className="text-sm font-bold text-white">Daily Top 10 Picks</h2>
              <p className="text-[11px] text-slate-400">
                Most probable market per match across UEFA, Top 10, Sub-Leagues &amp; Cups
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadDailyTop(true)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-pitch-950 px-2.5 py-1.5 text-xs font-medium text-slate-300 ring-1 ring-slate-800 hover:bg-slate-800 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Mode + Days */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex rounded-xl bg-pitch-950 p-1 ring-1 ring-slate-800">
            <button
              type="button"
              onClick={() => setMode('actionable')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                mode === 'actionable'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Smart Picks (≤87%)
            </button>
            <button
              type="button"
              onClick={() => setMode('raw')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                mode === 'raw'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Highest Raw %
            </button>
          </div>

          <div className="flex rounded-xl bg-pitch-950 p-1 ring-1 ring-slate-800">
            {[7, 10].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  days === d ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {d}d
              </button>
            ))}
          </div>
        </div>

        {/* Competition Category Filter Pills */}
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
          {DAILY_CATEGORY_FILTERS.map((cf) => {
            const active = category === cf.key;
            return (
              <button
                key={cf.key}
                type="button"
                onClick={() => setCategory(cf.key)}
                className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] transition ${
                  active
                    ? cf.activeClass
                    : 'bg-pitch-950 font-medium text-slate-300 ring-1 ring-slate-800 hover:text-white'
                }`}
              >
                {cf.key === 'domestic_cup' && (
                  <Trophy
                    className={`h-3 w-3 ${active ? 'text-slate-950' : 'text-amber-400'}`}
                  />
                )}
                {cf.label}
              </button>
            );
          })}
        </div>

        {/* Market Filter Pills */}
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-slate-800/70 pt-2 pb-0.5">
          {MARKET_FILTERS.map((mf) => (
            <button
              key={mf.key}
              type="button"
              onClick={() => setMarket(mf.key)}
              className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition ${
                market === mf.key
                  ? 'bg-emerald-500 font-semibold text-slate-950'
                  : 'bg-pitch-950 text-slate-400 ring-1 ring-slate-800 hover:text-slate-200'
              }`}
            >
              {mf.label}
            </button>
          ))}
        </div>

        {/* Day Tabs */}
        {data && data.days.length > 0 && (
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-slate-800/80 pt-3">
            {data.days.map((dayBucket) => {
              const isActive = currentDay?.date === dayBucket.date;
              return (
                <button
                  key={dayBucket.date}
                  type="button"
                  onClick={() => setActiveDate(dayBucket.date)}
                  className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/50'
                      : 'bg-pitch-950 text-slate-400 ring-1 ring-slate-800 hover:text-slate-200'
                  }`}
                >
                  {formatDayTab(dayBucket.date)}
                  <span className="ml-1.5 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                    {dayBucket.top_picks.length}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="space-y-2.5">
          <div className="rounded-xl bg-pitch-900/80 px-4 py-3 text-xs text-slate-300 ring-1 ring-slate-800">
            <div>Scanning upcoming matches and fitting league models in real time...</div>
            {isSlowLoading && (
              <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-amber-300">
                <Loader2 className="h-3 w-3 animate-spin" />
                <span>Waking prediction server — first scan after sleep may take ~30s</span>
              </div>
            )}
          </div>
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl bg-pitch-900/70 ring-1 ring-slate-800"
            />
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-200">
          <div className="flex items-center gap-2 font-bold">
            <AlertTriangle className="h-4 w-4 text-rose-400" />
            Could not generate Daily Top 10
          </div>
          <p className="mt-1 text-rose-300/90">{error}</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && (!currentDay || currentDay.top_picks.length === 0) && (
        <div className="rounded-2xl bg-pitch-900/70 p-6 text-center text-xs text-slate-400 ring-1 ring-slate-800">
          No DB-matched upcoming fixtures found for this filter in the {days}-day window.
        </div>
      )}

      {/* Ranked Top 10 List */}
      {!loading && !error && currentDay && currentDay.top_picks.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1 text-[11px] text-slate-400">
            <span>
              Top <strong className="text-white">{currentDay.top_picks.length}</strong> of{' '}
              {currentDay.total_matches_scanned} matches on {formatDayTab(currentDay.date)}
            </span>
            {data && (
              <span className="font-mono text-[10px] text-slate-500">
                {data.cached ? 'cached' : `${data.compute_time_ms}ms`}
              </span>
            )}
          </div>

          {currentDay.top_picks.map((pick) => {
            const league = getLeagueMeta(pick.league_code);
            const pickCategory = resolveCompetitionCategory(pick);
            const isCup = isCupCompetition(pick.league_code, pick.is_cup, pick.is_european);
            const isDomesticCup = pickCategory === 'domestic_cup';
            const isCrossTier =
              Boolean(pick.home_team.domestic_league) &&
              Boolean(pick.away_team.domestic_league) &&
              pick.home_team.domestic_league !== pick.away_team.domestic_league;
            const key = `daily:${pick.espn_event_id}`;
            const isSelected = selectedKey === key;

            return (
              <button
                key={key}
                type="button"
                onClick={() =>
                  onSelectPick(
                    {
                      espnEventId: pick.espn_event_id,
                      homeDbName: pick.home_team.db_name,
                      awayDbName: pick.away_team.db_name,
                      homeDisplayName: pick.home_team.display_name,
                      awayDisplayName: pick.away_team.display_name,
                      homeLogo: pick.home_team.logo_url,
                      awayLogo: pick.away_team.logo_url,
                      leagueCode: isCup ? undefined : pick.league_code,
                      competitionCode: isCup ? pick.league_code : undefined,
                      leagueName: league.label,
                      category: pickCategory,
                      isCup,
                      isDomesticCup,
                      kickoffUtc: pick.kickoff_utc,
                      venue: pick.venue,
                      lastN: 40,
                    },
                    key,
                  )
                }
                className={`group w-full rounded-2xl p-3.5 text-left transition ${
                  isSelected
                    ? 'bg-emerald-500/10 ring-2 ring-emerald-400/70'
                    : 'bg-pitch-900/95 ring-1 ring-slate-800/90 hover:bg-pitch-800/90 hover:ring-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                        pick.rank <= 3
                          ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/40'
                          : 'bg-pitch-950 text-slate-400 ring-1 ring-slate-800'
                      }`}
                    >
                      #{pick.rank}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${league.badgeClass}`}
                    >
                      {isDomesticCup && <Trophy className="h-2.5 w-2.5 text-amber-300" />}
                      {league.country} • {league.shortLabel}
                    </span>
                    {isCrossTier && (
                      <span className="rounded border border-sky-400/30 bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-200">
                        {pick.home_team.domestic_league} vs {pick.away_team.domestic_league}
                      </span>
                    )}
                    {pick.rivalry_name && (
                      <span
                        title={pick.rivalry_name}
                        className="inline-flex items-center gap-0.5 rounded bg-orange-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-orange-300"
                      >
                        <Flame className="h-2.5 w-2.5" />
                        Derby
                      </span>
                    )}
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-slate-400">
                    <Clock className="h-3 w-3 text-slate-500" />
                    {formatLocalTime(pick.kickoff_utc)}
                  </span>
                </div>

                {/* Teams */}
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-100">
                      <TeamBadge
                        name={pick.home_team.display_name}
                        logoUrl={pick.home_team.logo_url}
                        size="sm"
                      />
                      <span className="truncate">{pick.home_team.display_name}</span>
                      <span className="text-[10px] uppercase text-slate-500">H</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-100">
                      <TeamBadge
                        name={pick.away_team.display_name}
                        logoUrl={pick.away_team.logo_url}
                        size="sm"
                      />
                      <span className="truncate">{pick.away_team.display_name}</span>
                      <span className="text-[10px] uppercase text-slate-500">A</span>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-600 transition group-hover:translate-x-0.5 group-hover:text-slate-300" />
                </div>

                {/* Best Market Pick + Probability Bar */}
                <div className="mt-2.5 rounded-xl bg-pitch-950 px-3 py-2 ring-1 ring-slate-800/80">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase tracking-wider text-slate-500">
                        {pick.market_name.split('(')[0].trim()}
                      </span>
                      <div className="truncate text-sm font-bold text-white">{pick.best_pick}</div>
                    </div>
                    <div className="flex shrink-0 items-baseline gap-1.5 tabular-nums">
                      <span className="text-lg font-extrabold text-emerald-400">
                        {pick.probability_pct.toFixed(1)}%
                      </span>
                      {pick.fair_odds !== null && (
                        <span className="rounded bg-pitch-900 px-1.5 py-0.5 text-[10px] text-slate-400 ring-1 ring-slate-800">
                          @{pick.fair_odds.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                      style={{ width: `${Math.min(100, pick.probability_pct)}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
