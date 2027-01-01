import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Terminal,
  Timer,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { formatDisplayDate, type DailyPlan, type OverallProgressSummary } from '../engine/schedule'
import { getRulingGrahaForDate } from '../engine/vedic'

interface TodayMissionProps {
  plan: DailyPlan
  todayDayNumber: number
  todayISO: string
  taskChecks: Record<string, boolean>
  overall: OverallProgressSummary
  sprintProgress: { done: number; total: number; percent: number }
  onToggleTask: (taskId: string, unlocksTopicId?: string, allOtherDone?: boolean) => void
  onSelectDay: (dayNumber: number) => void
  earliestMissedDay: number | null
}

const DEFAULT_SECONDS = 25 * 60

export function TodayMission({
  plan,
  todayDayNumber,
  todayISO,
  taskChecks,
  overall,
  sprintProgress,
  onToggleTask,
  onSelectDay,
  earliestMissedDay,
}: TodayMissionProps) {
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

  const { weekday, formatted } = formatDisplayDate(plan.dateISO)
  const isToday = plan.dateISO === todayISO || plan.dayNumber === todayDayNumber
  const graha = getRulingGrahaForDate(plan.dateISO)

  const doneCount = plan.tasks.filter((t) => Boolean(taskChecks[t.id])).length
  const totalTasks = plan.tasks.length
  const todayPercent = totalTasks === 0 ? 0 : Math.round((doneCount / totalTasks) * 100)
  const doneMinutes = plan.tasks
    .filter((t) => Boolean(taskChecks[t.id]))
    .reduce((acc, t) => acc + t.minutes, 0)
  const totalMinutes = plan.tasks.reduce((acc, t) => acc + t.minutes, 0)

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const secs = String(secondsLeft % 60).padStart(2, '0')

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Calm Live Progress Readout — updates on every single checkbox */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-neutral-800 bg-[#0a0a0a] p-4">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>Today&apos;s Tasks</span>
            <span className="font-mono text-white tabular-nums">{todayPercent}%</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-900">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all duration-300"
              style={{ width: `${todayPercent}%` }}
            />
          </div>
          <div className="mt-2 font-mono text-[11px] text-neutral-500 tabular-nums">
            {doneCount}/{totalTasks} done · {doneMinutes}/{totalMinutes}m logged
          </div>
        </div>

        <div className="rounded-lg border border-neutral-800 bg-[#0a0a0a] p-4">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span className="truncate pr-2">{plan.sprintTitle}</span>
            <span className="font-mono text-white tabular-nums">{sprintProgress.percent}%</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-900">
            <div
              className="h-full rounded-full bg-sky-400 transition-all duration-300"
              style={{ width: `${sprintProgress.percent}%` }}
            />
          </div>
          <div className="mt-2 font-mono text-[11px] text-neutral-500 tabular-nums">
            {sprintProgress.done}/{sprintProgress.total} sprint tasks
          </div>
        </div>

        <div className="rounded-lg border border-neutral-800 bg-[#0a0a0a] p-4">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>Overall Q1 Journey</span>
            <span className="font-mono text-white tabular-nums">{overall.overallPercent}%</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-900">
            <div
              className="h-full rounded-full bg-white transition-all duration-300"
              style={{ width: `${overall.overallPercent}%` }}
            />
          </div>
          <div className="mt-2 font-mono text-[11px] text-neutral-500 tabular-nums">
            {overall.completedTasks}/{overall.totalTasks} tasks · {overall.completedDays}/
            {overall.totalDays} days
          </div>
        </div>
      </div>

      {/* Main Calm Focus Card */}
      <section className="rounded-lg border border-neutral-800 bg-[#0a0a0a] p-6">
        {/* Date, Day Counter & Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800/80 pb-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-neutral-800 bg-[#111111] px-2.5 py-1 font-mono text-xs text-neutral-200 tabular-nums">
              <Calendar className="h-3.5 w-3.5 text-neutral-400" />
              {weekday}, {formatted}
            </span>
            <span
              className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold tabular-nums ${
                plan.dayNumber === 0
                  ? 'border border-amber-500/30 bg-amber-500/10 text-amber-300'
                  : isToday
                    ? 'bg-white text-black'
                    : 'border border-neutral-700 bg-neutral-900 text-neutral-300'
              }`}
            >
              {plan.dayNumber === 0 ? 'DAY 0 · PLANNING DAY' : `DAY ${plan.dayNumber} OF 89`}
            </span>
            {isToday && plan.dayNumber > 0 && (
              <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] text-emerald-400">
                TODAY
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {earliestMissedDay !== null && earliestMissedDay !== plan.dayNumber && (
              <button
                type="button"
                onClick={() => onSelectDay(earliestMissedDay)}
                className="mr-1 inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-300 hover:bg-amber-500/20"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                Catch up Day {earliestMissedDay}
              </button>
            )}
            <button
              type="button"
              disabled={plan.dayNumber <= 0}
              onClick={() => onSelectDay(plan.dayNumber - 1)}
              aria-label="Previous day"
              className="rounded-md border border-neutral-800 bg-[#111111] p-1.5 text-neutral-400 hover:border-neutral-700 hover:text-white disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectDay(todayDayNumber)}
              className="rounded-md border border-neutral-800 bg-[#111111] px-2.5 py-1 text-xs font-medium text-neutral-300 hover:border-neutral-700 hover:text-white"
            >
              Today
            </button>
            <button
              type="button"
              disabled={plan.dayNumber >= 89}
              onClick={() => onSelectDay(plan.dayNumber + 1)}
              aria-label="Next day"
              className="rounded-md border border-neutral-800 bg-[#111111] p-1.5 text-neutral-400 hover:border-neutral-700 hover:text-white disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Ruling Graha / Vedic Alignment Cue */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-neutral-800/80 bg-[#111111] px-4 py-3">
          <div className="flex items-start gap-2.5">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <div className="text-xs font-medium text-neutral-200">
                {graha.vara} · <span className="text-amber-300">{graha.name}</span>{' '}
                <span className="text-neutral-500">({graha.sanskrit})</span>
              </div>
              <div className="mt-0.5 text-xs text-neutral-400">{graha.cue}</div>
            </div>
          </div>
          <span className="font-mono text-xs text-neutral-400 tabular-nums">
            Day Alignment:{' '}
            <span className={todayPercent === 100 ? 'text-emerald-400' : 'text-white'}>
              {todayPercent}%
            </span>
          </span>
        </div>

        {/* Descriptive Title & Objective */}
        <div className="mt-6">
          <h2 className="text-2xl font-semibold tracking-tight text-white">{plan.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-400">{plan.objective}</p>
        </div>

        {/* Task Checklist */}
        <div className="mt-6 space-y-3">
          {plan.tasks.map((task, idx) => {
            const checked = Boolean(taskChecks[task.id])
            const allOtherDone = plan.tasks
              .filter((t) => t.id !== task.id)
              .every((t) => Boolean(taskChecks[t.id]))

            return (
              <button
                key={task.id}
                type="button"
                onClick={() => onToggleTask(task.id, plan.unlocksTopicId, allOtherDone && !checked)}
                className={`flex w-full items-start justify-between gap-4 rounded-lg border p-4 text-left transition ${
                  checked
                    ? 'border-emerald-500/35 bg-emerald-950/15'
                    : 'border-neutral-800 bg-[#111111] hover:border-neutral-700'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  {checked ? (
                    <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <Square className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] text-neutral-500">
                        STEP {idx + 1}
                      </span>
                      {task.handCode && (
                        <span className="inline-flex items-center gap-1 rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-amber-300">
                          <Terminal className="h-2.5 w-2.5" />
                          HAND-CODE · SATISFIES RAHU
                        </span>
                      )}
                    </div>
                    <div
                      className={`mt-1 text-sm leading-relaxed ${
                        checked ? 'text-neutral-500 line-through' : 'text-neutral-100'
                      }`}
                    >
                      {task.text}
                    </div>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-xs text-neutral-500 tabular-nums">
                  {task.minutes}m
                </span>
              </button>
            )
          })}
        </div>

        {todayPercent === 100 && (
          <div className="mt-4 flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-950/20 px-4 py-3 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              Day {plan.dayNumber} complete. {graha.name} is satisfied for today—rest well or
              preview tomorrow.
            </span>
          </div>
        )}

        {/* Resources + Calm 25m Timer Footer */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-800/80 pt-5">
          <div className="flex flex-wrap gap-2">
            {plan.resources.map((res) => (
              <a
                key={res.url}
                href={res.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-neutral-800 bg-[#111111] px-3 py-1.5 text-xs font-medium text-neutral-300 transition hover:border-neutral-600 hover:text-white"
              >
                <span>{res.title}</span>
                <ExternalLink className="h-3 w-3 text-neutral-500" />
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2 rounded-md border border-neutral-800 bg-[#111111] px-3 py-1.5">
            <Timer className="h-3.5 w-3.5 text-neutral-400" />
            <span className="font-mono text-sm font-semibold text-white tabular-nums">
              {mins}:{secs}
            </span>
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="ml-1 inline-flex items-center gap-1 rounded bg-white px-2.5 py-1 text-[11px] font-semibold text-black hover:bg-neutral-200"
            >
              {running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {running ? 'Pause' : 'Focus'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false)
                setSecondsLeft(DEFAULT_SECONDS)
              }}
              aria-label="Reset timer"
              className="rounded p-1 text-neutral-400 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
