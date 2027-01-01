import { CheckSquare, Flame, Pause, Play, RotateCcw, Square, Timer } from 'lucide-react'
import { useEffect, useState } from 'react'
import { DAILY_HABITS } from '../data/roadmap2027'
import { computeStreak } from '../engine/pacing'

interface DailyFocusBarProps {
  todayISO: string
  habitLog: Record<string, string[]>
  onToggleHabit: (habitId: string) => void
}

const DEFAULT_SECONDS = 25 * 60

export function DailyFocusBar({ todayISO, habitLog, onToggleHabit }: DailyFocusBarProps) {
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_SECONDS)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [running])

  const todayCompleted = habitLog[todayISO] ?? []
  const streak = computeStreak(habitLog, todayISO, 2)
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const secs = String(secondsLeft % 60).padStart(2, '0')

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 lg:col-span-2">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
              Daily Non-Negotiable Execution ({todayISO})
            </h2>
            <p className="text-xs text-slate-400">
              Check at least 2 habits daily to protect your streak. No stack switching.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/40 bg-orange-500/15 px-3 py-1 text-xs font-semibold text-orange-300 tabular-nums">
            <Flame className="h-3.5 w-3.5" />
            {streak}-Day Streak
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {DAILY_HABITS.map((habit) => {
            const checked = todayCompleted.includes(habit.id)
            return (
              <button
                key={habit.id}
                type="button"
                onClick={() => onToggleHabit(habit.id)}
                className={`flex items-start gap-2.5 rounded-lg border p-2.5 text-left transition ${
                  checked
                    ? 'border-emerald-500/40 bg-emerald-950/25'
                    : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                }`}
              >
                {checked ? (
                  <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                )}
                <div>
                  <div className="text-xs font-semibold text-slate-100">
                    {habit.label}{' '}
                    <span className="text-slate-400 tabular-nums">({habit.minutes}m)</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">{habit.rule}</div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-200">
            <Timer className="h-4 w-4 text-sky-400" />
            Flow Sprint Timer
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            25m deep work. AI autocomplete OFF.
          </p>
        </div>

        <div className="my-4 text-center font-mono text-4xl font-bold tracking-tight text-slate-100 tabular-nums">
          {mins}:{secs}
        </div>

        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/20 px-4 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/30"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {running ? 'Pause' : 'Start Flow'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false)
              setSecondsLeft(DEFAULT_SECONDS)
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>
    </div>
  )
}
