'use client';

import { Activity, CalendarDays, Flame, SlidersHorizontal } from 'lucide-react';
import { HealthResponse } from '@/types/football';

export type AppMode = 'upcoming' | 'daily_top' | 'custom';

interface HeaderProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  health: HealthResponse | null;
  healthStatus: 'loading' | 'ok' | 'error';
}

export function Header({ mode, onModeChange, health, healthStatus }: HeaderProps) {
  const isHealthy = healthStatus === 'ok' && health?.status === 'ok';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-pitch-950/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-3.5 py-2.5 sm:px-6 sm:py-3.5">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-xl bg-pitch-900 shadow-sm shadow-emerald-500/15 ring-1 ring-emerald-500/35 sm:h-10 sm:w-10">
            <img
              src="/pitchedge-analytics.jpg"
              alt="PitchEdge Analytics"
              className="h-full w-full scale-125 object-cover"
            />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold tracking-tight text-white sm:text-lg">
              PitchEdge Analytics
            </h1>
            <p className="hidden truncate text-xs text-slate-400 sm:block">
              31 Competitions: UEFA, Top 10, Sub-Leagues &amp; Domestic Cups • Live Probabilities
            </p>
            <p className="truncate text-[11px] text-slate-400 sm:hidden">
              31 Leagues &amp; Cups Live Predictions
            </p>
          </div>
        </div>

        {/* Desktop & Tablet Navigation */}
        <nav className="hidden items-center gap-1.5 rounded-xl bg-pitch-900 p-1 ring-1 ring-slate-800 md:flex">
          <button
            type="button"
            onClick={() => onModeChange('upcoming')}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition lg:text-sm ${
              mode === 'upcoming'
                ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            Upcoming Fixtures
          </button>
          <button
            type="button"
            onClick={() => onModeChange('daily_top')}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition lg:text-sm ${
              mode === 'daily_top'
                ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/50'
                : 'bg-amber-500/10 text-amber-300/90 hover:bg-amber-500/20 hover:text-amber-200'
            }`}
          >
            <Flame className="h-4 w-4 text-amber-400" />
            Daily Top 10
          </button>
          <button
            type="button"
            onClick={() => onModeChange('custom')}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition lg:text-sm ${
              mode === 'custom'
                ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Custom Matchup
          </button>
        </nav>

        {/* Compact Mobile Status Pill + Full Desktop Health Badge */}
        <div className="flex shrink-0 items-center gap-1.5 rounded-full bg-pitch-900 px-2.5 py-1 text-[11px] ring-1 ring-slate-800 sm:px-3 sm:py-1.5 sm:text-xs">
          <Activity
            className={`h-3.5 w-3.5 shrink-0 ${
              isHealthy
                ? 'text-emerald-400'
                : healthStatus === 'error'
                  ? 'text-rose-400'
                  : 'text-amber-400'
            }`}
          />
          {health ? (
            <>
              <span className="hidden text-slate-300 lg:inline">
                <strong className="text-white">
                  {(health.counts?.matches ?? 0).toLocaleString()}
                </strong>{' '}
                matches indexed
                {health.latest_match_date ? ` • thru ${health.latest_match_date}` : ''}
              </span>
              <span className="font-semibold text-emerald-300 lg:hidden">
                {((health.counts?.matches ?? 0) / 1000).toFixed(1)}k
              </span>
            </>
          ) : healthStatus === 'error' ? (
            <>
              <span className="hidden text-rose-300 lg:inline">
                API offline (start backend on :3000)
              </span>
              <span className="font-semibold text-rose-300 lg:hidden">Offline</span>
            </>
          ) : (
            <span className="text-slate-400">Syncing...</span>
          )}
        </div>
      </div>
    </header>
  );
}
