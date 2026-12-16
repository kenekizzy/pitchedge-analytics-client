import { CompetitionCategory, CompetitionOption } from '@/types/football';

export interface LeagueMeta extends CompetitionOption {
  badgeClass: string;
  isEuropean: boolean;
  isCup: boolean;
}

export type CategoryFilterValue = 'ALL' | CompetitionCategory;

export interface CategoryMeta {
  key: CategoryFilterValue;
  label: string;
  shortLabel: string;
  activeClass: string;
}

export const COMPETITION_CATEGORIES: CategoryMeta[] = [
  {
    key: 'ALL',
    label: 'All',
    shortLabel: 'All',
    activeClass: 'bg-emerald-500 text-slate-950 font-semibold',
  },
  {
    key: 'uefa',
    label: 'UEFA',
    shortLabel: 'UEFA',
    activeClass: 'bg-indigo-500 text-white font-semibold',
  },
  {
    key: 'top_league',
    label: 'Top 10',
    shortLabel: 'Top 10',
    activeClass: 'bg-emerald-500 text-slate-950 font-semibold',
  },
  {
    key: 'sub_league',
    label: 'Sub-Leagues',
    shortLabel: 'Sub-Leagues',
    activeClass: 'bg-sky-500 text-slate-950 font-semibold',
  },
  {
    key: 'domestic_cup',
    label: 'Domestic Cups',
    shortLabel: 'Cups',
    activeClass: 'bg-amber-500 text-slate-950 font-semibold',
  },
];

const UEFA_BADGE = 'bg-indigo-500/20 text-indigo-200 border-indigo-400/40';
const TOP_LEAGUE_BADGE = 'bg-emerald-500/15 text-emerald-200 border-emerald-500/30';
const SUB_LEAGUE_BADGE = 'bg-sky-500/15 text-sky-200 border-sky-400/35';
const DOMESTIC_CUP_BADGE = 'bg-amber-500/15 text-amber-200 border-amber-400/40';

export const UEFA_COMPETITION_CATALOG: LeagueMeta[] = [
  {
    code: 'UCL',
    label: 'Champions League',
    shortLabel: 'UCL',
    country: 'UEFA',
    category: 'uefa',
    badgeClass: UEFA_BADGE,
    isEuropean: true,
    isCup: true,
  },
  {
    code: 'UEL',
    label: 'Europa League',
    shortLabel: 'UEL',
    country: 'UEFA',
    category: 'uefa',
    badgeClass: 'bg-blue-500/20 text-blue-200 border-blue-400/40',
    isEuropean: true,
    isCup: true,
  },
  {
    code: 'UECL',
    label: 'Conference League',
    shortLabel: 'UECL',
    country: 'UEFA',
    category: 'uefa',
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/35',
    isEuropean: true,
    isCup: true,
  },
];

export const TOP_LEAGUE_CATALOG: LeagueMeta[] = [
  {
    code: 'E0',
    label: 'Premier League',
    shortLabel: 'Premier League',
    country: 'ENG',
    category: 'top_league',
    tier: 1,
    badgeClass: TOP_LEAGUE_BADGE,
    isEuropean: false,
    isCup: false,
  },
  {
    code: 'SP1',
    label: 'La Liga',
    shortLabel: 'La Liga',
    country: 'ESP',
    category: 'top_league',
    tier: 1,
    badgeClass: TOP_LEAGUE_BADGE,
    isEuropean: false,
    isCup: false,
  },
  {
    code: 'I1',
    label: 'Serie A',
    shortLabel: 'Serie A',
    country: 'ITA',
    category: 'top_league',
    tier: 1,
    badgeClass: TOP_LEAGUE_BADGE,
    isEuropean: false,
    isCup: false,
  },
  {
    code: 'D1',
    label: 'Bundesliga',
    shortLabel: 'Bundesliga',
    country: 'GER',
    category: 'top_league',
    tier: 1,
    badgeClass: TOP_LEAGUE_BADGE,
    isEuropean: false,
    isCup: false,
  },
  {
    code: 'F1',
    label: 'Ligue 1',
    shortLabel: 'Ligue 1',
    country: 'FRA',
    category: 'top_league',
    tier: 1,
    badgeClass: TOP_LEAGUE_BADGE,
    isEuropean: false,
    isCup: false,
  },
  {
    code: 'P1',
    label: 'Primeira Liga',
    shortLabel: 'Primeira Liga',
    country: 'POR',
    category: 'top_league',
    tier: 1,
    badgeClass: TOP_LEAGUE_BADGE,
    isEuropean: false,
    isCup: false,
  },
  {
    code: 'N1',
    label: 'Eredivisie',
    shortLabel: 'Eredivisie',
    country: 'NED',
    category: 'top_league',
    tier: 1,
    badgeClass: TOP_LEAGUE_BADGE,
    isEuropean: false,
    isCup: false,
  },
  {
    code: 'B1',
    label: 'Pro League',
    shortLabel: 'Pro League',
    country: 'BEL',
    category: 'top_league',
    tier: 1,
    badgeClass: TOP_LEAGUE_BADGE,
    isEuropean: false,
    isCup: false,
  },
  {
    code: 'T1',
    label: 'Süper Lig',
    shortLabel: 'Süper Lig',
    country: 'TUR',
    category: 'top_league',
    tier: 1,
    badgeClass: TOP_LEAGUE_BADGE,
    isEuropean: false,
    isCup: false,
  },
  {
    code: 'G1',
    label: 'Super League',
    shortLabel: 'Super League',
    country: 'GRE',
    category: 'top_league',
    tier: 1,
    badgeClass: TOP_LEAGUE_BADGE,
    isEuropean: false,
    isCup: false,
  },
];

