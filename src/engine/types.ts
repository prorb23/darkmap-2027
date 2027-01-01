export type Quarter = 'Q1' | 'Q2' | 'Q3' | 'Q4'

export type ResourceType = 'repo' | 'practice' | 'docs' | 'tool' | 'project'

export interface ResourceItem {
  title: string
  type: ResourceType
  url: string
  note: string
}

export interface TopicNode {
  id: string
  areaId: string
  quarter: Quarter
  weekTarget: number
  title: string
  summary: string
  handCodeRule: string
  recallPrompts: string[]
  resources: ResourceItem[]
}

export interface MapArea {
  id: string
  name: string
  quarter: Quarter
  x: number
  y: number
  tagline: string
  keyIdeas: string[]
  phaseNote?: string
}

export interface MapRoute {
  id: string
  from: string
  to: string
  label: string
  sharedIdea: string
}

export interface TopicProgress {
  completedAt: string
  lastReviewedAt: string
  intervalDays: number
  easeFactor: number
  reviewCount: number
}

export type ReviewRating = 'hard' | 'good' | 'easy'

export interface DailyHabit {
  id: string
  label: string
  minutes: number
  rule: string
}

export interface PacingSummary {
  daysElapsed: number
  totalDays: number
  daysRemaining: number
  expectedPercent: number
  actualPercent: number
  deltaPercent: number
  status: 'ahead' | 'on-track' | 'behind'
}

export interface AppState {
  progress: Record<string, TopicProgress>
  habitLog: Record<string, string[]>
  notes: Record<string, string>
  taskChecks?: Record<string, boolean>
}
