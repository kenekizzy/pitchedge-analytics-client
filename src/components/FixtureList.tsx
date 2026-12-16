'use client';

import {
  AlertTriangle,
  ChevronRight,
  Clock,
  Info,
  Loader2,
  MapPin,
  Trophy,
} from 'lucide-react';
import {
  getLeagueMeta,
  isCupCompetition,
  resolveCompetitionCategory,
} from '@/lib/leagues';
import { useSlowLoading } from '@/lib/useSlowLoading';
import { SelectedMatchContext, UpcomingFixture } from '@/types/football';
import { TeamBadge } from './TeamBadge';

interface FixtureListProps {
  fixtures: UpcomingFixture[];
  loading: boolean;
  error: string | null;
  selectedKey: string | null;
  onSelectFixture: (ctx: SelectedMatchContext, key: string) => void;
}

function formatDateHeading(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function formatLocalTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function localDayKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function FixtureList({
  fixtures,
  loading,
  error,
  selectedKey,
  onSelectFixture,
}: FixtureListProps) {
  const isSlowLoading = useSlowLoading(loading && fixtures.length === 0, 4000);

  if (loading && fixtures.length === 0) {
    return (
      <div className="space-y-3">
        {isSlowLoading && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-amber-400" />
            <span>
              <strong className="font-semibold">Waking prediction server...</strong> First load
              after sleep can take up to 30 seconds.
            </span>
          </div>
        )}
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-24 animate-pulse rounded-2xl bg-pitch-900/70 ring-1 ring-slate-800/70"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-200">
        <div className="flex items-center gap-2 font-semibold">
          <AlertTriangle className="h-4 w-4 text-rose-400" />
          Could not load upcoming fixtures
        </div>
        <p className="mt-1 text-xs text-rose-300/90">{error}</p>
      </div>
    );
  }

  if (fixtures.length === 0) {
    return (
      <div className="rounded-2xl bg-pitch-900/70 p-8 text-center ring-1 ring-slate-800">
        <p className="text-sm font-medium text-slate-300">No upcoming fixtures match this filter.</p>
        <p className="mt-1 text-xs text-slate-500">
          Try widening the date window (14d), selecting All competitions, or switching to Custom
          Matchup.
        </p>
      </div>
    );
  }

  // Group fixtures by local calendar day
  const grouped = new Map<string, { label: string; items: UpcomingFixture[] }>();
  for (const f of fixtures) {
    const k = localDayKey(f.kickoff_utc);
    const entry = grouped.get(k) ?? { label: formatDateHeading(f.kickoff_utc), items: [] };
    entry.items.push(f);
    grouped.set(k, entry);
  }

  return (
    <div className="space-y-5">
      {[...grouped.entries()].map(([dayKey, group]) => (
        <section key={dayKey} className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {group.label}
            </h3>
            <span className="text-[11px] text-slate-500">
              {group.items.length} {group.items.length === 1 ? 'match' : 'matches'}
            </span>
          </div>

          <div className="space-y-2">
            {group.items.map((f) => {
              const league = getLeagueMeta(f.league_code);
              const category = resolveCompetitionCategory(f);
              const isCup = isCupCompetition(f.league_code, f.is_cup, f.is_european);
              const isDomesticCup = category === 'domestic_cup';
              const key = `${f.espn_event_id}`;
              const isSelected = selectedKey === key;
              const bothMatched = f.home_team.db_matched && f.away_team.db_matched;

              const unmatchedTeams: string[] = [];
              if (!f.home_team.db_matched) unmatchedTeams.push(f.home_team.display_name);
              if (!f.away_team.db_matched) unmatchedTeams.push(f.away_team.display_name);

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() =>
                    onSelectFixture(
                      {
                        espnEventId: f.espn_event_id,
                        homeDbName: f.home_team.db_name,
                        awayDbName: f.away_team.db_name,
                        homeDisplayName: f.home_team.display_name,
                        awayDisplayName: f.away_team.display_name,
                        homeLogo: f.home_team.logo_url,
                        awayLogo: f.away_team.logo_url,
                        leagueCode: isCup ? undefined : f.league_code,
                        competitionCode: isCup ? f.league_code : undefined,
                        leagueName: league.label,
                        category,
                        isCup,
                        isDomesticCup,
                        unmatchedTeams: unmatchedTeams.length > 0 ? unmatchedTeams : undefined,
                        kickoffUtc: f.kickoff_utc,
                        venue: f.venue,
                        lastN: 40,
                      },
                      key,
                    )
                  }
                  className={`group w-full rounded-2xl p-3.5 text-left transition ${
                    isSelected
                      ? bothMatched
                        ? 'bg-emerald-500/10 ring-2 ring-emerald-400/70'
                        : 'bg-amber-500/10 ring-2 ring-amber-400/60'
                      : bothMatched
                        ? 'bg-pitch-900/90 ring-1 ring-slate-800/90 hover:bg-pitch-800/90 hover:ring-slate-700'
                        : 'bg-pitch-900/55 opacity-80 ring-1 ring-slate-800/70 hover:bg-pitch-900/80 hover:opacity-95'
                  }`}
                >
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold ${league.badgeClass}`}
                    >
                      {isDomesticCup && <Trophy className="h-2.5 w-2.5 shrink-0 text-amber-300" />}
                      <span>
                        {league.country} • {league.shortLabel}
                      </span>
                    </span>

                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      {f.status === 'live' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2 py-0.5 font-semibold text-rose-300">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" />
                          LIVE • {f.status_detail}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-slate-500" />
                          {formatLocalTime(f.kickoff_utc)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex items-center gap-2.5">
                        <TeamBadge
                          name={f.home_team.display_name}
                          logoUrl={f.home_team.logo_url}
                          size="sm"
                        />
                        <span
                          className={`truncate text-sm font-semibold ${
                            f.home_team.db_matched ? 'text-slate-100' : 'text-slate-400'
                          }`}
                        >
                          {f.home_team.display_name}
                        </span>
                        <span className="text-[10px] font-medium uppercase text-slate-500">H</span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <TeamBadge
                          name={f.away_team.display_name}
                          logoUrl={f.away_team.logo_url}
                          size="sm"
                        />
                        <span
                          className={`truncate text-sm font-semibold ${
                            f.away_team.db_matched ? 'text-slate-100' : 'text-slate-400'
                          }`}
                        >
                          {f.away_team.display_name}
                        </span>
                        <span className="text-[10px] font-medium uppercase text-slate-500">A</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      {bothMatched ? (
                        <ChevronRight
                          className={`h-4 w-4 transition ${
                            isSelected
                              ? 'translate-x-0.5 text-emerald-400'
                              : 'text-slate-600 group-hover:translate-x-0.5 group-hover:text-slate-300'
                          }`}
                        />
                      ) : (
                        <Info className="h-4 w-4 text-amber-400/75" />
                      )}
                    </div>
                  </div>

                  {!bothMatched && (
                    <div className="mt-2.5 flex items-center gap-1.5 rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-[10px] font-medium text-amber-300">
                      <Info className="h-3 w-3 shrink-0 text-amber-400" />
                      <span className="truncate">
                        {isDomesticCup
                          ? 'Lower-tier opponent — no DB history'
                          : category === 'uefa'
                            ? 'Outside tracked leagues — no DB history'
                            : 'No DB history for one or both teams'}
                      </span>
                    </div>
                  )}

                  {f.venue && (
                    <div className="mt-2.5 flex items-center gap-1 truncate border-t border-slate-800/80 pt-2 text-[11px] text-slate-500">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span className="truncate">{f.venue}</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
