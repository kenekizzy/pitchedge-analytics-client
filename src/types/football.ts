export type CompetitionCategory = 'uefa' | 'top_league' | 'sub_league' | 'domestic_cup';

export interface CompetitionOption {
  code: string;
  label: string;
  shortLabel: string;
  country: string;
  category: CompetitionCategory;
  tier?: number;
}

export interface UpcomingFixtureTeam {
  display_name: string;
  short_name: string;
  db_name: string;
  logo_url: string | null;
  db_matched: boolean;
}

export interface UpcomingFixture {
  espn_event_id: string;
  league_code: string;
  league_name: string;
  country: string;
  category?: CompetitionCategory;
  is_european?: boolean;
  is_cup?: boolean;
  kickoff_utc: string;
  status: 'scheduled' | 'live' | 'completed';
  status_detail: string;
  venue: string | null;
  home_team: UpcomingFixtureTeam;
  away_team: UpcomingFixtureTeam;
}

export interface UpcomingFixturesResponse {
  window_days: number;
  date_range: { from: string; to: string };
  cached: boolean;
  count: number;
  warnings: string[];
  fixtures: UpcomingFixture[];
}

export interface MarketOutcomeProb {
  label: string;
  probability: number;
  probability_pct: number;
  fair_odds: number | null;
}

export interface OverUnderLineProb {
  line: number;
  best_side: 'Over' | 'Under';
  best_label: string;
  best_probability: number;
  best_probability_pct: number;
  best_fair_odds: number | null;
  over: MarketOutcomeProb;
  under: MarketOutcomeProb;
}

export type MarketGroupKey =
  | 'MATCH_RESULT_1X2'
  | 'DOUBLE_CHANCE'
  | 'GOALS_OVER_UNDER'
  | 'BTTS'
  | 'FIRST_HALF_OVER_UNDER'
  | 'BOOKINGS_OVER_UNDER'
  | 'CORNERS_OVER_UNDER';

export interface MarketGroupPrediction {
  order: number;
  market_key: MarketGroupKey;
  market_name: string;
  type: 'outcomes' | 'over_under_ladder';
  expected_value: number | null;
  best_outcome: string;
  probability: number;
  probability_pct: number;
  fair_odds: number | null;
  outcomes?: MarketOutcomeProb[];
  lines?: OverUnderLineProb[];
}

export interface TopPickItem {
  rank: number;
  market_key: MarketGroupKey;
  market_name: string;
  pick_label: string;
  probability: number;
  probability_pct: number;
  fair_odds: number | null;
}

export interface ExactScorelineProb {
  score: string;
  probability_pct: number;
  fair_odds: number | null;
}

export interface PlayerInjury {
  player: string;
  position: string | null;
  status: string;
  detail: string | null;
  severity: number;
}

export interface TeamInjuryReport {
  team: string;
  count: number;
  out_count: number;
  doubtful_count: number;
  attack_multiplier: number;
  defense_vulnerability_multiplier: number;
  players: PlayerInjury[];
}

export interface OddsEdgeMetric {
  model_pct: number;
  market_implied_pct: number;
  edge_pct: number;
}

export interface CoachInfo {
  name: string;
  team: string;
  since: string | null;
  source: 'manual_override' | 'espn_live' | 'coach_registry' | 'unknown';
}

export interface CoachH2HReport {
  home_coach: CoachInfo;
  away_coach: CoachInfo;
  meetings: number;
  home_coach_wins: number;
  draws: number;
  away_coach_wins: number;
  avg_total_goals: number | null;
  tactical_edge_index: number;
  home_goal_multiplier: number;
  away_goal_multiplier: number;
  source: 'manual_override' | 'tenure_matched_db' | 'unavailable';
}

export interface RivalryProfile {
  is_rivalry: boolean;
  name: string | null;
  tier: 'fierce' | 'major' | 'local' | 'heated_h2h' | 'none';
  intensity: number;
  source: 'curated_derby' | 'h2h_card_intensity' | 'none';
  adjustments: {
    cards_multiplier: number;
    parity_compression: number;
    rho_shift: number;
    h2h_cap_bonus: number;
  };
}

export interface PredictionMatchup {
  home_team: string;
  away_team: string;
  home_league: string;
  away_league: string;
  competition?: string | null;
  cross_league: boolean;
  is_cup?: boolean;
  is_domestic_cup?: boolean;
  as_of: string;
}

