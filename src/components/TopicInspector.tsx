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
    <div className="rounded-lg border border-neutral-800 bg-[#0a0a0a] p-4">
      <div className="mb-4 border-b border-neutral-800 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded border border-neutral-800 bg-[#111111] px-2 py-0.5 font-mono text-xs font-medium text-neutral-300">
            {quarterInfo.label}
          </span>
          {!quarterInfo.unlocked && (
            <span className="inline-flex items-center gap-1 rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-300">
              <Lock className="h-3 w-3" />
              {area.phaseNote ?? 'Phase-Locked'}
            </span>
          )}
        </div>
        <h2 className="mt-2 text-base font-semibold text-white">{area.name}</h2>
        <p className="text-xs text-neutral-400">{area.tagline}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {area.keyIdeas.map((idea) => (
            <span
              key={idea}
              className="rounded border border-neutral-800 bg-[#111111] px-2 py-0.5 text-xs text-neutral-300"
            >
              {idea}
            </span>
          ))}
        </div>
      </div>

      {!quarterInfo.unlocked ? (
        <div className="rounded-md border border-dashed border-neutral-800 bg-[#111111] p-5 text-center">
          <Lock className="mx-auto mb-2 h-5 w-5 text-neutral-500" />
          <h3 className="text-sm font-medium text-neutral-200">
            {area.quarter} Resources Locked Until Phase {area.quarter.slice(1)}
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-neutral-500">
            Finish Q1 first so you don&apos;t restart the switching loop. We will populate{' '}
            {area.quarter} resources together in the next phase.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {areaTopics.map((topic) => {
            const prog = progress[topic.id]
            const isDone = Boolean(prog)
            const retention = prog ? computeRetentionPercent(prog, todayISO) : null

            return (
              <div
                key={topic.id}
                className={`rounded-md border p-3.5 transition ${
                  isDone
                    ? 'border-emerald-500/30 bg-emerald-950/10'
                    : 'border-neutral-800 bg-[#111111]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-neutral-500">
                      <span>WEEK {topic.weekTarget}</span>
                      {prog && retention !== null && (
                        <span className="text-emerald-400 tabular-nums">
                          · {retention}% retention · next {getNextReviewDate(prog)}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-0.5 text-sm font-semibold text-white">{topic.title}</h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleComplete(topic.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      isDone
                        ? 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                        : 'border border-neutral-700 bg-black text-neutral-200 hover:border-neutral-500'
                    }`}
                  >
                    {isDone ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mastered
                      </>
                    ) : (
                      <>
                        <Circle className="h-3.5 w-3.5" />
                        Mark Mastered
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-1.5 text-xs text-neutral-400">{topic.summary}</p>

                <div className="mt-2.5 flex items-start gap-2 rounded border border-amber-500/20 bg-amber-500/5 p-2 text-xs text-amber-200/90">
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span>{topic.handCodeRule}</span>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-2">
                  {topic.resources.map((res) => (
                    <a
                      key={res.url}
                      href={res.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded border border-neutral-800 bg-black px-2 py-1 text-xs text-neutral-300 hover:border-neutral-600 hover:text-white"
                    >
                      <span>{res.title}</span>
                      <ExternalLink className="h-3 w-3 text-neutral-500" />
                    </a>
                  ))}
                </div>

                <textarea
                  rows={2}
                  value={notes[topic.id] ?? ''}
                  onChange={(e) => onUpdateNote(topic.id, e.target.value)}
                  placeholder="Write key takeaways in your own words..."
                  className="mt-2.5 w-full rounded border border-neutral-800 bg-black px-2.5 py-1.5 text-xs text-neutral-200 placeholder:text-neutral-600 focus:border-neutral-500 focus:outline-none"
                />
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