export const SUB_LEAGUE_CATALOG: LeagueMeta[] = [
  {
    code: 'E1',
    label: 'Championship',
    shortLabel: 'Championship',
    country: 'ENG',
    category: 'sub_league',
    tier: 2,
    badgeClass: SUB_LEAGUE_BADGE,
    isEuropean: false,
    isCup: false,
  },
  {
    code: 'E2',
    label: 'League One',
    shortLabel: 'League One',
    country: 'ENG',
    category: 'sub_league',
    tier: 3,
    badgeClass: SUB_LEAGUE_BADGE,
    isEuropean: false,
    isCup: false,
  },
  {
    code: 'E3',
    label: 'League Two',
    shortLabel: 'League Two',
    country: 'ENG',
    category: 'sub_league',
    tier: 4,
    badgeClass: SUB_LEAGUE_BADGE,
    isEuropean: false,
    isCup: false,
  },
  {
    code: 'I2',
    label: 'Serie B',
    shortLabel: 'Serie B',
    country: 'ITA',
    category: 'sub_league',
    tier: 2,
    badgeClass: SUB_LEAGUE_BADGE,
    isEuropean: false,
    isCup: false,
  },
  {
    code: 'SP2',
    label: 'La Liga 2',
    shortLabel: 'La Liga 2',
    country: 'ESP',
    category: 'sub_league',
    tier: 2,
    badgeClass: SUB_LEAGUE_BADGE,
    isEuropean: false,
    isCup: false,
  },
  {
    code: 'D2',
    label: '2. Bundesliga',
    shortLabel: '2. Bundesliga',
    country: 'GER',
    category: 'sub_league',
    tier: 2,
    badgeClass: SUB_LEAGUE_BADGE,
    isEuropean: false,
    isCup: false,
  },
  {
    code: 'F2',
    label: 'Ligue 2',
    shortLabel: 'Ligue 2',
    country: 'FRA',
    category: 'sub_league',
    tier: 2,
    badgeClass: SUB_LEAGUE_BADGE,
    isEuropean: false,
    isCup: false,
  },
];