export interface PredictionResponse {
  matchup: PredictionMatchup;
  data_scope: {
    last_n_per_team: number;
    home_recent_matches: number;
    away_recent_matches: number;
    h2h_matches: number;
    league_context_matches?: number;
    total_unique_matches_used: number;
    h2h_blend_weight_pct: number;
    h2h_record: {
      home_wins: number;
      draws: number;
      away_wins: number;
      avg_total_goals: number | null;
      avg_total_corners: number | null;
      avg_total_cards: number | null;
    };
  };
  expected_stats: {
    home_goals: number;
    away_goals: number;
    total_goals: number;
    h1_total_goals: number;
    home_corners?: number;
    away_corners?: number;
    total_corners: number;
    home_cards?: number;
    away_cards?: number;
    total_cards: number;
  };
  markets: MarketGroupPrediction[];
  top_picks: TopPickItem[];
  top_scorelines: ExactScorelineProb[];
  injuries?: {
    source: 'espn_summary' | 'espn_league_injuries' | 'unavailable';
    home: TeamInjuryReport;
    away: TeamInjuryReport;
  } | null;
  coach_h2h?: CoachH2HReport;
  rivalry?: RivalryProfile;
  rest_days?: {
    home_days: number | null;
    away_days: number | null;
    home_multiplier: number;
    away_multiplier: number;
  };
  market_odds_comparison?: {
    provider: string;
    home_win: OddsEdgeMetric | null;
    draw: OddsEdgeMetric | null;
    away_win: OddsEdgeMetric | null;
    over_2_5: OddsEdgeMetric | null;
  } | null;
  model_diagnostics: {
    is_sufficient_data: boolean;
    warnings: string[];
    full_league_graph?: boolean;
    xg_matches_used?: number;
    shot_proxy_matches_used?: number;
    dixon_coles_gamma: number;
    dixon_coles_rho: number;
    corner_model_type: 'POISSON' | 'NEGBIN' | 'FALLBACK_BASE_RATE';
    card_model_type: 'POISSON' | 'NEGBIN' | 'FALLBACK_BASE_RATE';
    referee_card_multiplier?: number;
    compute_time_ms: number;
  };
  score_matrix?: number[][];
}

export interface TeamDirectoryEntry {
  team: string;
  league_code: string;
}

export interface HealthResponse {
  status: string;
  supabase_configured: boolean;
  latest_match_date?: string | null;
  counts?: {
    leagues: number;
    matches: number;
    match_odds: number;
    sync_runs: number;
  };
  weekly_schedule?: {
    scheduler_running: boolean;
    cron: string;
    next_run_utc: string | null;
  };
}

export interface H2HMatchRow {
  match_id: number;
  match_date: string;
  season: string;
  home_team: string;
  away_team: string;
  fthg: number | null;
  ftag: number | null;
  total_corners: number | null;
  total_cards: number | null;
}

export interface H2HResponse {
  team_a: string;
  team_b: string;
  meetings: number;
  summary: {
    team_a_wins: number;
    draws: number;
    team_b_wins: number;
    avg_total_goals: number | null;
    over_2_5_pct: number | null;
    btts_pct: number | null;
    avg_total_corners: number | null;
    avg_total_cards: number | null;
  };
  matches: H2HMatchRow[];
}

export interface SelectedMatchContext {
  espnEventId?: string;
  homeDbName: string;
  awayDbName: string;
  homeDisplayName: string;
  awayDisplayName: string;
  homeLogo?: string | null;
  awayLogo?: string | null;
  leagueCode?: string;
  competitionCode?: string;
  leagueName?: string;
  category?: CompetitionCategory;
  isCup?: boolean;
  isDomesticCup?: boolean;
  unmatchedTeams?: string[];
  kickoffUtc?: string;
  venue?: string | null;
  lastN?: number;
  homeCoach?: string;
  awayCoach?: string;
  coachH2hHomeWins?: number;
  coachH2hDraws?: number;
  coachH2hAwayWins?: number;
}

export interface DailyTopPickItem {
  rank: number;
  espn_event_id: string;
  league_code: string;
  league_name: string;
  country: string;
  category?: CompetitionCategory;
  is_european: boolean;
  is_cup?: boolean;
  kickoff_utc: string;
  venue: string | null;
  home_team: {
    display_name: string;
    db_name: string;
    logo_url: string | null;
    domestic_league: string;
  };
  away_team: {
    display_name: string;
    db_name: string;
    logo_url: string | null;
    domestic_league: string;
  };
  market_key: MarketGroupKey;
  market_name: string;
  best_pick: string;
  probability: number;
  probability_pct: number;
  fair_odds: number | null;
  expected_goals: string;
  expected_corners: number;
  expected_bookings: number;
  rivalry_name: string | null;
  is_sufficient_data: boolean;
}

export interface DailyTopDayBucket {
  date: string;
  total_matches_scanned: number;
  top_picks: DailyTopPickItem[];
}

export interface DailyTopResponse {
  window_days: number;
  limit_per_day: number;
  mode: 'actionable' | 'raw';
  market_filter: MarketGroupKey | null;
  cached: boolean;
  total_fixtures_scanned: number;
  leagues_fitted?: number;
  compute_time_ms: number;
  days: DailyTopDayBucket[];
}
