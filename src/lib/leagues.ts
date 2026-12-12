export interface LeagueMeta {
  code: string;
  label: string;
  country: string;
  badgeClass: string;
  isEuropean?: boolean;
}

export const UEFA_COMPETITION_CATALOG: LeagueMeta[] = [
  {
    code: 'UCL',
    label: 'Champions League',
    country: 'UEFA',
    badgeClass: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/40',
    isEuropean: true,
  },
  {
    code: 'UEL',
    label: 'Europa League',
    country: 'UEFA',
    badgeClass: 'bg-orange-500/20 text-orange-200 border-orange-400/40',
    isEuropean: true,
  },
  {
    code: 'UECL',
    label: 'Conference League',
    country: 'UEFA',
    badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
    isEuropean: true,
  },
];

export const DOMESTIC_LEAGUE_CATALOG: LeagueMeta[] = [
  { code: 'E0', label: 'Premier League', country: 'ENG', badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30' },
  { code: 'SP1', label: 'La Liga', country: 'ESP', badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-500/30' },
  { code: 'I1', label: 'Serie A', country: 'ITA', badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
  { code: 'D1', label: 'Bundesliga', country: 'GER', badgeClass: 'bg-red-500/15 text-red-300 border-red-500/30' },
  { code: 'F1', label: 'Ligue 1', country: 'FRA', badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30' },
  { code: 'P1', label: 'Primeira Liga', country: 'POR', badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  { code: 'N1', label: 'Eredivisie', country: 'NED', badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  { code: 'B1', label: 'First Div A', country: 'BEL', badgeClass: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30' },
  { code: 'T1', label: 'Super Lig', country: 'TUR', badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
  { code: 'G1', label: 'Super League', country: 'GRE', badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' },
];

export const LEAGUE_CATALOG: LeagueMeta[] = [
  ...UEFA_COMPETITION_CATALOG,
  ...DOMESTIC_LEAGUE_CATALOG,
];

export const LEAGUE_BY_CODE = new Map(LEAGUE_CATALOG.map((l) => [l.code, l]));

export function getLeagueMeta(code: string): LeagueMeta {
  return (
    LEAGUE_BY_CODE.get(code) ?? {
      code,
      label: code,
      country: code,
      badgeClass: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
    }
  );
}
