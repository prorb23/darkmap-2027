import { Sparkles } from 'lucide-react'
import type { DailyPlan } from '../engine/schedule'
import type { TopicNode, TopicProgress } from '../engine/types'
import { computeNavagrahaAlignment } from '../engine/vedic'

interface VedicAlignmentViewProps {
  plans: DailyPlan[]
  taskChecks: Record<string, boolean>
  progress: Record<string, TopicProgress>
  topics: TopicNode[]
  todayISO: string
}

export function VedicAlignmentView({
  plans,
  taskChecks,
  progress,
  topics,
  todayISO,
}: VedicAlignmentViewProps) {
  const items = computeNavagrahaAlignment(plans, taskChecks, progress, topics, todayISO)
  const satisfiedCount = items.filter((i) => i.status === 'satisfied').length

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-lg border border-neutral-800 bg-[#0a0a0a] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <Sparkles className="h-4 w-4 text-amber-400" />
              Navagraha Alignment · Satisfying the Cosmic Bosses
            </h2>
            <p className="mt-1 text-sm text-neutral-400">
              In Jyotish, every planet is satisfied by disciplined karma, not wishes. Each Graha
              meter rises automatically as you complete real engineering work on its day, code by
              hand (Rahu), and retain memory (Ketu).
            </p>
          </div>
          <div className="rounded-md border border-neutral-800 bg-[#111111] px-3 py-1.5 font-mono text-xs text-neutral-200 tabular-nums">
            {satisfiedCount} / 9 Aligned
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(({ graha, doneCount, targetCount, percent, status }) => (
          <div
            key={graha.id}
            className={`rounded-lg border p-4 transition ${
              status === 'satisfied'
                ? 'border-emerald-500/35 bg-emerald-950/10'
                : 'border-neutral-800 bg-[#0a0a0a]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-sm font-semibold text-white">
                  {graha.name}{' '}
                  <span className="font-normal text-neutral-500">{graha.sanskrit}</span>
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-neutral-500">
                  {graha.vara ?? 'Shadow Node'}
                </div>
              </div>
              <span
                className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                  status === 'satisfied'
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : status === 'rising'
                      ? 'bg-amber-500/15 text-amber-300'
                      : 'bg-neutral-900 text-neutral-500'
                }`}
              >
                {status}
              </span>
            </div>

            <div className="mt-3 text-xs font-medium text-neutral-300">{graha.domain}</div>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500">
              {graha.engineeringVirtue}
            </p>

            <div className="mt-4">
              <div className="mb-1 flex justify-between font-mono text-[11px] text-neutral-400 tabular-nums">
                <span>
                  {doneCount}/{targetCount} actions
                </span>
                <span className="text-white">{percent}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-neutral-900">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    status === 'satisfied'
                      ? 'bg-emerald-400'
                      : status === 'rising'
                        ? 'bg-amber-400'
                        : 'bg-neutral-700'
                  }`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
