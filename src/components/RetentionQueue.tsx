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
    <div className="rounded-lg border border-neutral-800 bg-[#0a0a0a] p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-200">
            <BrainCircuit className="h-3.5 w-3.5 text-amber-400" />
            Anti-Forgetting Queue
          </h2>
          <p className="text-xs text-neutral-500">
            Test recall before new work so you never forget prior skills.
          </p>
        </div>
        <span
          className={`rounded-md px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${
            dueItems.length > 0
              ? 'border border-amber-500/30 bg-amber-500/10 text-amber-300'
              : 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
          }`}
        >
          {dueItems.length} DUE
        </span>
      </div>

      {completedTopics.length === 0 ? (
        <div className="rounded-md border border-dashed border-neutral-800 bg-[#111111] p-4 text-center text-xs text-neutral-500">
          Finish your first milestone day or mark a Q1 topic mastered to enter spaced repetition.
        </div>
      ) : dueItems.length === 0 ? (
        <div className="flex items-center gap-2 rounded-md border border-emerald-500/20 bg-emerald-950/15 p-3 text-xs text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          All mastered topics are above threshold today.
        </div>
      ) : (
        <div className="space-y-2.5">
          {dueItems.map(({ topic, retention, overdueDays }) => {
            const isOpen = expandedId === topic.id
            return (
              <div
                key={topic.id}
                className="rounded-md border border-amber-500/30 bg-[#111111] p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-medium text-white">{topic.title}</div>
                    <div className="font-mono text-xs text-neutral-400 tabular-nums">
                      Retention: <span className="text-amber-300">{retention}%</span>
                      {overdueDays > 0 ? ` · ${overdueDays}d overdue` : ' · Due today'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : topic.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-neutral-700 bg-black px-2.5 py-1 text-xs font-medium text-neutral-200 hover:border-neutral-500"
                  >
                    {isOpen ? 'Hide' : 'Test Recall'}
                    {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </button>
                </div>

                {isOpen && (
                  <div className="mt-3 border-t border-neutral-800 pt-3">
                    <p className="mb-2 text-xs font-medium uppercase tracking-wide text-neutral-400">
                      Answer out loud before rating:
                    </p>
                    <ul className="mb-3 list-disc space-y-1 pl-4 text-xs text-neutral-300">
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
                        className="rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                      >
                        Hard (Reset)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onReview(topic.id, 'good')
                          setExpandedId(null)
                        }}
                        className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-xs font-medium text-sky-300 hover:bg-sky-500/20"
                      >
                        Good
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onReview(topic.id, 'easy')
                          setExpandedId(null)
                        }}
                        className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
                      >
                        Easy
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
        <div className="mt-4 border-t border-neutral-800 pt-3">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-neutral-400">
            <RotateCcw className="h-3.5 w-3.5" />
            Memory Health ({completedTopics.length} mastered)
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {completedTopics.map(({ topic, retention }) => (
              <div
                key={topic.id}
                className="flex items-center justify-between rounded-md border border-neutral-800 bg-[#111111] px-2.5 py-1.5 text-xs"
              >
                <span className="truncate pr-2 text-neutral-300">{topic.title}</span>
                <span
                  className={`shrink-0 font-mono font-semibold tabular-nums ${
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
