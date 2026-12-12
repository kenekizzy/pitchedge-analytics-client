'use client';

import { Cpu, Flame, HeartPulse, History, Scale, Users } from 'lucide-react';
import { H2HResponse, PredictionResponse, TeamInjuryReport } from '@/types/football';

interface MatchContextPanelProps {
  prediction: PredictionResponse;
  h2h: H2HResponse | null;
}

function InjuryColumn({ report, sideLabel }: { report: TeamInjuryReport; sideLabel: string }) {
  const attDeltaPct = Math.round((report.attack_multiplier - 1) * 100);
  const defDeltaPct = Math.round((report.defense_vulnerability_multiplier - 1) * 100);

  return (
    <div className="rounded-xl bg-pitch-950 p-3.5 ring-1 ring-slate-800/80">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            {sideLabel}
          </span>
          <h4 className="text-sm font-bold text-white">{report.team}</h4>
        </div>
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
            report.count === 0
              ? 'bg-emerald-500/15 text-emerald-300'
              : 'bg-rose-500/15 text-rose-300'
          }`}
        >
          {report.count === 0 ? 'Clean bill' : `${report.count} listed`}
        </span>
      </div>

      {(attDeltaPct !== 0 || defDeltaPct !== 0) && (
        <div className="mt-2 flex flex-wrap gap-1.5 text-[10px]">
          {attDeltaPct !== 0 && (
            <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-amber-300">
              Attack {attDeltaPct}%
            </span>
          )}
          {defDeltaPct !== 0 && (
            <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-rose-300">
              Def. risk +{defDeltaPct}%
            </span>
          )}
        </div>
      )}

      {report.players.length > 0 ? (
        <ul className="mt-3 space-y-1.5">
          {report.players.slice(0, 8).map((p) => (
            <li
              key={`${p.player}-${p.status}`}
              className="flex items-start justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <span className="font-medium text-slate-200">{p.player}</span>
                {p.position && (
                  <span className="ml-1.5 rounded bg-slate-800 px-1 py-0.5 text-[10px] text-slate-400">
                    {p.position}
                  </span>
                )}
                {p.detail && (
                  <p className="truncate text-[10px] text-slate-500">{p.detail}</p>
                )}
              </div>
              <span
                className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                  p.severity >= 0.9
                    ? 'bg-rose-500/20 text-rose-300'
                    : p.severity >= 0.5
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-slate-800 text-slate-300'
                }`}
              >
                {p.status}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2.5 text-xs text-slate-500">No active injuries reported by ESPN.</p>
      )}
    </div>
  );
}

