'use client';

import { ArrowLeftRight, Sparkles, Trophy } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getTeams } from '@/lib/api';
import {
  DOMESTIC_CUP_CATALOG,
  getLeagueMeta,
  SUB_LEAGUE_CATALOG,
  TOP_LEAGUE_CATALOG,
  UEFA_COMPETITION_CATALOG,
} from '@/lib/leagues';
import { SelectedMatchContext, TeamDirectoryEntry } from '@/types/football';

interface CustomMatchupPickerProps {
  onPredict: (ctx: SelectedMatchContext, key: string) => void;
}

export function CustomMatchupPicker({ onPredict }: CustomMatchupPickerProps) {
  const [teams, setTeams] = useState<TeamDirectoryEntry[]>([]);
  const [loadingTeams, setLoadingTeams] = useState(true);
  const [leagueFilter, setLeagueFilter] = useState('ALL');
  const [homeTeam, setHomeTeam] = useState('');
  const [awayTeam, setAwayTeam] = useState('');
  const [competition, setCompetition] = useState('');
  const [lastN, setLastN] = useState(40);
  const [showCoachOverride, setShowCoachOverride] = useState(false);
  const [homeCoach, setHomeCoach] = useState('');
  const [awayCoach, setAwayCoach] = useState('');
  const [coachHomeWins, setCoachHomeWins] = useState('');
  const [coachDraws, setCoachDraws] = useState('');
  const [coachAwayWins, setCoachAwayWins] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoadingTeams(true);
    getTeams(undefined, controller.signal)
      .then((res) => {
        setTeams(res.teams);
        setError(null);
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : 'Failed to load teams');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingTeams(false);
      });
    return () => controller.abort();
  }, []);

  const filteredTeams = useMemo(() => {
    const list =
      leagueFilter === 'ALL'
        ? teams
        : teams.filter((t) => t.league_code === leagueFilter);
    return [...list].sort(
      (a, b) => a.league_code.localeCompare(b.league_code) || a.team.localeCompare(b.team),
    );
  }, [teams, leagueFilter]);

  const homeTeamOptions = useMemo(() => {
    if (!homeTeam || filteredTeams.some((t) => t.team === homeTeam)) return filteredTeams;
    const selected = teams.find((t) => t.team === homeTeam);
    return selected ? [selected, ...filteredTeams] : filteredTeams;
  }, [filteredTeams, homeTeam, teams]);

  const awayTeamOptions = useMemo(() => {
    if (!awayTeam || filteredTeams.some((t) => t.team === awayTeam)) return filteredTeams;
    const selected = teams.find((t) => t.team === awayTeam);
    return selected ? [selected, ...filteredTeams] : filteredTeams;
  }, [filteredTeams, awayTeam, teams]);

  const selectedCupMeta = competition ? getLeagueMeta(competition) : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!homeTeam || !awayTeam || homeTeam === awayTeam) return;

    const homeEntry = teams.find((t) => t.team === homeTeam);
    const awayEntry = teams.find((t) => t.team === awayTeam);
    const sameLeague =
      homeEntry && awayEntry && homeEntry.league_code === awayEntry.league_code
        ? homeEntry.league_code
        : undefined;

    const toOptInt = (v: string) => (v.trim() === '' ? undefined : Math.max(0, Number(v)));
    const hasCoachRec =
      coachHomeWins.trim() !== '' || coachDraws.trim() !== '' || coachAwayWins.trim() !== '';

    const isCup = Boolean(competition);
    const compMeta = competition ? getLeagueMeta(competition) : null;

    onPredict(
      {
        homeDbName: homeTeam,
        awayDbName: awayTeam,
        homeDisplayName: homeTeam,
        awayDisplayName: awayTeam,
        leagueCode: isCup ? undefined : sameLeague,
        competitionCode: isCup ? competition : undefined,
        leagueName: compMeta
          ? compMeta.label
          : sameLeague
            ? getLeagueMeta(sameLeague).label
            : 'Cross-League Matchup',
        category: compMeta
          ? compMeta.category
          : sameLeague
            ? getLeagueMeta(sameLeague).category
            : undefined,
        isCup,
        isDomesticCup: compMeta?.category === 'domestic_cup',
        lastN,
        homeCoach: homeCoach.trim() || undefined,
        awayCoach: awayCoach.trim() || undefined,
        coachH2hHomeWins: hasCoachRec ? toOptInt(coachHomeWins) ?? 0 : undefined,
        coachH2hDraws: hasCoachRec ? toOptInt(coachDraws) ?? 0 : undefined,
        coachH2hAwayWins: hasCoachRec ? toOptInt(coachAwayWins) ?? 0 : undefined,
      },
      `custom:${homeTeam}:${awayTeam}:${competition || 'league'}:${lastN}:${coachHomeWins}-${coachDraws}-${coachAwayWins}`,
    );
  };

  const swapTeams = () => {
    setHomeTeam(awayTeam);
    setAwayTeam(homeTeam);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl bg-pitch-900/90 p-5 ring-1 ring-slate-800"
    >
      <div>
        <h2 className="text-base font-bold text-white">Compare Any Two Teams</h2>
        <p className="mt-0.5 text-xs text-slate-400">
          Select any Home vs Away team across all 17 domestic leagues (Top 10 + 7 Sub-Leagues),
          same-tier or cross-tier, with optional cup mode.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-400">
          Filter Teams by League
        </label>
        <select
          value={leagueFilter}
          onChange={(e) => setLeagueFilter(e.target.value)}
          className="w-full rounded-xl bg-pitch-950 px-3 py-2 text-sm text-slate-100 ring-1 ring-slate-800 focus:outline-none focus:ring-emerald-500/50"
        >
          <option value="ALL">All 17 Domestic Leagues ({teams.length} teams)</option>
          <optgroup label="Top 10 Leagues">
            {TOP_LEAGUE_CATALOG.map((lg) => (
              <option key={lg.code} value={lg.code}>
                [{lg.code}] {lg.country} — {lg.label}
              </option>
            ))}
          </optgroup>
          <optgroup label="Sub-Leagues (Tiers 2–4)">
            {SUB_LEAGUE_CATALOG.map((lg) => (
              <option key={lg.code} value={lg.code}>
                [{lg.code}] {lg.country} — {lg.label}
              </option>
            ))}
          </optgroup>
        </select>
      </div>

      <div className="space-y-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-400">Home Team</label>
          <select
            value={homeTeam}
            onChange={(e) => setHomeTeam(e.target.value)}
            disabled={loadingTeams}
            className="w-full rounded-xl bg-pitch-950 px-3 py-2.5 text-sm text-slate-100 ring-1 ring-slate-800 focus:outline-none focus:ring-emerald-500/50"
          >
            <option value="">Select home team...</option>
            {homeTeamOptions.map((t) => (
              <option key={`${t.league_code}-${t.team}`} value={t.team}>
                [{t.league_code}] {t.team}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={swapTeams}
            disabled={!homeTeam && !awayTeam}
            className="inline-flex items-center gap-1.5 rounded-lg bg-pitch-950 px-3 py-1 text-xs font-medium text-slate-400 ring-1 ring-slate-800 hover:text-white disabled:opacity-40"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Swap Home / Away
          </button>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-400">Away Team</label>
          <select
            value={awayTeam}
            onChange={(e) => setAwayTeam(e.target.value)}
            disabled={loadingTeams}
            className="w-full rounded-xl bg-pitch-950 px-3 py-2.5 text-sm text-slate-100 ring-1 ring-slate-800 focus:outline-none focus:ring-emerald-500/50"
          >
            <option value="">Select away team...</option>
            {awayTeamOptions.map((t) => (
              <option key={`${t.league_code}-${t.team}`} value={t.team}>
                [{t.league_code}] {t.team}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Optional Cup Competition Selector */}
      <div>
        <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-400">
          <Trophy className="h-3.5 w-3.5 text-amber-400" />
          Competition Context (Optional)
        </label>
        <select
          value={competition}
          onChange={(e) => setCompetition(e.target.value)}
          className="w-full rounded-xl bg-pitch-950 px-3 py-2 text-sm text-slate-100 ring-1 ring-slate-800 focus:outline-none focus:ring-amber-500/50"
        >
          <option value="">Domestic League / Auto Cross-Tier</option>
          <optgroup label="Domestic Cups">
            {DOMESTIC_CUP_CATALOG.map((cup) => (
              <option key={cup.code} value={cup.code}>
                {cup.country} — {cup.label} ({cup.code})
              </option>
            ))}
          </optgroup>
          <optgroup label="UEFA Club Competitions">
            {UEFA_COMPETITION_CATALOG.map((cup) => (
              <option key={cup.code} value={cup.code}>
                UEFA — {cup.label} ({cup.code})
              </option>
            ))}
          </optgroup>
        </select>
        {selectedCupMeta?.category === 'domestic_cup' && (
          <p className="mt-1.5 text-[11px] text-amber-300/90">
            Domestic Cup mode: 90-min regulation time &amp; mild squad-rotation adjustment applied.
          </p>
        )}
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="text-xs font-medium text-slate-400">
            Recent Matches Window per Team
          </label>
          <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-xs font-bold text-emerald-300">
            Last {lastN} matches + H2H
          </span>
        </div>
        <input
          type="range"
          min={10}
          max={80}
          step={5}
          value={lastN}
          onChange={(e) => setLastN(Number(e.target.value))}
          className="w-full accent-emerald-500"
        />
        <div className="flex justify-between text-[10px] text-slate-500">
          <span>10</span>
          <span>40 (default)</span>
          <span>80</span>
        </div>
      </div>

      <div className="border-t border-slate-800/80 pt-3">
        <button
          type="button"
          onClick={() => setShowCoachOverride((prev) => !prev)}
          className="text-xs font-medium text-emerald-400 hover:text-emerald-300"
        >
          {showCoachOverride ? '− Hide Coach H2H override' : '+ Optional: Override Coach H2H record'}
        </button>

        {showCoachOverride && (
          <div className="mt-3 space-y-2.5 rounded-xl bg-pitch-950 p-3 ring-1 ring-slate-800">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={homeCoach}
                onChange={(e) => setHomeCoach(e.target.value)}
                placeholder="Home coach name"
                className="rounded-lg bg-pitch-900 px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-500 ring-1 ring-slate-800"
              />
              <input
                type="text"
                value={awayCoach}
                onChange={(e) => setAwayCoach(e.target.value)}
                placeholder="Away coach name"
                className="rounded-lg bg-pitch-900 px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-500 ring-1 ring-slate-800"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min={0}
                value={coachHomeWins}
                onChange={(e) => setCoachHomeWins(e.target.value)}
                placeholder="Home W"
                className="rounded-lg bg-pitch-900 px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-500 ring-1 ring-slate-800"
              />
              <input
                type="number"
                min={0}
                value={coachDraws}
                onChange={(e) => setCoachDraws(e.target.value)}
                placeholder="Draws"
                className="rounded-lg bg-pitch-900 px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-500 ring-1 ring-slate-800"
              />
              <input
                type="number"
                min={0}
                value={coachAwayWins}
                onChange={(e) => setCoachAwayWins(e.target.value)}
                placeholder="Away W"
                className="rounded-lg bg-pitch-900 px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-500 ring-1 ring-slate-800"
              />
            </div>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={!homeTeam || !awayTeam || homeTeam === awayTeam}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Sparkles className="h-4 w-4" />
        Calculate 7 Core Markets
      </button>
    </form>
  );
}
