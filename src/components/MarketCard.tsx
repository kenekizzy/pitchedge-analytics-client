'use client';

import { MarketGroupKey, MarketGroupPrediction } from '@/types/football';

interface MarketCardProps {
  market: MarketGroupPrediction;
}

const MARKET_BADGES: Record<MarketGroupKey, { label: string; cls: string; unit?: string }> = {
  MATCH_RESULT_1X2: {
    label: '1X2',
    cls: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  },
  DOUBLE_CHANCE: {
    label: 'Double Chance',
    cls: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  },
  GOALS_OVER_UNDER: {
    label: 'Goals Ladder',
    cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    unit: 'goals',
  },
  BTTS: {
    label: 'BTTS',
    cls: 'bg-teal-500/15 text-teal-300 border-teal-500/30',
  },
  FIRST_HALF_OVER_UNDER: {
    label: '1st Half',
    cls: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    unit: '1H goals',
  },
  BOOKINGS_OVER_UNDER: {
    label: 'Bookings',
    cls: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    unit: 'cards',
  },
  CORNERS_OVER_UNDER: {
    label: 'Corners',
    cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    unit: 'corners',
  },
};

function confidenceTextColor(pct: number): string {
  if (pct >= 70) return 'text-emerald-400';
  if (pct >= 55) return 'text-sky-400';
  return 'text-amber-300';
}

export function MarketCard({ market }: MarketCardProps) {
  const badge = MARKET_BADGES[market.market_key];

  if (market.type === 'outcomes' && market.outcomes) {
    return (
      <div className="flex flex-col justify-between rounded-2xl bg-pitch-900/95 p-4 ring-1 ring-slate-800/90 transition hover:ring-slate-700">
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-pitch-950 text-[11px] font-bold text-slate-400 ring-1 ring-slate-800">
                {market.order}
              </span>
              <h4 className="truncate text-xs font-bold text-slate-200">{market.market_name}</h4>
            </div>
            <span
              className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${badge.cls}`}
            >
              {badge.label}
            </span>
          </div>

          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="truncate text-sm font-bold text-white">{market.best_outcome}</p>
            <div className="flex shrink-0 items-baseline gap-1.5">
              <span
                className={`text-xl font-extrabold tabular-nums ${confidenceTextColor(market.probability_pct)}`}
              >
                {market.probability_pct.toFixed(1)}%
              </span>
              {market.fair_odds !== null && (
                <span className="rounded bg-pitch-950 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-slate-400 ring-1 ring-slate-800">
                  @{market.fair_odds.toFixed(2)}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-3.5 space-y-2 border-t border-slate-800/80 pt-3">
          {market.outcomes.map((o, idx) => (
            <div key={o.label} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span
                  className={`truncate ${
                    idx === 0 ? 'font-semibold text-white' : 'text-slate-400'
                  }`}
                >
                  {o.label}
                </span>
                <div className="flex shrink-0 items-center gap-2 tabular-nums">
                  <span className={idx === 0 ? 'font-bold text-emerald-400' : 'text-slate-300'}>
                    {o.probability_pct.toFixed(1)}%
                  </span>
                  {o.fair_odds !== null && (
                    <span className="w-11 text-right text-[10px] text-slate-500">
                      @{o.fair_odds.toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-pitch-950">
                <div
                  className={`h-full rounded-full ${
                    idx === 0
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                      : 'bg-slate-600/80'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(2, o.probability_pct))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Over / Under Ladder Card
  return (
    <div className="rounded-2xl bg-pitch-900/95 p-4 ring-1 ring-slate-800/90 transition hover:ring-slate-700 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-pitch-950 text-[11px] font-bold text-slate-400 ring-1 ring-slate-800">
            {market.order}
          </span>
          <h4 className="text-sm font-bold text-white">{market.market_name}</h4>
        </div>

        <div className="flex items-center gap-2">
          {market.expected_value !== null && (
            <span className="rounded-md bg-pitch-950 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-slate-300 ring-1 ring-slate-800">
              Exp: {market.expected_value.toFixed(2)} {badge.unit}
            </span>
          )}
          <span
            className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${badge.cls}`}
          >
            {badge.label}
          </span>
        </div>
      </div>

      <div className="mt-3.5 space-y-2">
        <div className="grid grid-cols-[56px_1fr_56px] items-center gap-2 px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:grid-cols-[92px_1fr_92px]">
          <span>Over</span>
          <span className="text-center">Line</span>
          <span className="text-right">Under</span>
        </div>

        {(market.lines ?? []).map((row) => {
          const overFavored = row.best_side === 'Over';
          return (
            <div
              key={row.line}
              className="rounded-xl bg-pitch-950/90 px-3 py-2 ring-1 ring-slate-800/80"
            >
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-xs tabular-nums">
                <div className="flex items-baseline gap-1">
                  <span
                    className={
                      overFavored ? 'font-bold text-emerald-400' : 'font-medium text-slate-400'
                    }
                  >
                    {row.over.probability_pct.toFixed(1)}%
                  </span>
                  {row.over.fair_odds !== null && (
                    <span className="text-[10px] text-slate-500">
                      @{row.over.fair_odds.toFixed(2)}
                    </span>
                  )}
                </div>

                <span className="rounded-md bg-pitch-900 px-2 py-0.5 text-[11px] font-bold text-slate-200 ring-1 ring-slate-800">
                  {row.line}
                </span>

                <div className="flex items-baseline justify-end gap-1">
                  {row.under.fair_odds !== null && (
                    <span className="text-[10px] text-slate-500">
                      @{row.under.fair_odds.toFixed(2)}
                    </span>
                  )}
                  <span
                    className={
                      !overFavored ? 'font-bold text-sky-400' : 'font-medium text-slate-400'
                    }
                  >
                    {row.under.probability_pct.toFixed(1)}%
                  </span>
                </div>
              </div>

              {/* Split Over vs Under probability bar */}
              <div className="mt-1.5 flex h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                <div
                  className={overFavored ? 'bg-emerald-500' : 'bg-emerald-500/35'}
                  style={{ width: `${row.over.probability_pct}%` }}
                />
                <div
                  className={!overFavored ? 'bg-sky-500' : 'bg-sky-500/35'}
                  style={{ width: `${row.under.probability_pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
