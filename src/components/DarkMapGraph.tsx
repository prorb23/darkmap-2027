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
    <div className="rounded-lg border border-neutral-800 bg-[#0a0a0a] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-200">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            2027 Systems Dark Map
          </h2>
          <p className="text-xs text-neutral-500">
            Click any area to inspect its syllabus and the engineering routes connecting it.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-neutral-400">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Q1 Active
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full border border-neutral-600 bg-neutral-900" />
            Q2–Q4 Phase-Locked
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox="0 0 980 510"
          className="h-auto min-w-[680px] w-full select-none rounded-md border border-neutral-800/80 bg-black"
          role="img"
          aria-label="Interactive 2027 Engineering Systems Map"
        >
          <defs>
            <pattern id="vercelGrid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke="rgba(38,38,38,0.5)"
                strokeWidth="1"
              />
            </pattern>
          </defs>

          <rect width="980" height="510" fill="url(#vercelGrid)" />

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
                  stroke={isHighlighted ? '#ededed' : '#262626'}
                  strokeWidth={isHighlighted ? 1.8 : 1}
                  strokeDasharray={isHighlighted ? undefined : '4 4'}
                  opacity={isHighlighted ? 0.9 : 0.7}
                />
                {isHighlighted && (
                  <g transform={`translate(${midX}, ${midY})`}>
                    <rect
                      x={-64}
                      y={-11}
                      width={128}
                      height={20}
                      rx={4}
                      fill="#0a0a0a"
                      stroke="#525252"
                      strokeWidth={0.9}
                    />
                    <text
                      textAnchor="middle"
                      y={3}
                      fill="#ededed"
                      fontSize="9.5"
                      fontWeight="500"
                    >
                      {route.label}
                    </text>
                  </g>
                )}
              </g>
            )
          })}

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
                opacity={isDimmed ? 0.3 : 1}
              >
                <rect
                  x={-72}
                  y={-28}
                  width={144}
                  height={56}
                  rx={6}
                  fill={isQ1 ? '#0a1410' : '#0a0a0a'}
                  stroke={isSelected ? '#ffffff' : isQ1 ? '#10b981' : '#262626'}
                  strokeWidth={isSelected ? 2 : isQ1 ? 1.2 : 1}
                  strokeDasharray={isQ1 ? undefined : '4 3'}
                />
                <text
                  x={-60}
                  y={-9}
                  fill={isQ1 ? '#34d399' : '#737373'}
                  fontSize="10"
                  fontWeight="600"
                >
                  {area.quarter}
                </text>
                {!isQ1 && (
                  <g transform="translate(52, -17)">
                    <Lock className="h-3 w-3 text-neutral-600" />
                  </g>
                )}
                {isQ1 && total > 0 && (
                  <text
                    x={60}
                    y={-9}
                    textAnchor="end"
                    fill="#34d399"
                    fontSize="10"
                    fontWeight="600"
                    className="tabular-nums"
                  >
                    {done}/{total} ({pct}%)
                  </text>
                )}
                <text
                  x={0}
                  y={12}
                  textAnchor="middle"
                  fill={isQ1 ? '#ededed' : '#a3a3a3'}
                  fontSize="11.5"
                  fontWeight="500"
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
              className="rounded-md border border-neutral-800 bg-[#111111] px-2.5 py-1.5 text-xs text-neutral-300"
            >
              <span className="font-semibold text-white">{r.label}:</span> {r.sharedIdea}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
