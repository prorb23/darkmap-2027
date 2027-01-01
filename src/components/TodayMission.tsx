import {
  AlertTriangle,
  Calendar,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Pause,
  Play,
  RotateCcw,
  Square,
  Terminal,
  Timer,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { formatDisplayDate, type DailyPlan } from '../engine/schedule'

interface TodayMissionProps {
  plan: DailyPlan
  todayDayNumber: number
  todayISO: string
  taskChecks: Record<string, boolean>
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
  const doneCount = plan.tasks.filter((t) => Boolean(taskChecks[t.id])).length
  const totalMinutes = plan.tasks.reduce((acc, t) => acc + t.minutes, 0)
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const secs = String(secondsLeft % 60).padStart(2, '0')

  return (
    <section className="rounded-lg border border-neutral-800 bg-[#0a0a0a] p-5">
      {/* Top Bar: Date + Day Counter + Navigator */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800/90 pb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-neutral-800 bg-[#111111] px-2.5 py-1 font-mono text-xs font-medium text-neutral-200 tabular-nums">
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
            {plan.dayNumber === 0 ? 'DAY 0 · PLANNING DAY' : `DAY ${plan.dayNumber} / 89`}
          </span>
          {isToday && plan.dayNumber > 0 && (
            <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-400">
              TODAY
            </span>
          )}
          <span className="text-xs text-neutral-500">{plan.sprintTitle}</span>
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

      {/* Main Mission Content + Flow Timer */}
      <div className="mt-4 grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">{plan.title}</h2>
            <span className="font-mono text-xs text-neutral-400 tabular-nums">
              {doneCount}/{plan.tasks.length} tasks · ~{totalMinutes}m total
            </span>
          </div>
          <p className="mt-1 text-sm text-neutral-400">{plan.objective}</p>

          <div className="mt-4 space-y-2">
            {plan.tasks.map((task) => {
              const checked = Boolean(taskChecks[task.id])
              const allOtherDone = plan.tasks
                .filter((t) => t.id !== task.id)
                .every((t) => Boolean(taskChecks[t.id]))

              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => onToggleTask(task.id, plan.unlocksTopicId, allOtherDone && !checked)}
                  className={`flex w-full items-start justify-between gap-3 rounded-md border p-3 text-left transition ${
                    checked
                      ? 'border-emerald-500/30 bg-emerald-950/15'
                      : 'border-neutral-800 bg-[#111111] hover:border-neutral-700'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {checked ? (
                      <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" />
                    )}
                    <div>
                      <span
                        className={`text-sm ${
                          checked ? 'text-neutral-400 line-through' : 'text-neutral-100'
                        }`}
                      >
                        {task.text}
                      </span>
                      {task.handCode && (
                        <span className="ml-2 inline-flex items-center gap-1 rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-amber-300">
                          <Terminal className="h-2.5 w-2.5" />
                          HAND-CODE · NO AI
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-neutral-500 tabular-nums">
                    {task.minutes}m
                  </span>
                </button>
              )
            })}
          </div>

          {plan.resources.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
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
          )}
        </div>

        {/* Right: 25m Flow Sprint Timer */}
        <div className="flex flex-col justify-between rounded-md border border-neutral-800 bg-[#111111] p-4 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-neutral-400">
                <Timer className="h-3.5 w-3.5 text-neutral-300" />
                Focus Block
              </span>
              <span className="font-mono text-[11px] text-neutral-500">AI OFF</span>
            </div>
            <p className="mt-1 text-xs text-neutral-500">
              Lock in for 25 minutes on today&apos;s top task.
            </p>
          </div>

          <div className="my-5 text-center font-mono text-4xl font-semibold tracking-tight text-white tabular-nums">
            {mins}:{secs}
          </div>

          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex items-center gap-1.5 rounded-md bg-white px-4 py-1.5 text-xs font-semibold text-black transition hover:bg-neutral-200"
            >
              {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {running ? 'Pause' : 'Start 25m'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false)
                setSecondsLeft(DEFAULT_SECONDS)
              }}
              className="inline-flex items-center gap-1 rounded-md border border-neutral-800 bg-black px-3 py-1.5 text-xs font-medium text-neutral-300 hover:border-neutral-700 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
