import { BrainCircuit, CalendarCheck, Download, Map as MapIcon, Sparkles, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { DarkMapGraph } from './components/DarkMapGraph'
import { RetentionQueue } from './components/RetentionQueue'
import { TodayMission } from './components/TodayMission'
import { TopicInspector } from './components/TopicInspector'
import { VedicAlignmentView } from './components/VedicAlignmentView'
import { Q1_DAILY_SCHEDULE } from './data/q1Schedule'
import { Q1_TOPICS } from './data/roadmap2027'
import { applyReview, createInitialProgress, getDueTopics } from './engine/retention'
import { computeOverallProgress, getDayNumberForDate } from './engine/schedule'
import type { AppState, Quarter, ReviewRating } from './engine/types'

const STORAGE_KEY = 'darkmap-2027-state-v2'
type ViewTab = 'today' | 'map' | 'memory' | 'vedic'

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

  const [activeTab, setActiveTab] = useState<ViewTab>('today')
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
  const dueCount = getDueTopics(Q1_TOPICS, state.progress, todayISO).length

  const sprintPlans = Q1_DAILY_SCHEDULE.filter((p) => p.sprintTitle === activePlan.sprintTitle)
  const sprintTasks = sprintPlans.flatMap((p) => p.tasks)
  const sprintDone = sprintTasks.filter((t) => Boolean(taskChecks[t.id])).length
  const sprintProgress = {
    done: sprintDone,
    total: sprintTasks.length,
    percent: sprintTasks.length === 0 ? 0 : Math.round((sprintDone / sprintTasks.length) * 100),
  }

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
      {/* Calm Vercel-style Header with Focused View Tabs */}
      <header className="sticky top-0 z-20 border-b border-neutral-800 bg-black/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md border border-neutral-800 bg-[#111111]">
              <MapIcon className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-white">DarkMap 2027</span>
            <span className="hidden rounded border border-neutral-800 bg-[#111111] px-1.5 py-0.5 font-mono text-[10px] text-neutral-400 sm:inline">
              Q1 · JAVA + SPRING BOOT
            </span>
          </div>

          <nav className="flex items-center gap-1 rounded-md border border-neutral-800 bg-[#0a0a0a] p-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('today')}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1 font-medium transition ${
                activeTab === 'today' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <CalendarCheck className="h-3.5 w-3.5" />
              Today
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('map')}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1 font-medium transition ${
                activeTab === 'map' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              Dark Map
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('memory')}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1 font-medium transition ${
                activeTab === 'memory' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <BrainCircuit className="h-3.5 w-3.5" />
              Memory
              {dueCount > 0 && (
                <span className="rounded bg-amber-500/20 px-1.5 py-0.2 font-mono text-[10px] text-amber-300 tabular-nums">
                  {dueCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('vedic')}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1 font-medium transition ${
                activeTab === 'vedic' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Graha Bosses
            </button>
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1 rounded-md border border-neutral-800 bg-[#0a0a0a] px-2.5 py-1.5 text-xs text-neutral-400 hover:border-neutral-700 hover:text-white"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Backup</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-md border border-neutral-800 bg-[#0a0a0a] px-2.5 py-1.5 text-xs text-neutral-400 hover:border-neutral-700 hover:text-white"
            >
              <Upload className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Restore</span>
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

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {activeTab === 'today' && (
          <TodayMission
            plan={activePlan}
            todayDayNumber={todayDayNumber}
            todayISO={todayISO}
            taskChecks={taskChecks}
            overall={overall}
            sprintProgress={sprintProgress}
            onToggleTask={handleToggleTask}
            onSelectDay={handleSelectDay}
            earliestMissedDay={earliestMissedPlan?.dayNumber ?? null}
          />
        )}

        {activeTab === 'map' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-neutral-400">
                Full 2027 engineering map. Only Q1 resources are unlocked right now.
              </p>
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
            </div>

            <DarkMapGraph
              selectedAreaId={selectedAreaId}
              onSelectArea={setSelectedAreaId}
              activeQuarter={activeQuarter}
              topics={Q1_TOPICS}
              progress={state.progress}
            />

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
        )}

        {activeTab === 'memory' && (
          <div className="mx-auto max-w-3xl">
            <RetentionQueue
              topics={Q1_TOPICS}
              progress={state.progress}
              todayISO={todayISO}
              onReview={handleReview}
            />
          </div>
        )}

        {activeTab === 'vedic' && (
          <VedicAlignmentView
            plans={Q1_DAILY_SCHEDULE}
            taskChecks={taskChecks}
            progress={state.progress}
            topics={Q1_TOPICS}
            todayISO={todayISO}
          />
        )}
      </main>
    </div>
  )
}

export default App