export const DOMESTIC_CUP_CATALOG: LeagueMeta[] = [
  {
    code: 'ENG_FA',
    label: 'FA Cup',
    shortLabel: 'FA Cup',
    country: 'ENG',
    category: 'domestic_cup',
    badgeClass: DOMESTIC_CUP_BADGE,
    isEuropean: false,
    isCup: true,
  },
  {
    code: 'ENG_EFL',
    label: 'EFL Cup',
    shortLabel: 'EFL Cup',
    country: 'ENG',
    category: 'domestic_cup',
    badgeClass: DOMESTIC_CUP_BADGE,
    isEuropean: false,
    isCup: true,
  },
  {
    code: 'ESP_CDR',
    label: 'Copa del Rey',
    shortLabel: 'Copa del Rey',
    country: 'ESP',
    category: 'domestic_cup',
    badgeClass: DOMESTIC_CUP_BADGE,
    isEuropean: false,
    isCup: true,
  },
  {
    code: 'ITA_CI',
    label: 'Coppa Italia',
    shortLabel: 'Coppa Italia',
    country: 'ITA',
    category: 'domestic_cup',
    badgeClass: DOMESTIC_CUP_BADGE,
    isEuropean: false,
    isCup: true,
  },
  {
    code: 'GER_DFB',
    label: 'DFB-Pokal',
    shortLabel: 'DFB-Pokal',
    country: 'GER',
    category: 'domestic_cup',
    badgeClass: DOMESTIC_CUP_BADGE,
    isEuropean: false,
    isCup: true,
  },
  {
    code: 'FRA_CDF',
    label: 'Coupe de France',
    shortLabel: 'Coupe de France',
    country: 'FRA',
    category: 'domestic_cup',
    badgeClass: DOMESTIC_CUP_BADGE,
    isEuropean: false,
    isCup: true,
  },
  {
    code: 'NED_KNVB',
    label: 'KNVB Cup',
    shortLabel: 'KNVB Cup',
    country: 'NED',
    category: 'domestic_cup',
    badgeClass: DOMESTIC_CUP_BADGE,
    isEuropean: false,
    isCup: true,
  },
  {
    code: 'POR_TACA',
    label: 'Taça de Portugal',
    shortLabel: 'Taça de Portugal',
    country: 'POR',
    category: 'domestic_cup',
    badgeClass: DOMESTIC_CUP_BADGE,
    isEuropean: false,
    isCup: true,
  },
  {
    code: 'BEL_CUP',
    label: 'Croky Cup',
    shortLabel: 'Croky Cup',
    country: 'BEL',
    category: 'domestic_cup',
    badgeClass: DOMESTIC_CUP_BADGE,
    isEuropean: false,
    isCup: true,
  },
  {
    code: 'TUR_CUP',
    label: 'Turkish Cup',
    shortLabel: 'Turkish Cup',
    country: 'TUR',
    category: 'domestic_cup',
    badgeClass: DOMESTIC_CUP_BADGE,
    isEuropean: false,
    isCup: true,
  },
  {
    code: 'GRE_CUP',
    label: 'Greek Cup',
    shortLabel: 'Greek Cup',
    country: 'GRE',
    category: 'domestic_cup',
    badgeClass: DOMESTIC_CUP_BADGE,
    isEuropean: false,
    isCup: true,
  },
];

export const DOMESTIC_LEAGUE_CATALOG: LeagueMeta[] = [
  ...TOP_LEAGUE_CATALOG,
  ...SUB_LEAGUE_CATALOG,
];

export const CUP_COMPETITION_CATALOG: LeagueMeta[] = [
  ...DOMESTIC_CUP_CATALOG,
  ...UEFA_COMPETITION_CATALOG,
];

export const LEAGUE_CATALOG: LeagueMeta[] = [
  ...UEFA_COMPETITION_CATALOG,
  ...TOP_LEAGUE_CATALOG,
  ...SUB_LEAGUE_CATALOG,
  ...DOMESTIC_CUP_CATALOG,
];

export const LEAGUE_BY_CODE = new Map(LEAGUE_CATALOG.map((l) => [l.code, l]));

export function getLeagueMeta(code: string): LeagueMeta {
  return (
    LEAGUE_BY_CODE.get(code) ?? {
      code,
      label: code,
      shortLabel: code,
      country: code,
      category: 'top_league',
      badgeClass: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
      isEuropean: false,
      isCup: false,
    }
  );
}

export function resolveCompetitionCategory(item: {
  league_code: string;
  category?: CompetitionCategory;
  is_european?: boolean;
  is_cup?: boolean;
}): CompetitionCategory {
  if (item.category) return item.category;
  const meta = LEAGUE_BY_CODE.get(item.league_code);
  if (meta) return meta.category;
  if (item.is_european) return 'uefa';
  if (item.is_cup) return 'domestic_cup';
  return 'top_league';
}

export function isCupCompetition(
  code: string,
  isCup?: boolean,
  isEuropean?: boolean,
): boolean {
  if (isCup !== undefined) return isCup;
  if (isEuropean) return true;
  return LEAGUE_BY_CODE.get(code)?.isCup ?? false;
}
