import { BrainCircuit, CheckCircle2, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { computeRetentionPercent, getDueTopics } from '../engine/retention'
import type { ReviewRating, TopicNode, TopicProgress } from '../engine/types'

interface RetentionQueueProps {
  topics: TopicNode[]
  progress: Record<string, TopicProgress>
  todayISO: string
  onReview: (topicId: string, rating: ReviewRating) => void
}

export function RetentionQueue({ topics, progress, todayISO, onReview }: RetentionQueueProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const dueItems = getDueTopics(topics, progress, todayISO)

  const completedTopics = topics
    .filter((t) => Boolean(progress[t.id]))
    .map((t) => ({
      topic: t,
      progress: progress[t.id],
      retention: computeRetentionPercent(progress[t.id], todayISO),
    }))
    .sort((a, b) => a.retention - b.retention)

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-200">
            <BrainCircuit className="h-4 w-4 text-amber-400" />
            Anti-Forgetting Review Queue
          </h2>
          <p className="text-xs text-slate-400">
            Active recall before new topics. Prevents forgetting previously learned skills.
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
            dueItems.length > 0
              ? 'border border-amber-500/40 bg-amber-500/15 text-amber-300'
              : 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
          }`}
        >
          {dueItems.length} Due Today
        </span>
      </div>

      {completedTopics.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-800 bg-slate-950/60 p-4 text-center text-xs text-slate-400">
          Complete your first Q1 topic below to enroll it into spaced-repetition memory protection.
        </div>
      ) : dueItems.length === 0 ? (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-900/60 bg-emerald-950/25 p-3 text-xs text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          All learned topics are above threshold today. Memory decay is under control.
        </div>
      ) : (
        <div className="space-y-2.5">
          {dueItems.map(({ topic, retention, overdueDays }) => {
            const isOpen = expandedId === topic.id
            return (
              <div
                key={topic.id}
                className="rounded-lg border border-amber-500/30 bg-slate-950/80 p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-medium text-slate-100">{topic.title}</div>
                    <div className="text-xs text-slate-400 tabular-nums">
                      Retention: <span className="font-semibold text-amber-300">{retention}%</span>
                      {overdueDays > 0 ? ` · ${overdueDays}d overdue` : ' · Due today'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : topic.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
                  >
                    {isOpen ? 'Hide Recall' : 'Test Recall'}
                    {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </button>
                </div>

                {isOpen && (
                  <div className="mt-3 border-t border-slate-800 pt-3">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Answer out loud before rating:
                    </p>
                    <ul className="mb-3 list-disc space-y-1 pl-4 text-xs text-slate-300">
                      {topic.recallPrompts.map((q) => (
                        <li key={q}>{q}</li>
                      ))}
                    </ul>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onReview(topic.id, 'hard')
                          setExpandedId(null)
                        }}
                        className="rounded-md border border-rose-500/40 bg-rose-500/15 px-3 py-1 text-xs font-medium text-rose-300 hover:bg-rose-500/25"
                      >
                        Forgot / Hard (Reset)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onReview(topic.id, 'good')
                          setExpandedId(null)
                        }}
                        className="rounded-md border border-sky-500/40 bg-sky-500/15 px-3 py-1 text-xs font-medium text-sky-300 hover:bg-sky-500/25"
                      >
                        Recalled Good
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onReview(topic.id, 'easy')
                          setExpandedId(null)
                        }}
                        className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/25"
                      >
                        Crystal Clear (Easy)
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {completedTopics.length > 0 && (
        <div className="mt-4 border-t border-slate-800 pt-3">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <RotateCcw className="h-3.5 w-3.5" />
            Memory Health ({completedTopics.length} mastered)
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {completedTopics.map(({ topic, retention }) => (
              <div
                key={topic.id}
                className="flex items-center justify-between rounded-md border border-slate-800 bg-slate-950/60 px-2.5 py-1.5 text-xs"
              >
                <span className="truncate pr-2 text-slate-300">{topic.title}</span>
                <span
                  className={`shrink-0 font-semibold tabular-nums ${
                    retention >= 80
                      ? 'text-emerald-400'
                      : retention >= 60
                        ? 'text-amber-400'
                        : 'text-rose-400'
                  }`}
                >
                  {retention}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
