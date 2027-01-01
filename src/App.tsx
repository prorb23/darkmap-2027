import { Download, Flame, Layers, Map as MapIcon, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { DarkMapGraph } from './components/DarkMapGraph'
import { RetentionQueue } from './components/RetentionQueue'
import { TodayMission } from './components/TodayMission'
import { TopicInspector } from './components/TopicInspector'
import { Q1_DAILY_SCHEDULE } from './data/q1Schedule'
import { Q1_TOPICS, QUARTER_META } from './data/roadmap2027'
import { computeQuarterPacing } from './engine/pacing'
import { applyReview, createInitialProgress } from './engine/retention'
import { computeOverallProgress, getDayNumberForDate } from './engine/schedule'
import type { AppState, Quarter, ReviewRating } from './engine/types'

const STORAGE_KEY = 'darkmap-2027-state-v2'

function getLocalTodayISO(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { progress: {}, habitLog: {}, notes: {}, taskChecks: {} }
    const parsed = JSON.parse(raw) as Partial<AppState>
    return {
      progress: parsed.progress ?? {},
      habitLog: parsed.habitLog ?? {},
      notes: parsed.notes ?? {},
      taskChecks: parsed.taskChecks ?? {},
    }
  } catch {
    return { progress: {}, habitLog: {}, notes: {}, taskChecks: {} }
  }
}

