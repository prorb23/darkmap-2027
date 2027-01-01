import { CheckCircle2, Circle, ExternalLink, Lock, ShieldAlert } from 'lucide-react'
import { MAP_AREAS, QUARTER_META } from '../data/roadmap2027'
import { computeRetentionPercent, getNextReviewDate } from '../engine/retention'
import type { TopicNode, TopicProgress } from '../engine/types'

interface TopicInspectorProps {
  areaId: string
  topics: TopicNode[]
  progress: Record<string, TopicProgress>
  notes: Record<string, string>
  todayISO: string
  onToggleComplete: (topicId: string) => void
  onUpdateNote: (topicId: string, text: string) => void
}

export function TopicInspector({
  areaId,
  topics,
  progress,
  notes,
  todayISO,
  onToggleComplete,
  onUpdateNote,
}: TopicInspectorProps) {
  const area = MAP_AREAS.find((a) => a.id === areaId) ?? MAP_AREAS[0]
  const quarterInfo = QUARTER_META[area.quarter]
  const areaTopics = topics.filter((t) => t.areaId === area.id)

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="mb-4 border-b border-slate-800 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-md border border-slate-700 bg-slate-800 px-2 py-0.5 text-xs font-semibold text-slate-200">
            {quarterInfo.label}
          </span>
          {!quarterInfo.unlocked && (
            <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-300">
              <Lock className="h-3 w-3" />
              {area.phaseNote ?? 'Phase-Locked'}
            </span>
          )}
        </div>
        <h2 className="mt-2 text-lg font-bold text-slate-100">{area.name}</h2>
        <p className="text-sm text-slate-400">{area.tagline}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {area.keyIdeas.map((idea) => (
            <span
              key={idea}
              className="rounded-md border border-slate-800 bg-slate-950 px-2 py-0.5 text-xs text-slate-300"
            >
              {idea}
            </span>
          ))}
        </div>
      </div>

      {!quarterInfo.unlocked ? (
        <div className="rounded-lg border border-dashed border-slate-700 bg-slate-950/70 p-5 text-center">
          <Lock className="mx-auto mb-2 h-6 w-6 text-slate-500" />
          <h3 className="text-sm font-semibold text-slate-200">
            {area.quarter} Resources Locked Until Phase {area.quarter.slice(1)}
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
            To break the 2022–2026 switching loop, this area stays locked while you finish Q1 (Java
            by hand + Spring Boot + Daily Tools). We will populate {area.quarter} resources
            together in the next phase.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {areaTopics.map((topic) => {
            const prog = progress[topic.id]
            const isDone = Boolean(prog)
            const retention = prog ? computeRetentionPercent(prog, todayISO) : null

            return (
              <div
                key={topic.id}
                className={`rounded-lg border p-4 transition-colors ${
                  isDone
                    ? 'border-emerald-500/35 bg-emerald-950/15'
                    : 'border-slate-800 bg-slate-950/80'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="font-semibold text-sky-400 tabular-nums">
                        Week {topic.weekTarget} Target
                      </span>
                      {prog && retention !== null && (
                        <span className="text-emerald-400 tabular-nums">
                          · Retention {retention}% · Next review {getNextReviewDate(prog)}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-slate-100">{topic.title}</h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleComplete(topic.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      isDone
                        ? 'border border-emerald-500/40 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                        : 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    {isDone ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Mastered
                      </>
                    ) : (
                      <>
                        <Circle className="h-4 w-4" />
                        Mark Complete
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-300">{topic.summary}</p>

                <div className="mt-3 flex items-start gap-2 rounded-md border border-amber-500/25 bg-amber-500/10 p-2.5 text-xs text-amber-200">
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span>
                    <strong className="font-semibold">Hand-Code Rule:</strong> {topic.handCodeRule}
                  </span>
                </div>

                <div className="mt-3">
                  <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Q1 Resources
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {topic.resources.map((res) => (
                      <a
                        key={res.url}
                        href={res.url}
                        target="_blank"
                        rel="noreferrer"
                        className="group rounded-md border border-slate-800 bg-slate-900/90 p-2.5 hover:border-sky-500/50"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-sky-300 group-hover:text-sky-200">
                          <span className="truncate">{res.title}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        </div>
                        <p className="mt-1 text-[11px] text-slate-400">{res.note}</p>
                      </a>
                    ))}
                  </div>
                </div>

                <div className="mt-3">
                  <label
                    htmlFor={`note-${topic.id}`}
                    className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400"
                  >
                    Your Own Notes (Explain it in your words)
                  </label>
                  <textarea
                    id={`note-${topic.id}`}
                    rows={2}
                    value={notes[topic.id] ?? ''}
                    onChange={(e) => onUpdateNote(topic.id, e.target.value)}
                    placeholder="Write what you learned or bugs you hit so you never re-learn from zero..."
                    className="w-full rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
