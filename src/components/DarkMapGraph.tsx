import { Lock, Sparkles } from 'lucide-react'
import { MAP_AREAS, MAP_ROUTES } from '../data/roadmap2027'
import type { MapArea, Quarter, TopicNode, TopicProgress } from '../engine/types'

interface DarkMapGraphProps {
  selectedAreaId: string
  onSelectArea: (areaId: string) => void
  activeQuarter: Quarter | 'ALL'
  topics: TopicNode[]
  progress: Record<string, TopicProgress>
}

export function DarkMapGraph({
  selectedAreaId,
  onSelectArea,
  activeQuarter,
  topics,
  progress,
}: DarkMapGraphProps) {
  const areaById = new Map<string, MapArea>(MAP_AREAS.map((a) => [a.id, a]))

  const getAreaCompletion = (areaId: string) => {
    const areaTopics = topics.filter((t) => t.areaId === areaId)
    if (areaTopics.length === 0) return { done: 0, total: 0, pct: 0 }
    const done = areaTopics.filter((t) => Boolean(progress[t.id])).length
    return { done, total: areaTopics.length, pct: Math.round((done / areaTopics.length) * 100) }
  }

  const connectedRoutes = MAP_ROUTES.filter(
    (r) => r.from === selectedAreaId || r.to === selectedAreaId,
  )

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-200">
            <Sparkles className="h-4 w-4 text-emerald-400" />
            2027 Engineering Dark Map
          </h2>
          <p className="text-xs text-slate-400">
            Click any area to inspect its syllabus &amp; the routes connecting it to other systems.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
            Q1 Lit / Active
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border border-slate-600 bg-slate-800" />
            Q2–Q4 Phase-Locked
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox="0 0 980 510"
          className="h-auto min-w-[680px] w-full select-none rounded-lg border border-slate-800/80 bg-slate-950/90"
          role="img"
          aria-label="Interactive 2027 Engineering Systems Map"
        >
          <defs>
            <radialGradient id="litGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(16,185,129,0.22)" />
              <stop offset="100%" stopColor="rgba(16,185,129,0)" />
            </radialGradient>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="rgba(30,41,59,0.45)"
                strokeWidth="1"
              />
            </pattern>
          </defs>

          <rect width="980" height="510" fill="url(#grid)" />

          {/* Routes between areas */}
          {MAP_ROUTES.map((route) => {
            const from = areaById.get(route.from)
            const to = areaById.get(route.to)
            if (!from || !to) return null
            const isHighlighted =
              route.from === selectedAreaId || route.to === selectedAreaId
            const midX = (from.x + to.x) / 2
            const midY = (from.y + to.y) / 2
            return (
              <g key={route.id}>
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={isHighlighted ? '#38bdf8' : '#334155'}
                  strokeWidth={isHighlighted ? 2.2 : 1.2}
                  strokeDasharray={isHighlighted ? undefined : '4 4'}
                  opacity={isHighlighted ? 0.95 : 0.55}
                />
                {isHighlighted && (
                  <g transform={`translate(${midX}, ${midY})`}>
                    <rect
                      x={-64}
                      y={-11}
                      width={128}
                      height={20}
                      rx={6}
                      fill="#0f172a"
                      stroke="#38bdf8"
                      strokeWidth={0.9}
                    />
                    <text
                      textAnchor="middle"
                      y={3}
                      fill="#bae6fd"
                      fontSize="9.5"
                      fontWeight="600"
                    >
                      {route.label}
                    </text>
                  </g>
                )}
              </g>
            )
          })}

          {/* Area Nodes */}
          {MAP_AREAS.map((area) => {
            const isQ1 = area.quarter === 'Q1'
            const isSelected = area.id === selectedAreaId
            const isDimmed = activeQuarter !== 'ALL' && area.quarter !== activeQuarter
            const { done, total, pct } = getAreaCompletion(area.id)

            return (
              <g
                key={area.id}
                transform={`translate(${area.x}, ${area.y})`}
                onClick={() => onSelectArea(area.id)}
                className="cursor-pointer"
                opacity={isDimmed ? 0.35 : 1}
              >
                {isQ1 && <circle r={54} fill="url(#litGlow)" />}
                <rect
                  x={-72}
                  y={-28}
                  width={144}
                  height={56}
                  rx={10}
                  fill={isQ1 ? '#062019' : '#0f172a'}
                  stroke={
                    isSelected
                      ? '#38bdf8'
                      : isQ1
                        ? '#10b981'
                        : '#334155'
                  }
                  strokeWidth={isSelected ? 2.4 : isQ1 ? 1.5 : 1}
                  strokeDasharray={isQ1 ? undefined : '4 3'}
                />
                <text
                  x={-60}
                  y={-9}
                  fill={isQ1 ? '#6ee7b7' : '#94a3b8'}
                  fontSize="10"
                  fontWeight="700"
                >
                  {area.quarter}
                </text>
                {!isQ1 && (
                  <g transform="translate(52, -17)">
                    <Lock className="h-3 w-3 text-slate-500" />
                  </g>
                )}
                {isQ1 && total > 0 && (
                  <text
                    x={60}
                    y={-9}
                    textAnchor="end"
                    fill="#34d399"
                    fontSize="10"
                    fontWeight="700"
                    className="tabular-nums"
                  >
                    {done}/{total} ({pct}%)
                  </text>
                )}
                <text
                  x={0}
                  y={12}
                  textAnchor="middle"
                  fill={isQ1 ? '#f8fafc' : '#cbd5e1'}
                  fontSize="11.5"
                  fontWeight="600"
                >
                  {area.name}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {connectedRoutes.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {connectedRoutes.map((r) => (
            <div
              key={r.id}
              className="rounded-lg border border-sky-900/60 bg-sky-950/30 px-2.5 py-1.5 text-xs text-sky-200"
            >
              <span className="font-semibold text-sky-300">{r.label}:</span> {r.sharedIdea}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
