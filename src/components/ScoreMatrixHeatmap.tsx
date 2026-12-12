'use client';

import { ExactScorelineProb } from '@/types/football';

interface ScoreMatrixHeatmapProps {
  homeTeam: string;
  awayTeam: string;
  matrix?: number[][];
  topScorelines: ExactScorelineProb[];
}

export function ScoreMatrixHeatmap({
  homeTeam,
  awayTeam,
  matrix,
  topScorelines,
}: ScoreMatrixHeatmapProps) {
  const maxPct = matrix ? Math.max(...matrix.flat(), 1) : 15;

  return (
    <div className="rounded-2xl bg-pitch-900/95 p-4 ring-1 ring-slate-800/90 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white">Exact Scoreline Probabilities</h3>
          <p className="text-xs text-slate-400">
            Dixon-Coles bivariate distribution (rows: {homeTeam}, cols: {awayTeam})
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 sm:gap-2">
        {topScorelines.map((s, idx) => (
          <div
            key={s.score}
            className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs ring-1 sm:gap-2 sm:px-3 ${
              idx === 0
                ? 'bg-emerald-500/15 text-emerald-200 ring-emerald-500/40'
                : 'bg-pitch-950 text-slate-200 ring-slate-800'
            }`}
          >
            <span className="font-bold tabular-nums">{s.score}</span>
            <span className="font-semibold tabular-nums text-emerald-400">
              {s.probability_pct.toFixed(1)}%
            </span>
            {s.fair_odds !== null && (
              <span className="text-[10px] tabular-nums text-slate-500">
                @{s.fair_odds.toFixed(2)}
              </span>
            )}
          </div>
        ))}
      </div>

      {matrix && matrix.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[280px] border-separate border-spacing-1 text-center text-[10px] tabular-nums sm:text-[11px]">
            <thead>
              <tr>
                <th className="p-1 text-left text-[10px] font-medium text-slate-500">H \ A</th>
                {matrix[0].map((_, y) => (
                  <th key={y} className="p-1 font-semibold text-slate-400">
                    {y}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.map((row, x) => (
                <tr key={x}>
                  <td className="p-1 text-left font-semibold text-slate-400">{x}</td>
                  {row.map((pct, y) => {
                    const intensity = Math.min(1, pct / maxPct);
                    const bgAlpha = 0.08 + intensity * 0.72;
                    return (
                      <td
                        key={y}
                        title={`${homeTeam} ${x} - ${y} ${awayTeam}: ${pct.toFixed(2)}%`}
                        className="rounded-md px-1 py-1.5 font-semibold transition sm:rounded-lg sm:px-2 sm:py-2"
                        style={{
                          backgroundColor: `rgba(16, 185, 129, ${bgAlpha.toFixed(3)})`,
                          color: intensity > 0.45 ? '#042f2e' : '#cbd5e1',
                        }}
                      >
                        {pct.toFixed(1)}%
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