export function App() {
  const [state, setState] = useState<AppState>(loadState)
  const todayISO = getLocalTodayISO()
  const todayDayNumber = getDayNumberForDate(todayISO)

  const [viewedDayNumber, setViewedDayNumber] = useState<number>(todayDayNumber)
  const [selectedAreaId, setSelectedAreaId] = useState<string>(
    Q1_DAILY_SCHEDULE[todayDayNumber]?.areaId ?? 'daily-tools',
  )
  const [activeQuarter, setActiveQuarter] = useState<Quarter | 'ALL'>('ALL')
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore quota errors
    }
  }, [state])

  const taskChecks = state.taskChecks ?? {}
  const activePlan = Q1_DAILY_SCHEDULE[viewedDayNumber] ?? Q1_DAILY_SCHEDULE[0]
  const overall = computeOverallProgress(Q1_DAILY_SCHEDULE, taskChecks, todayDayNumber)

  const q1Meta = QUARTER_META.Q1
  const q1MasteredCount = Q1_TOPICS.filter((t) => Boolean(state.progress[t.id])).length
  const pacing = computeQuarterPacing(
    q1Meta.startISO,
    q1Meta.endISO,
    todayISO,
    overall.completedDays,
    overall.totalDays,
  )

  const earliestMissedPlan = Q1_DAILY_SCHEDULE.find(
    (p) =>
      p.dayNumber >= 1 &&
      p.dayNumber < todayDayNumber &&
      p.tasks.some((t) => !taskChecks[t.id]),
  )

  const handleSelectDay = (dayNumber: number) => {
    const clamped = Math.max(0, Math.min(89, dayNumber))
    setViewedDayNumber(clamped)
    const plan = Q1_DAILY_SCHEDULE[clamped]
    if (plan) setSelectedAreaId(plan.areaId)
  }

  const handleToggleTask = (
    taskId: string,
    unlocksTopicId?: string,
    completedWholeDay?: boolean,
  ) => {
    setState((prev) => {
      const prevChecks = prev.taskChecks ?? {}
      const nextVal = !prevChecks[taskId]
      const nextChecks = { ...prevChecks, [taskId]: nextVal }
      const nextProgress = { ...prev.progress }

      if (nextVal && completedWholeDay && unlocksTopicId && !nextProgress[unlocksTopicId]) {
        nextProgress[unlocksTopicId] = createInitialProgress(todayISO)
      }

      return {
        ...prev,
        taskChecks: nextChecks,
        progress: nextProgress,
      }
    })
  }

  const handleToggleComplete = (topicId: string) => {
    setState((prev) => {
      const next = { ...prev.progress }
      if (next[topicId]) {
        delete next[topicId]
      } else {
        next[topicId] = createInitialProgress(todayISO)
      }
      return { ...prev, progress: next }
    })
  }

  const handleReview = (topicId: string, rating: ReviewRating) => {
    setState((prev) => {
      const existing = prev.progress[topicId]
      if (!existing) return prev
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [topicId]: applyReview(existing, rating, todayISO),
        },
      }
    })
  }

  const handleUpdateNote = (topicId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [topicId]: text,
      },
    }))
  }

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `darkmap-2027-backup-${todayISO}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<AppState>
        setState({
          progress: parsed.progress ?? {},
          habitLog: parsed.habitLog ?? {},
          notes: parsed.notes ?? {},
          taskChecks: parsed.taskChecks ?? {},
        })
      } catch {
        // ignore invalid json
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="min-h-screen bg-black text-[#ededed]">
      {/* Vercel-style Minimal Header */}
      <header className="sticky top-0 z-20 border-b border-neutral-800 bg-black/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-md border border-neutral-800 bg-[#111111]">
              <MapIcon className="h-4 w-4 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-semibold tracking-tight text-white">DarkMap 2027</h1>
                <span className="rounded border border-neutral-800 bg-[#111111] px-1.5 py-0.5 font-mono text-[10px] text-neutral-400">
                  JAVA + SPRING BOOT
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-0.5 rounded-md border border-neutral-800 bg-[#0a0a0a] p-0.5 text-xs">
              {(['ALL', 'Q1', 'Q2', 'Q3', 'Q4'] as const).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setActiveQuarter(q)}
                  className={`rounded px-2.5 py-1 font-mono text-[11px] font-medium transition ${
                    activeQuarter === q
                      ? 'bg-white text-black'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-md border border-neutral-800 bg-[#0a0a0a] px-2.5 py-1.5 text-xs font-medium text-neutral-300 hover:border-neutral-700 hover:text-white"
            >
              <Download className="h-3.5 w-3.5" />
              Backup
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-md border border-neutral-800 bg-[#0a0a0a] px-2.5 py-1.5 text-xs font-medium text-neutral-300 hover:border-neutral-700 hover:text-white"
            >
              <Upload className="h-3.5 w-3.5" />
              Restore
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
        {/* Overall Progress Telemetry Strip */}
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-neutral-800 bg-[#0a0a0a] p-4">
            <div className="text-xs font-medium text-neutral-500">Overall Q1 Progress</div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="font-mono text-2xl font-semibold text-white tabular-nums">
                {overall.overallPercent}%
              </span>
              <span className="font-mono text-xs text-neutral-400 tabular-nums">
                {overall.completedTasks}/{overall.totalTasks} tasks
              </span>
            </div>
            <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-neutral-900">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${overall.overallPercent}%` }}
              />
            </div>
          </div>

          <div className="rounded-lg border border-neutral-800 bg-[#0a0a0a] p-4">
            <div className="text-xs font-medium text-neutral-500">Days Completed</div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="font-mono text-2xl font-semibold text-white tabular-nums">
                {overall.completedDays}
                <span className="text-sm text-neutral-500"> / {overall.totalDays}</span>
              </span>
              <span className="font-mono text-xs text-neutral-400 tabular-nums">
                {overall.missedDaysCount > 0 ? (
                  <span className="text-amber-400">{overall.missedDaysCount} missed</span>
                ) : (
                  <span className="text-emerald-400">0 missed</span>
                )}
              </span>
            </div>
            <div className="mt-2 text-xs text-neutral-500">
              Starts Jan 2 (Day 1) → Mar 31 (Day 89)
            </div>
          </div>

          <div className="rounded-lg border border-neutral-800 bg-[#0a0a0a] p-4">
            <div className="text-xs font-medium text-neutral-500">Q1 Time Pace</div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="font-mono text-2xl font-semibold text-white tabular-nums">
                {todayDayNumber === 0 ? 'Day 0' : `Day ${todayDayNumber}`}
              </span>
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-medium ${
                  pacing.status === 'ahead'
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : pacing.status === 'on-track'
                      ? 'bg-neutral-800 text-neutral-300'
                      : 'bg-amber-500/15 text-amber-300'
                }`}
              >
                {todayDayNumber === 0
                  ? 'PLANNING'
                  : pacing.status === 'ahead'
                    ? 'AHEAD'
                    : pacing.status === 'on-track'
                      ? 'ON TRACK'
                      : 'CATCH UP'}
              </span>
            </div>
            <div className="mt-2 text-xs text-neutral-500 tabular-nums">
              {pacing.daysRemaining}d remaining in Q1
            </div>
          </div>

          <div className="rounded-lg border border-neutral-800 bg-[#0a0a0a] p-4">
            <div className="text-xs font-medium text-neutral-500">Topics in Memory Lock</div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="font-mono text-2xl font-semibold text-white tabular-nums">
                {q1MasteredCount}
                <span className="text-sm text-neutral-500"> / {Q1_TOPICS.length}</span>
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-xs text-neutral-400">
                <Flame className="h-3.5 w-3.5 text-amber-400" />
                Active Recall
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1 text-xs text-neutral-500">
              <Layers className="h-3 w-3" />
              Q2–Q4 locked until Q1 finishes
            </div>
          </div>
        </section>

        {/* Hero: Today's Exact Task (Date + Day Counter) */}
        <TodayMission
          plan={activePlan}
          todayDayNumber={todayDayNumber}
          todayISO={todayISO}
          taskChecks={taskChecks}
          onToggleTask={handleToggleTask}
          onSelectDay={handleSelectDay}
          earliestMissedDay={earliestMissedPlan?.dayNumber ?? null}
        />

        {/* Dark Map Topology */}
        <DarkMapGraph
          selectedAreaId={selectedAreaId}
          onSelectArea={setSelectedAreaId}
          activeQuarter={activeQuarter}
          topics={Q1_TOPICS}
          progress={state.progress}
        />

        {/* Inspector + Anti-Forgetting Queue */}
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <TopicInspector
              areaId={selectedAreaId}
              topics={Q1_TOPICS}
              progress={state.progress}
              notes={state.notes}
              todayISO={todayISO}
              onToggleComplete={handleToggleComplete}
              onUpdateNote={handleUpdateNote}
            />
          </div>
          <div className="lg:col-span-5">
            <RetentionQueue
              topics={Q1_TOPICS}
              progress={state.progress}
              todayISO={todayISO}
              onReview={handleReview}
            />
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
