'use client';

import {
  AlertTriangle,
  Award,
  Calendar,
  Flag,
  Flame,
  Gauge,
  Info,
  Loader2,
  MapPin,
  ShieldAlert,
  SlidersHorizontal,
  Target,
  Trophy,
} from 'lucide-react';
import { getLeagueMeta, isCupCompetition } from '@/lib/leagues';
import { useSlowLoading } from '@/lib/useSlowLoading';
import {
  H2HResponse,
  PredictionResponse,
  SelectedMatchContext,
} from '@/types/football';
import { MarketCard } from './MarketCard';
import { MatchContextPanel } from './MatchContextPanel';
import { ScoreMatrixHeatmap } from './ScoreMatrixHeatmap';
import { TeamBadge } from './TeamBadge';

interface PredictionDashboardProps {
  selected: SelectedMatchContext | null;
  prediction: PredictionResponse | null;
  h2h: H2HResponse | null;
  loading: boolean;
  error: string | null;
  onOpenCustomMatchup?: () => void;
}

export function PredictionDashboard({
  selected,
  prediction,
  h2h,
  loading,
  error,
  onOpenCustomMatchup,
}: PredictionDashboardProps) {
  const isSlowLoading = useSlowLoading(loading, 4000);

  if (!selected) {
    return (
      <div className="flex min-h-[520px] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-800 bg-pitch-900/40 p-10 text-center">
        <div className="h-20 w-20 overflow-hidden rounded-2xl bg-pitch-950 ring-1 ring-emerald-500/35 shadow-lg shadow-emerald-500/15">
          <img
            src="/pitchedge-analytics.jpg"
            alt="PitchEdge Analytics"
            className="h-full w-full scale-125 object-cover"
          />
        </div>
        <h2 className="mt-4 text-lg font-bold text-white">Select a Match to Predict</h2>
        <p className="mt-1.5 max-w-md text-sm text-slate-400">
          Click any upcoming UEFA, Top 10, Sub-League, or Domestic Cup fixture on the left—or switch
          to <strong className="text-slate-200">Custom Matchup</strong>—to run real-time Dixon-Coles
          &amp; Negative Binomial probabilities across all 7 market families.
        </p>
      </div>
    );
  }

  // Unmatched fixture (e.g. early-round domestic cup opponent not stored in Supabase)
  if (selected.unmatchedTeams && selected.unmatchedTeams.length > 0) {
    const compMeta = getLeagueMeta(selected.competitionCode || selected.leagueCode || '');
    const isDomesticCup = selected.isDomesticCup || compMeta.category === 'domestic_cup';

    return (
      <div className="overflow-hidden rounded-3xl border border-amber-500/30 bg-pitch-900/90 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${compMeta.badgeClass}`}
          >
            {isDomesticCup && <Trophy className="h-3.5 w-3.5 text-amber-300" />}
            {compMeta.country} • {compMeta.label}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-200">
            <Info className="h-3.5 w-3.5 text-amber-400" />
            No DB history
          </span>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-4 rounded-2xl bg-pitch-950/80 p-5 ring-1 ring-slate-800/80">
          <div className="flex items-center gap-2.5">
            <TeamBadge name={selected.homeDisplayName} logoUrl={selected.homeLogo} size="md" />
            <span className="text-base font-bold text-white">{selected.homeDisplayName}</span>
          </div>
          <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-slate-400">
            VS
          </span>
          <div className="flex items-center gap-2.5">
            <TeamBadge name={selected.awayDisplayName} logoUrl={selected.awayLogo} size="md" />
            <span className="text-base font-bold text-white">{selected.awayDisplayName}</span>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-4 text-sm text-amber-100">
          <div className="font-semibold text-amber-200">
            {isDomesticCup
              ? 'Lower-tier opponent — no DB history'
              : 'Historical league data unavailable'}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-amber-200/85">
            <strong>{selected.unmatchedTeams.join(' & ')}</strong>{' '}
            {selected.unmatchedTeams.length > 1 ? 'are' : 'is'} not currently stored in the
            17-league historical database (Top 10 European leagues + 7 Big-5/EFL sub-leagues), so
            Dixon-Coles &amp; Negative Binomial probabilities cannot be computed for this tie.
          </p>
        </div>

        {onOpenCustomMatchup && (
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={onOpenCustomMatchup}
              className="inline-flex items-center gap-2 rounded-xl bg-pitch-950 px-3.5 py-2 text-xs font-semibold text-emerald-300 ring-1 ring-slate-800 transition hover:bg-slate-800 hover:text-emerald-200"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Try Custom Matchup
            </button>
          </div>
        )}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-2xl bg-pitch-900/80 px-4 py-3 ring-1 ring-slate-800">
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-xl ring-1 ring-emerald-500/30">
            <img
              src="/pitchedge-analytics.jpg"
              alt="PitchEdge Analytics"
              className="h-full w-full scale-125 animate-pulse object-cover"
            />
          </div>
          <div className="min-w-0 flex-1 text-xs text-slate-300">
            <div>
              Running real-time models for{' '}
              <strong className="text-white">
                {selected.homeDisplayName} vs {selected.awayDisplayName}
              </strong>
              ...
            </div>
            {isSlowLoading && (
              <div className="mt-1 flex items-center gap-1.5 text-[11px] text-amber-300">
                <Loader2 className="h-3 w-3 animate-spin" />
                <span>Waking prediction server — first request after sleep may take ~30s</span>
              </div>
            )}
          </div>
        </div>
        <div className="h-44 animate-pulse rounded-3xl bg-pitch-900/80 ring-1 ring-slate-800" />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 9 }).map((_, idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-2xl bg-pitch-900/70 ring-1 ring-slate-800"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-rose-500/30 bg-rose-500/10 p-6">
        <div className="flex items-center gap-2.5 text-base font-bold text-rose-200">
          <AlertTriangle className="h-5 w-5 text-rose-400" />
          Unable to calculate prediction for {selected.homeDisplayName} vs {selected.awayDisplayName}
        </div>
        <p className="mt-2 text-sm text-rose-300/90">{error}</p>
        <p className="mt-3 text-xs text-slate-400">
          Tip: If one of these teams is newly promoted or uses a different spelling in Supabase, try
          the <strong>Custom Matchup</strong> tab to select the exact database team name directly.
        </p>
      </div>
    );
  }

  if (!prediction) return null;

  const compCode = selected.competitionCode || prediction.matchup.competition || undefined;
  const leagueMeta = getLeagueMeta(compCode || prediction.matchup.home_league);
  const isCup = Boolean(
    prediction.matchup.is_cup ??
      selected.isCup ??
      (compCode ? isCupCompetition(compCode) : false),
  );
  const isDomesticCup = Boolean(
    prediction.matchup.is_domestic_cup ??
      selected.isDomesticCup ??
      leagueMeta.category === 'domestic_cup',
  );
  const homeLeagueMeta = getLeagueMeta(prediction.matchup.home_league);
  const awayLeagueMeta = getLeagueMeta(prediction.matchup.away_league);
  const showTeamTierBadges =
    prediction.matchup.cross_league || isCup || leagueMeta.category === 'sub_league';

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-pitch-900 via-pitch-900 to-emerald-950/30 p-4 ring-1 ring-slate-800 sm:rounded-3xl sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold sm:text-xs ${leagueMeta.badgeClass}`}
            >
              {isDomesticCup && <Trophy className="h-3 w-3 shrink-0 text-amber-300" />}
              <span>
                {leagueMeta.isEuropean || isDomesticCup
                  ? prediction.matchup.cross_league
                    ? `${leagueMeta.country} • ${leagueMeta.label} (${prediction.matchup.home_league} vs ${prediction.matchup.away_league})`
                    : `${leagueMeta.country} • ${leagueMeta.label}`
                  : prediction.matchup.cross_league
                    ? `${prediction.matchup.home_league} vs ${prediction.matchup.away_league} (Cross-League)`
                    : `${leagueMeta.country} • ${leagueMeta.label}`}
              </span>
            </span>

            {prediction.matchup.cross_league && (
              <span className="inline-flex items-center rounded-md border border-sky-400/35 bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-200 sm:text-[11px]">
                Cross-Tier: {prediction.matchup.home_league} vs {prediction.matchup.away_league}
              </span>
            )}

            {prediction.rivalry?.is_rivalry && (
              <span className="inline-flex items-center gap-1 rounded-md border border-orange-500/40 bg-orange-500/15 px-2 py-0.5 text-[11px] font-semibold text-orange-200 sm:text-xs">
                <Flame className="h-3 w-3 text-orange-400" />
                {prediction.rivalry.name} ({prediction.rivalry.tier.replace('_', ' ')})
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2.5 text-[11px] sm:text-xs">
            {selected.kickoffUtc && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-500" />
                {new Date(selected.kickoffUtc).toLocaleString(undefined, {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            )}
            {selected.venue && (
              <span className="hidden items-center gap-1 sm:inline-flex">
                <MapPin className="h-3.5 w-3.5 text-slate-500" />
                {selected.venue}
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:mt-5 sm:gap-4">
          <div className="flex min-w-0 flex-col items-center gap-1.5 text-center sm:flex-row sm:gap-2.5 sm:text-left">
            <TeamBadge name={selected.homeDisplayName} logoUrl={selected.homeLogo} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                  Home
                </span>
                {showTeamTierBadges && (
                  <span
                    title={`${homeLeagueMeta.country} • ${homeLeagueMeta.label}`}
                    className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${homeLeagueMeta.badgeClass}`}
                  >
                    {prediction.matchup.home_league}
                  </span>
                )}
              </div>
              <h2 className="line-clamp-2 break-words text-sm font-extrabold leading-tight text-white sm:text-xl">
                {selected.homeDisplayName}
              </h2>
              {selected.homeDisplayName !== prediction.matchup.home_team && (
                <div className="truncate text-[10px] text-slate-500 sm:text-[11px]">
                  DB: {prediction.matchup.home_team}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center px-1">
            <span className="rounded-full bg-pitch-950 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 ring-1 ring-slate-800 sm:px-3 sm:py-1 sm:text-xs">
              VS
            </span>
            <span className="mt-1 whitespace-nowrap text-[11px] font-semibold tabular-nums text-emerald-400 sm:mt-1.5 sm:text-xs">
              {prediction.expected_stats.home_goals.toFixed(2)} –{' '}
              {prediction.expected_stats.away_goals.toFixed(2)} xG
            </span>
          </div>

          <div className="flex min-w-0 flex-col items-center gap-1.5 text-center sm:flex-row-reverse sm:gap-2.5 sm:text-right">
            <TeamBadge name={selected.awayDisplayName} logoUrl={selected.awayLogo} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-end">
                {showTeamTierBadges && (
                  <span
                    title={`${awayLeagueMeta.country} • ${awayLeagueMeta.label}`}
                    className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${awayLeagueMeta.badgeClass}`}
                  >
                    {prediction.matchup.away_league}
                  </span>
                )}
                <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-400">
                  Away
                </span>
              </div>
              <h2 className="line-clamp-2 break-words text-sm font-extrabold leading-tight text-white sm:text-xl">
                {selected.awayDisplayName}
              </h2>
              {selected.awayDisplayName !== prediction.matchup.away_team && (
                <div className="truncate text-[10px] text-slate-500 sm:text-[11px]">
                  DB: {prediction.matchup.away_team}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Domestic Cup 90-Minute Regulation & Rotation Banner */}
        {isDomesticCup && (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-200">
            <Trophy className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span>
              <strong className="font-semibold text-amber-100">Domestic Cup</strong> • 90-min
              regulation time (mild rotation adjustment applied)
            </span>
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-5 sm:grid-cols-4">
          <div className="rounded-xl bg-pitch-950/80 p-3 ring-1 ring-slate-800/80">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Target className="h-3.5 w-3.5 text-emerald-400" />
              Exp. Total Goals
            </div>
            <div className="mt-1 text-lg font-extrabold tabular-nums text-white">
              {prediction.expected_stats.total_goals.toFixed(2)}
            </div>
          </div>
          <div className="rounded-xl bg-pitch-950/80 p-3 ring-1 ring-slate-800/80">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Gauge className="h-3.5 w-3.5 text-sky-400" />
              Exp. 1st Half Goals
            </div>
            <div className="mt-1 text-lg font-extrabold tabular-nums text-white">
              {prediction.expected_stats.h1_total_goals.toFixed(2)}
            </div>
          </div>
          <div className="rounded-xl bg-pitch-950/80 p-3 ring-1 ring-slate-800/80">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Flag className="h-3.5 w-3.5 text-amber-400" />
              Exp. Total Corners
            </div>
            <div className="mt-1 text-lg font-extrabold tabular-nums text-white">
              {prediction.expected_stats.total_corners.toFixed(2)}
            </div>
          </div>
          <div className="rounded-xl bg-pitch-950/80 p-3 ring-1 ring-slate-800/80">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
              Exp. Total Cards
            </div>
            <div className="mt-1 text-lg font-extrabold tabular-nums text-white">
              {prediction.expected_stats.total_cards.toFixed(2)}
            </div>
          </div>
        </div>

        {prediction.model_diagnostics.warnings.length > 0 && (
          <div className="mt-4 space-y-1 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
            {prediction.model_diagnostics.warnings.map((w, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Top Picks Strip */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Top Picks Across All 7 Markets</h3>
          </div>
          <span className="text-[11px] text-slate-400">
            Best actionable pick per market family
          </span>
        </div>

        <div className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-4 xl:grid-cols-7">
          {prediction.top_picks.map((pick) => (
            <div
              key={pick.market_key}
              className={`w-[162px] shrink-0 snap-start rounded-2xl p-3 ring-1 sm:w-auto ${
                pick.rank === 1
                  ? 'bg-emerald-500/10 ring-emerald-500/40'
                  : 'bg-pitch-900/90 ring-slate-800/90'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-[10px] font-semibold text-slate-400">
                <span className="truncate">{pick.market_name.split('(')[0].trim()}</span>
                <span className="shrink-0 text-slate-500">#{pick.rank}</span>
              </div>
              <div className="mt-1.5 truncate text-xs font-bold text-white" title={pick.pick_label}>
                {pick.pick_label}
              </div>
              <div className="mt-1 flex items-baseline justify-between tabular-nums">
                <span
                  className={`text-base font-extrabold ${
                    pick.probability_pct >= 70
                      ? 'text-emerald-400'
                      : pick.probability_pct >= 55
                        ? 'text-sky-400'
                        : 'text-amber-300'
                  }`}
                >
                  {pick.probability_pct.toFixed(1)}%
                </span>
                {pick.fair_odds !== null && (
                  <span className="text-[10px] text-slate-500">@{pick.fair_odds.toFixed(2)}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7 Grouped Market Cards */}
      <section className="space-y-3">
        <div>
          <h3 className="text-base font-bold text-white">7 Core Betting Markets</h3>
          <p className="text-xs text-slate-400">
            1X2, Double Chance, Goals O/U (0.5–4.5), BTTS, 1H O/U (0.5–2.5), Bookings O/U (2.5–5.5),
            and Corners O/U (6.5–11.5) — based on last {prediction.data_scope.last_n_per_team}{' '}
            matches each, full league strength, H2H, injuries, coaches &amp; rivalry
          </p>
        </div>

        {/* Row 1: Categorical outcome markets (1X2, Double Chance, BTTS) */}
        <div className="grid gap-3 md:grid-cols-3">
          {prediction.markets
            .filter((m) => m.type === 'outcomes')
            .map((market) => (
              <MarketCard key={market.market_key} market={market} />
            ))}
        </div>

        {/* Row 2: Full Over / Under Ladders (Goals, 1H, Bookings, Corners) */}
        <div className="grid gap-3 md:grid-cols-2">
          {prediction.markets
            .filter((m) => m.type === 'over_under_ladder')
            .map((market) => (
              <MarketCard key={market.market_key} market={market} />
            ))}
        </div>
      </section>

      <ScoreMatrixHeatmap
        homeTeam={prediction.matchup.home_team}
        awayTeam={prediction.matchup.away_team}
        matrix={prediction.score_matrix}
        topScorelines={prediction.top_scorelines}
      />

      <MatchContextPanel prediction={prediction} h2h={h2h} />
    </div>
  );
}