export function MatchContextPanel({ prediction, h2h }: MatchContextPanelProps) {
  const {
    data_scope,
    model_diagnostics,
    matchup,
    injuries,
    coach_h2h,
    rivalry,
    rest_days,
    market_odds_comparison,
  } = prediction;
  const rec = data_scope.h2h_record;
  const totalH2h = rec.home_wins + rec.draws + rec.away_wins;

  return (
    <div className="space-y-4">
      {/* Coaches H2H & Rivalry Context */}
      {(coach_h2h || rivalry) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {coach_h2h && (
            <div className="rounded-2xl bg-pitch-900/95 p-5 ring-1 ring-slate-800/90">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-sky-400" />
                  <h3 className="text-sm font-bold text-white">Coaches Head-to-Head</h3>
                </div>
                <span className="text-[10px] uppercase tracking-wider text-slate-500">
                  {coach_h2h.source === 'manual_override'
                    ? 'Manual'
                    : coach_h2h.source === 'tenure_matched_db'
                      ? 'Tenure DB'
                      : 'No prior meetings'}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="truncate font-bold text-emerald-300">
                    {coach_h2h.home_coach.name}
                  </div>
                  <div className="text-[10px] text-slate-500">{matchup.home_team}</div>
                </div>
                <span className="rounded bg-pitch-950 px-2 py-0.5 text-[10px] font-bold text-slate-400 ring-1 ring-slate-800">
                  VS
                </span>
                <div className="min-w-0 text-right">
                  <div className="truncate font-bold text-sky-300">
                    {coach_h2h.away_coach.name}
                  </div>
                  <div className="text-[10px] text-slate-500">{matchup.away_team}</div>
                </div>
              </div>

              {coach_h2h.meetings > 0 ? (
                <div className="mt-3 space-y-2">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="text-emerald-400 font-semibold">
                      {coach_h2h.home_coach_wins}W
                    </span>
                    <span className="text-slate-400">{coach_h2h.draws}D</span>
                    <span className="text-sky-400 font-semibold">
                      {coach_h2h.away_coach_wins}W
                    </span>
                  </div>
                  <div className="flex h-2 w-full overflow-hidden rounded-full bg-pitch-950">
                    <div
                      className="bg-emerald-500"
                      style={{ width: `${(coach_h2h.home_coach_wins / coach_h2h.meetings) * 100}%` }}
                    />
                    <div
                      className="bg-slate-500"
                      style={{ width: `${(coach_h2h.draws / coach_h2h.meetings) * 100}%` }}
                    />
                    <div
                      className="bg-sky-500"
                      style={{ width: `${(coach_h2h.away_coach_wins / coach_h2h.meetings) * 100}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 text-[11px] text-slate-400">
                    <span>
                      {coach_h2h.meetings} meeting{coach_h2h.meetings === 1 ? '' : 's'}
                      {coach_h2h.avg_total_goals !== null
                        ? ` • ${coach_h2h.avg_total_goals} avg goals`
                        : ''}
                    </span>
                    <span className="font-mono text-[10px] text-slate-300">
                      xG mult: {coach_h2h.home_goal_multiplier}x / {coach_h2h.away_goal_multiplier}x
                    </span>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-xs text-slate-500">
                  No overlapping tenure meetings found in DB yet (neutral 1.00x applied).
                </p>
              )}
            </div>
          )}

          {rivalry && (
            <div className="rounded-2xl bg-pitch-900/95 p-5 ring-1 ring-slate-800/90">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Flame
                    className={`h-4 w-4 ${rivalry.is_rivalry ? 'text-orange-400' : 'text-slate-500'}`}
                  />
                  <h3 className="text-sm font-bold text-white">Rivalry & Derby Factor</h3>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                    rivalry.tier === 'fierce'
                      ? 'bg-orange-500/20 text-orange-300'
                      : rivalry.is_rivalry
                        ? 'bg-amber-500/15 text-amber-300'
                        : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {rivalry.is_rivalry ? rivalry.tier.replace('_', ' ') : 'Standard'}
                </span>
              </div>

              {rivalry.is_rivalry ? (
                <div className="mt-3 space-y-2.5 text-xs">
                  <div className="font-bold text-orange-200">{rivalry.name}</div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-pitch-950">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 to-rose-500"
                      style={{ width: `${Math.round(rivalry.intensity * 100)}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 text-[11px]">
                    <span className="rounded bg-rose-500/15 px-2 py-0.5 text-rose-300">
                      Cards +{Math.round((rivalry.adjustments.cards_multiplier - 1) * 100)}%
                    </span>
                    <span className="rounded bg-amber-500/15 px-2 py-0.5 text-amber-200">
                      Form gap -{Math.round(rivalry.adjustments.parity_compression * 100)}%
                    </span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-slate-300">
                      ρ {rivalry.adjustments.rho_shift}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-xs text-slate-500">
                  No major derby or elevated H2H disciplinary rivalry detected for this fixture.
                </p>
              )}
            </div>
          )}
        </div>
      )}
      {/* Injuries & Absentees */}
      {injuries && (
        <div className="rounded-2xl bg-pitch-900/95 p-5 ring-1 ring-slate-800/90">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <HeartPulse className="h-4 w-4 text-rose-400" />
              <h3 className="text-sm font-bold text-white">Injuries & Absentees Impact</h3>
            </div>
            <span className="text-[11px] text-slate-500">
              Source: {injuries.source === 'unavailable' ? 'Unavailable' : 'ESPN Live Feed'}
            </span>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <InjuryColumn report={injuries.home} sideLabel="Home" />
            <InjuryColumn report={injuries.away} sideLabel="Away" />
          </div>
        </div>
      )}

      {/* Model vs Pre-Match Market Odds Edge */}
      {market_odds_comparison && (
        <div className="rounded-2xl bg-pitch-900/95 p-5 ring-1 ring-slate-800/90">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">Model vs. Market Implied Odds</h3>
            </div>
            <span className="text-[11px] text-slate-400">{market_odds_comparison.provider}</span>
          </div>

          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: `${matchup.home_team} Win`, m: market_odds_comparison.home_win },
              { label: 'Draw', m: market_odds_comparison.draw },
              { label: `${matchup.away_team} Win`, m: market_odds_comparison.away_win },
              { label: 'Over 2.5 Goals', m: market_odds_comparison.over_2_5 },
            ]
              .filter((x) => x.m !== null)
              .map(({ label, m }) => (
                <div
                  key={label}
                  className="rounded-xl bg-pitch-950 p-3 text-xs ring-1 ring-slate-800/80"
                >
                  <div className="truncate font-semibold text-slate-300">{label}</div>
                  <div className="mt-1.5 flex items-baseline justify-between tabular-nums">
                    <span className="text-slate-400">Model {m!.model_pct.toFixed(1)}%</span>
                    <span className="text-slate-500">Mkt {m!.market_implied_pct.toFixed(1)}%</span>
                  </div>
                  <div
                    className={`mt-1 text-right text-[11px] font-bold tabular-nums ${
                      m!.edge_pct >= 2
                        ? 'text-emerald-400'
                        : m!.edge_pct <= -2
                          ? 'text-rose-400'
                          : 'text-slate-400'
                    }`}
                  >
                    Edge: {m!.edge_pct > 0 ? `+${m!.edge_pct.toFixed(1)}%` : `${m!.edge_pct.toFixed(1)}%`}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Evaluation Scope & H2H */}
      <div className="rounded-2xl bg-pitch-900/95 p-5 ring-1 ring-slate-800/90">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-emerald-400" />
          <h3 className="text-sm font-bold text-white">Evaluation Scope & Head-to-Head</h3>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl bg-pitch-950 p-3 ring-1 ring-slate-800/80">
            <div className="text-[10px] uppercase text-slate-500">{matchup.home_team}</div>
            <div className="mt-0.5 text-lg font-bold tabular-nums text-white">
              {data_scope.home_recent_matches}
            </div>
            <div className="text-[10px] text-slate-400">
              recent{rest_days?.home_days !== null && rest_days?.home_days !== undefined ? ` • ${rest_days.home_days}d rest` : ''}
            </div>
          </div>
          <div className="rounded-xl bg-pitch-950 p-3 ring-1 ring-slate-800/80">
            <div className="text-[10px] uppercase text-slate-500">{matchup.away_team}</div>
            <div className="mt-0.5 text-lg font-bold tabular-nums text-white">
              {data_scope.away_recent_matches}
            </div>
            <div className="text-[10px] text-slate-400">
              recent{rest_days?.away_days !== null && rest_days?.away_days !== undefined ? ` • ${rest_days.away_days}d rest` : ''}
            </div>
          </div>
          <div className="rounded-xl bg-pitch-950 p-3 ring-1 ring-slate-800/80">
            <div className="text-[10px] uppercase text-slate-500">H2H Meetings</div>
            <div className="mt-0.5 text-lg font-bold tabular-nums text-emerald-400">
              {data_scope.h2h_matches}
            </div>
            <div className="text-[10px] text-slate-400">
              {data_scope.h2h_blend_weight_pct}% venue-adj. blend
            </div>
          </div>
          <div className="rounded-xl bg-pitch-950 p-3 ring-1 ring-slate-800/80">
            <div className="text-[10px] uppercase text-slate-500">League Graph</div>
            <div className="mt-0.5 text-lg font-bold tabular-nums text-white">
              {data_scope.total_unique_matches_used}
            </div>
            <div className="text-[10px] text-slate-400">matches fitted</div>
          </div>
        </div>

        {totalH2h > 0 && (
          <div className="mt-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-300">
                {matchup.home_team}: <strong className="text-emerald-400">{rec.home_wins}W</strong>
              </span>
              <span className="text-slate-400">
                Draws: <strong className="text-slate-200">{rec.draws}</strong>
              </span>
              <span className="font-medium text-slate-300">
                {matchup.away_team}: <strong className="text-sky-400">{rec.away_wins}W</strong>
              </span>
            </div>

            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-pitch-950">
              <div
                className="bg-emerald-500"
                style={{ width: `${(rec.home_wins / totalH2h) * 100}%` }}
              />
              <div
                className="bg-slate-500"
                style={{ width: `${(rec.draws / totalH2h) * 100}%` }}
              />
              <div
                className="bg-sky-500"
                style={{ width: `${(rec.away_wins / totalH2h) * 100}%` }}
              />
            </div>

            <div className="flex flex-wrap gap-3 text-[11px] text-slate-400">
              {rec.avg_total_goals !== null && (
                <span>
                  H2H Avg Goals: <strong className="text-slate-200">{rec.avg_total_goals}</strong>
                </span>
              )}
              {rec.avg_total_corners !== null && (
                <span>
                  H2H Avg Corners:{' '}
                  <strong className="text-slate-200">{rec.avg_total_corners}</strong>
                </span>
              )}
              {rec.avg_total_cards !== null && (
                <span>
                  H2H Avg Cards: <strong className="text-slate-200">{rec.avg_total_cards}</strong>
                </span>
              )}
            </div>
          </div>
        )}

        {h2h && h2h.matches.length > 0 && (
          <div className="mt-4 border-t border-slate-800/80 pt-3">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Recent H2H Results
            </div>
            <div className="space-y-1.5">
              {h2h.matches.slice(0, 6).map((m) => (
                <div
                  key={m.match_id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-pitch-950 px-3 py-1.5 text-xs"
                >
                  <span className="shrink-0 text-[11px] tabular-nums text-slate-500">
                    {m.match_date}
                  </span>
                  <span className="truncate text-slate-200">
                    {m.home_team}{' '}
                    <strong className="mx-1 rounded bg-slate-800 px-1.5 py-0.5 tabular-nums text-white">
                      {m.fthg} - {m.ftag}
                    </strong>{' '}
                    {m.away_team}
                  </span>
                  <span className="hidden shrink-0 text-[10px] tabular-nums text-slate-500 sm:inline">
                    {m.total_corners !== null ? `${m.total_corners} crn` : ''}
                    {m.total_cards !== null ? ` • ${m.total_cards} crd` : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Model Diagnostics */}
      <div className="rounded-2xl bg-pitch-900/95 p-5 ring-1 ring-slate-800/90">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-sky-400" />
          <h3 className="text-sm font-bold text-white">Real-Time Model Diagnostics</h3>
        </div>
        <dl className="mt-3 grid gap-x-8 gap-y-2 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex justify-between">
            <dt className="text-slate-400">Goal Signal Blend</dt>
            <dd className="text-slate-200">
              {model_diagnostics.xg_matches_used
                ? `${model_diagnostics.xg_matches_used} xG`
                : `${model_diagnostics.shot_proxy_matches_used ?? 0} shot-proxy`}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-400">Home Advantage (γ)</dt>
            <dd className="font-mono text-slate-200">{model_diagnostics.dixon_coles_gamma}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-400">Low-Score Corr. (ρ)</dt>
            <dd className="font-mono text-slate-200">{model_diagnostics.dixon_coles_rho}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-400">Two-Sided Corners</dt>
            <dd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-emerald-300">
              {model_diagnostics.corner_model_type}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-400">Two-Sided Bookings</dt>
            <dd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-emerald-300">
              {model_diagnostics.card_model_type}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-400">Compute Latency</dt>
            <dd className="font-mono text-emerald-400">
              {model_diagnostics.compute_time_ms} ms
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-400">DB Persistence</dt>
            <dd className="text-slate-300">Read-only (0 writes)</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
