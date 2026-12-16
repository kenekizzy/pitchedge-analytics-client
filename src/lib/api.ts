import { isCupCompetition } from '@/lib/leagues';
import {
  CompetitionCategory,
  DailyTopResponse,
  H2HResponse,
  HealthResponse,
  MarketGroupKey,
  PredictionResponse,
  TeamDirectoryEntry,
  UpcomingFixture,
  UpcomingFixturesResponse,
} from '@/types/football';

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000';

/**
 * Default client timeout (45s) to comfortably accommodate Render Free Tier cold starts.
 */
const DEFAULT_TIMEOUT_MS = 45_000;

async function fetchJson<T>(
  path: string,
  signal?: AbortSignal,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<T> {
  const url = `${API_BASE}${path}`;
  const timeoutController = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    timeoutController.abort();
  }, timeoutMs);

  const onExternalAbort = () => timeoutController.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timer);
      throw new DOMException('Aborted', 'AbortError');
    }
    signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  let resp: Response;
  try {
    resp = await fetch(url, {
      signal: timeoutController.signal,
      cache: 'no-store',
    });
  } catch (err) {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onExternalAbort);

    if (timedOut) {
      throw new Error(
        `Request timed out after ${Math.round(timeoutMs / 1000)}s while waiting for ${API_BASE}. The prediction server may still be waking up — please retry.`,
      );
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new Error(
      `Cannot reach backend API at ${API_BASE}. Ensure NestJS is running (npm run start:dev).`,
    );
  }

  clearTimeout(timer);
  signal?.removeEventListener('abort', onExternalAbort);

  if (!resp.ok) {
    let message = `Request failed (${resp.status})`;
    try {
      const errBody = (await resp.json()) as { message?: string | string[] };
      if (Array.isArray(errBody.message)) {
        message = errBody.message.join(', ');
      } else if (typeof errBody.message === 'string') {
        message = errBody.message;
      }
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(message);
  }
  return (await resp.json()) as T;
}

export function getHealth(signal?: AbortSignal) {
  return fetchJson<HealthResponse>('/health', signal);
}

export function getUpcomingFixtures(
  params: {
    league?: string;
    category?: CompetitionCategory | string;
    days?: number;
    includeLive?: boolean;
    fresh?: boolean;
  } = {},
  signal?: AbortSignal,
) {
  const qs = new URLSearchParams();
  if (params.category && params.category !== 'ALL') qs.set('category', params.category);
  if (params.league && params.league !== 'ALL') qs.set('league', params.league);
  if (params.days) qs.set('days', String(params.days));
  if (params.includeLive === false) qs.set('include_live', 'false');
  if (params.fresh) qs.set('fresh', 'true');
  const query = qs.toString();
  return fetchJson<UpcomingFixturesResponse>(
    `/fixtures/upcoming${query ? `?${query}` : ''}`,
    signal,
  );
}

export function getTeams(league?: string, signal?: AbortSignal) {
  const qs = new URLSearchParams();
  if (league && league !== 'ALL') qs.set('league', league);
  const query = qs.toString();
  return fetchJson<{ count: number; teams: TeamDirectoryEntry[] }>(
    `/teams${query ? `?${query}` : ''}`,
    signal,
  );
}

export function getPrediction(
  params: {
    homeTeam: string;
    awayTeam: string;
    league?: string;
    competition?: string;
    lastN?: number;
    espnEventId?: string;
    kickoffUtc?: string;
    homeCoach?: string;
    awayCoach?: string;
    coachH2hHomeWins?: number;
    coachH2hDraws?: number;
    coachH2hAwayWins?: number;
    includeScoreMatrix?: boolean;
  },
  signal?: AbortSignal,
) {
  const qs = new URLSearchParams();
  qs.set('home_team', params.homeTeam);
  qs.set('away_team', params.awayTeam);

  if (params.competition) {
    qs.set('competition', params.competition);
  } else if (params.league) {
    if (isCupCompetition(params.league)) {
      qs.set('competition', params.league);
    } else {
      qs.set('league', params.league);
    }
  }

  if (params.lastN) qs.set('last_n', String(params.lastN));
  if (params.espnEventId) qs.set('espn_event_id', params.espnEventId);
  if (params.kickoffUtc) qs.set('kickoff_utc', params.kickoffUtc);
  if (params.homeCoach) qs.set('home_coach', params.homeCoach);
  if (params.awayCoach) qs.set('away_coach', params.awayCoach);
  if (params.coachH2hHomeWins !== undefined)
    qs.set('coach_h2h_home_wins', String(params.coachH2hHomeWins));
  if (params.coachH2hDraws !== undefined) qs.set('coach_h2h_draws', String(params.coachH2hDraws));
  if (params.coachH2hAwayWins !== undefined)
    qs.set('coach_h2h_away_wins', String(params.coachH2hAwayWins));
  if (params.includeScoreMatrix !== false) qs.set('include_score_matrix', 'true');
  return fetchJson<PredictionResponse>(`/predictions?${qs.toString()}`, signal);
}

export function getPredictionFromFixture(fixture: UpcomingFixture, signal?: AbortSignal) {
  const isCup = isCupCompetition(fixture.league_code, fixture.is_cup, fixture.is_european);
  return getPrediction(
    {
      homeTeam: fixture.home_team.db_name,
      awayTeam: fixture.away_team.db_name,
      league: isCup ? undefined : fixture.league_code,
      competition: isCup ? fixture.league_code : undefined,
      espnEventId: fixture.espn_event_id,
      kickoffUtc: fixture.kickoff_utc,
      includeScoreMatrix: true,
    },
    signal,
  );
}

export function getHeadToHead(teamA: string, teamB: string, limit = 8, signal?: AbortSignal) {
  const qs = new URLSearchParams({
    team_a: teamA,
    team_b: teamB,
    limit: String(limit),
  });
  return fetchJson<H2HResponse>(`/h2h?${qs.toString()}`, signal);
}

export function getDailyTopPicks(
  params: {
    days?: number;
    limit?: number;
    mode?: 'actionable' | 'raw';
    market?: MarketGroupKey | 'ALL';
    league?: string;
    category?: CompetitionCategory | string;
    fresh?: boolean;
  } = {},
  signal?: AbortSignal,
) {
  const qs = new URLSearchParams();
  if (params.days) qs.set('days', String(params.days));
  if (params.limit) qs.set('limit', String(params.limit));
  if (params.mode) qs.set('mode', params.mode);
  if (params.market && params.market !== 'ALL') qs.set('market', params.market);
  if (params.league && params.league !== 'ALL') qs.set('league', params.league);
  if (params.category && params.category !== 'ALL') qs.set('category', params.category);
  if (params.fresh) qs.set('fresh', 'true');
  const query = qs.toString();
  return fetchJson<DailyTopResponse>(
    `/predictions/daily-top${query ? `?${query}` : ''}`,
    signal,
  );
}
