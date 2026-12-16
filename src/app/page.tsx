'use client';

import { ArrowLeft, CalendarDays, Flame, SlidersHorizontal, TrendingUp } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CustomMatchupPicker } from '@/components/CustomMatchupPicker';
import { DailyTopPicksView } from '@/components/DailyTopPicksView';
import { FixtureList } from '@/components/FixtureList';
import { AppMode, Header } from '@/components/Header';
import { LeagueFilterBar } from '@/components/LeagueFilterBar';
import { PredictionDashboard } from '@/components/PredictionDashboard';
import { getHeadToHead, getHealth, getPrediction, getUpcomingFixtures } from '@/lib/api';
import {
  CategoryFilterValue,
  getLeagueMeta,
  resolveCompetitionCategory,
} from '@/lib/leagues';
import {
  CompetitionCategory,
  H2HResponse,
  HealthResponse,
  PredictionResponse,
  SelectedMatchContext,
  UpcomingFixture,
} from '@/types/football';

export default function HomePage() {
  const [mode, setMode] = useState<AppMode>('upcoming');
  const [mobilePane, setMobilePane] = useState<'browse' | 'prediction'>('browse');
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthStatus, setHealthStatus] = useState<'loading' | 'ok' | 'error'>('loading');

  const [allFixtures, setAllFixtures] = useState<UpcomingFixture[]>([]);
  const [fixturesLoading, setFixturesLoading] = useState(true);
  const [fixturesError, setFixturesError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilterValue>('ALL');
  const [selectedLeague, setSelectedLeague] = useState('ALL');
  const [days, setDays] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<SelectedMatchContext | null>(null);
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [h2h, setH2h] = useState<H2HResponse | null>(null);
  const [predLoading, setPredLoading] = useState(false);
  const [predError, setPredError] = useState<string | null>(null);
  const predAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setHealthStatus('loading');
    getHealth(controller.signal)
      .then((res) => {
        setHealth(res);
        setHealthStatus('ok');
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setHealth(null);
        setHealthStatus('error');
      });
    return () => controller.abort();
  }, []);

  const loadFixtures = useCallback(async (windowDays: number, fresh = false) => {
    setFixturesLoading(true);
    setFixturesError(null);
    try {
      const res = await getUpcomingFixtures({ days: windowDays, fresh });
      setAllFixtures(res.fixtures);
    } catch (err) {
      setFixturesError(err instanceof Error ? err.message : 'Failed to fetch upcoming fixtures');
    } finally {
      setFixturesLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFixtures(days, false);
  }, [days, loadFixtures]);

  const handleSelectCategory = useCallback((cat: CategoryFilterValue) => {
    setSelectedCategory(cat);
    setSelectedLeague('ALL');
  }, []);

  const countsByCategory = useMemo(() => {
    const counts: Record<CompetitionCategory, number> = {
      uefa: 0,
      top_league: 0,
      sub_league: 0,
      domestic_cup: 0,
    };
    for (const f of allFixtures) {
      const cat = resolveCompetitionCategory(f);
      counts[cat] = (counts[cat] ?? 0) + 1;
    }
    return counts;
  }, [allFixtures]);

  const countsByLeague = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const f of allFixtures) {
      counts[f.league_code] = (counts[f.league_code] ?? 0) + 1;
    }
    return counts;
  }, [allFixtures]);

  const visibleFixtures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allFixtures.filter((f) => {
      const cat = resolveCompetitionCategory(f);
      if (selectedCategory !== 'ALL' && cat !== selectedCategory) return false;
      if (selectedLeague !== 'ALL' && f.league_code !== selectedLeague) return false;
      if (!q) return true;
      const meta = getLeagueMeta(f.league_code);
      return (
        f.home_team.display_name.toLowerCase().includes(q) ||
        f.away_team.display_name.toLowerCase().includes(q) ||
        f.home_team.db_name.toLowerCase().includes(q) ||
        f.away_team.db_name.toLowerCase().includes(q) ||
        f.league_name.toLowerCase().includes(q) ||
        meta.label.toLowerCase().includes(q) ||
        meta.shortLabel.toLowerCase().includes(q) ||
        (f.venue ?? '').toLowerCase().includes(q)
      );
    });
  }, [allFixtures, selectedCategory, selectedLeague, searchQuery]);

  const handleModeChange = useCallback((nextMode: AppMode) => {
    setMode(nextMode);
    setMobilePane('browse');
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleSelectMatch = useCallback((ctx: SelectedMatchContext, key: string) => {
    predAbortRef.current?.abort();

    setSelectedKey(key);
    setSelectedMatch(ctx);
    setMobilePane('prediction');
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // If one or both teams are unmatched in Supabase (e.g. lower-tier early-round cup club),
    // show an informative "No DB history" state instead of firing a 404 request to /predictions.
    if (ctx.unmatchedTeams && ctx.unmatchedTeams.length > 0) {
      setPredLoading(false);
      setPredError(null);
      setPrediction(null);
      setH2h(null);
      return;
    }

    const controller = new AbortController();
    predAbortRef.current = controller;

    setPredLoading(true);
    setPredError(null);
    setPrediction(null);
    setH2h(null);

    const isCup = Boolean(ctx.isCup || ctx.competitionCode);

    Promise.all([
      getPrediction(
        {
          homeTeam: ctx.homeDbName,
          awayTeam: ctx.awayDbName,
          league: isCup ? undefined : ctx.leagueCode,
          competition: isCup ? ctx.competitionCode || ctx.leagueCode : undefined,
          lastN: ctx.lastN ?? 40,
          espnEventId: ctx.espnEventId,
          kickoffUtc: ctx.kickoffUtc,
          homeCoach: ctx.homeCoach,
          awayCoach: ctx.awayCoach,
          coachH2hHomeWins: ctx.coachH2hHomeWins,
          coachH2hDraws: ctx.coachH2hDraws,
          coachH2hAwayWins: ctx.coachH2hAwayWins,
          includeScoreMatrix: true,
        },
        controller.signal,
      ),
      getHeadToHead(ctx.homeDbName, ctx.awayDbName, 8, controller.signal).catch(() => null),
    ])
      .then(([predRes, h2hRes]) => {
        if (controller.signal.aborted) return;
        setPrediction(predRes);
        setH2h(h2hRes);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setPredError(err instanceof Error ? err.message : 'Prediction failed');
      })
      .finally(() => {
        if (!controller.signal.aborted) setPredLoading(false);
      });
  }, []);

  const browseBackLabel =
    mode === 'daily_top'
      ? 'Back to Daily Top 10'
      : mode === 'custom'
        ? 'Back to Custom Matchup'
        : 'Back to Upcoming Fixtures';

  return (
    <div className="flex min-h-screen flex-col bg-pitch-950">
      <Header
        mode={mode}
        onModeChange={handleModeChange}
        health={health}
        healthStatus={healthStatus}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-3 py-4 pb-24 sm:px-6 sm:py-6 md:pb-6">
        <div className="grid gap-5 lg:grid-cols-[410px_1fr] lg:gap-6 xl:grid-cols-[440px_1fr]">
          {/* Browse Pane (hidden on mobile when inspecting a match prediction) */}
          <aside
            className={`space-y-4 lg:sticky lg:top-20 lg:block lg:max-h-[calc(100vh-6.5rem)] lg:overflow-y-auto lg:pr-1 ${
              mobilePane === 'prediction' ? 'hidden' : 'block'
            }`}
          >
            {mode === 'upcoming' ? (
              <>
                <LeagueFilterBar
                  selectedCategory={selectedCategory}
                  onSelectCategory={handleSelectCategory}
                  selectedLeague={selectedLeague}
                  onSelectLeague={setSelectedLeague}
                  days={days}
                  onDaysChange={setDays}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  countsByCategory={countsByCategory}
                  countsByLeague={countsByLeague}
                  totalCount={allFixtures.length}
                  loading={fixturesLoading}
                  onRefresh={() => void loadFixtures(days, true)}
                />
                <FixtureList
                  fixtures={visibleFixtures}
                  loading={fixturesLoading}
                  error={fixturesError}
                  selectedKey={selectedKey}
                  onSelectFixture={handleSelectMatch}
                />
              </>
            ) : mode === 'daily_top' ? (
              <DailyTopPicksView selectedKey={selectedKey} onSelectPick={handleSelectMatch} />
            ) : (
              <CustomMatchupPicker onPredict={handleSelectMatch} />
            )}
          </aside>

          {/* Prediction Detail Pane (full-width on mobile when a match is selected) */}
          <section
            className={`min-w-0 lg:block ${
              mobilePane === 'prediction' ? 'block' : 'hidden'
            }`}
          >
            {selectedMatch && (
              <div className="mb-3 flex items-center justify-between lg:hidden">
                <button
                  type="button"
                  onClick={() => {
                    setMobilePane('browse');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-pitch-900 px-3.5 py-2 text-xs font-semibold text-emerald-300 ring-1 ring-slate-800 active:scale-[0.98]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {browseBackLabel}
                </button>
              </div>
            )}
            <PredictionDashboard
              selected={selectedMatch}
              prediction={prediction}
              h2h={h2h}
              loading={predLoading}
              error={predError}
              onOpenCustomMatchup={() => handleModeChange('custom')}
            />
          </section>
        </div>
      </main>

      <footer className="mt-4 hidden border-t border-slate-800/80 bg-pitch-950/90 md:mt-8 md:block">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-slate-500 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="h-6 w-6 overflow-hidden rounded-md ring-1 ring-emerald-500/30">
              <img
                src="/pitchedge-analytics.jpg"
                alt="PitchEdge Analytics"
                className="h-full w-full scale-125 object-cover"
              />
            </div>
            <span className="font-semibold text-slate-300">PitchEdge Analytics</span>
          </div>
          <span>Real-time Dixon-Coles &amp; Negative Binomial Market Engine</span>
        </div>
      </footer>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-800/90 bg-pitch-950/95 px-2 pt-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
      >
        <div
          className={`mx-auto grid max-w-md gap-1 ${
            selectedMatch ? 'grid-cols-4' : 'grid-cols-3'
          }`}
        >
          <button
            type="button"
            onClick={() => handleModeChange('upcoming')}
            className={`flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-semibold transition ${
              mode === 'upcoming' && mobilePane === 'browse'
                ? 'bg-emerald-500/15 text-emerald-300'
                : 'text-slate-400 active:bg-slate-800/60'
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            <span>Fixtures</span>
          </button>

          <button
            type="button"
            onClick={() => handleModeChange('daily_top')}
            className={`flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-semibold transition ${
              mode === 'daily_top' && mobilePane === 'browse'
                ? 'bg-amber-500/20 text-amber-200'
                : 'text-amber-300/80 active:bg-slate-800/60'
            }`}
          >
            <Flame className="h-4 w-4 text-amber-400" />
            <span>Top 10</span>
          </button>

          <button
            type="button"
            onClick={() => handleModeChange('custom')}
            className={`flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-semibold transition ${
              mode === 'custom' && mobilePane === 'browse'
                ? 'bg-emerald-500/15 text-emerald-300'
                : 'text-slate-400 active:bg-slate-800/60'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Custom</span>
          </button>

          {selectedMatch && (
            <button
              type="button"
              onClick={() => {
                setMobilePane('prediction');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-semibold transition ${
                mobilePane === 'prediction'
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'text-slate-300 active:bg-slate-800/60'
              }`}
            >
              <TrendingUp className="h-4 w-4" />
              <span>Match</span>
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}
