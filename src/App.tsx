import { CalendarClock, Download, Map as MapIcon, ShieldCheck, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { DailyFocusBar } from './components/DailyFocusBar'
import { DarkMapGraph } from './components/DarkMapGraph'
import { RetentionQueue } from './components/RetentionQueue'
import { TopicInspector } from './components/TopicInspector'
import { Q1_TOPICS, QUARTER_META } from './data/roadmap2027'
import { computeQuarterPacing } from './engine/pacing'
import { applyReview, createInitialProgress } from './engine/retention'
import type { AppState, Quarter, ReviewRating } from './engine/types'

const STORAGE_KEY = 'darkmap-2027-state-v1'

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
    if (!raw) return { progress: {}, habitLog: {}, notes: {} }
    const parsed = JSON.parse(raw) as Partial<AppState>
    return {
      progress: parsed.progress ?? {},
      habitLog: parsed.habitLog ?? {},
      notes: parsed.notes ?? {},
    }
  } catch {
    return { progress: {}, habitLog: {}, notes: {} }
  }
}

export function App() {
  const [state, setState] = useState<AppState>(loadState)
  const [selectedAreaId, setSelectedAreaId] = useState<string>('spring-anchor')
  const [activeQuarter, setActiveQuarter] = useState<Quarter | 'ALL'>('ALL')
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const todayISO = getLocalTodayISO()

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore quota errors
    }
  }, [state])

  const q1Meta = QUARTER_META.Q1
  const q1CompletedCount = Q1_TOPICS.filter((t) => Boolean(state.progress[t.id])).length
  const pacing = computeQuarterPacing(
    q1Meta.startISO,
    q1Meta.endISO,
    todayISO,
    q1CompletedCount,
    Q1_TOPICS.length,
  )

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

  const handleToggleHabit = (habitId: string) => {
    setState((prev) => {
      const current = prev.habitLog[todayISO] ?? []
      const updated = current.includes(habitId)
        ? current.filter((id) => id !== habitId)
        : [...current, habitId]
      return {
        ...prev,
        habitLog: {
          ...prev.habitLog,
          [todayISO]: updated,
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
        })
      } catch {
        // ignore invalid json
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const paceBadgeStyle =
    pacing.status === 'ahead'
      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
      : pacing.status === 'on-track'
        ? 'border-sky-500/40 bg-sky-500/15 text-sky-300'
        : 'border-amber-500/40 bg-amber-500/15 text-amber-300'

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <MapIcon className="h-5 w-5 text-emerald-400" />
              <h1 className="text-lg font-bold tracking-tight text-slate-100">
                DarkMap 2027
              </h1>
              <span className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                Java + Spring Boot Anchor
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Anti-forgetting &amp; time-boxed systems mastery framework · Phase 1 (Q1) Active
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 p-1 text-xs">
              {(['ALL', 'Q1', 'Q2', 'Q3', 'Q4'] as const).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setActiveQuarter(q)}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    activeQuarter === q
                      ? 'bg-slate-700 text-slate-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white"
            >
              <Download className="h-3.5 w-3.5" />
              Backup
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white"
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

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6">
        {/* Q1 Pacing & Anti-Switch Guardrail */}
        <section className="grid gap-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                <CalendarClock className="h-4 w-4 text-sky-400" />
                Q1 Sprint Pacing · Day {pacing.daysElapsed} of {pacing.totalDays} (
                {pacing.daysRemaining}d left)
              </div>
              <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${paceBadgeStyle}`}>
                {pacing.status === 'ahead'
                  ? `Ahead (+${pacing.deltaPercent}%)`
                  : pacing.status === 'on-track'
                    ? 'On Track'
                    : `Behind (${pacing.deltaPercent}%)`}
              </span>
            </div>

            <div className="mt-3 space-y-2">
              <div>
                <div className="mb-1 flex justify-between text-xs text-slate-400 tabular-nums">
                  <span>
                    Actual Q1 Mastery: {q1CompletedCount}/{Q1_TOPICS.length} topics
                  </span>
                  <span className="font-semibold text-emerald-400">{pacing.actualPercent}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{ width: `${pacing.actualPercent}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs text-slate-500 tabular-nums">
                  <span>Expected Time Pace ({q1Meta.range})</span>
                  <span>{pacing.expectedPercent}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-sky-500/70 transition-all"
                    style={{ width: `${pacing.expectedPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-lg border border-slate-800 bg-slate-950/70 p-3 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              Anti-Loop Contract
            </div>
            <p className="mt-1 leading-relaxed text-slate-400">
              No switching to AI, DevOps, or new languages during Q1. Light up Java + Spring Boot
              + Daily Tools first, then unlock Q2 together.
            </p>
          </div>
        </section>

        {/* Daily Execution + Flow Timer */}
        <DailyFocusBar
          todayISO={todayISO}
          habitLog={state.habitLog}
          onToggleHabit={handleToggleHabit}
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
