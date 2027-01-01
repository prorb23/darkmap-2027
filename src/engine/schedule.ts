import { addDaysISO, diffDaysISO, parseISODate } from './retention'
import type { ResourceItem } from './types'

export interface DayTaskItem {
  id: string
  text: string
  minutes: number
  handCode?: boolean
}

export interface DailyPlan {
  dayNumber: number // 0 = Jan 1 Planning Day; 1..89 = Jan 2..Mar 31
  dateISO: string
  areaId: string
  sprintTitle: string
  title: string
  objective: string
  tasks: DayTaskItem[]
  resources: ResourceItem[]
  unlocksTopicId?: string
}

export const Q1_PLANNING_DATE = '2027-01-01'
export const Q1_ACTIVE_START = '2027-01-02'
export const Q1_ACTIVE_END = '2027-03-31'
export const Q1_TOTAL_ACTIVE_DAYS = 89

export function getDayNumberForDate(dateISO: string): number {
  if (parseISODate(dateISO) <= parseISODate(Q1_PLANNING_DATE)) return 0
  const day = diffDaysISO(Q1_ACTIVE_START, dateISO) + 1
  return Math.min(Q1_TOTAL_ACTIVE_DAYS, Math.max(1, day))
}

export function getDateForDayNumber(dayNumber: number): string {
  if (dayNumber <= 0) return Q1_PLANNING_DATE
  return addDaysISO(Q1_ACTIVE_START, dayNumber - 1)
}

export function formatDisplayDate(dateISO: string): { weekday: string; formatted: string } {
  const [y, m, d] = dateISO.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  const weekday = dt.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' })
  const formatted = dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
  return { weekday, formatted }
}

export interface OverallProgressSummary {
  completedDays: number
  totalDays: number
  completedTasks: number
  totalTasks: number
  overallPercent: number
  missedDaysCount: number
}

export function computeOverallProgress(
  plans: DailyPlan[],
  taskChecks: Record<string, boolean>,
  currentDayNumber: number,
): OverallProgressSummary {
  const activePlans = plans.filter((p) => p.dayNumber >= 1)
  let completedDays = 0
  let completedTasks = 0
  let totalTasks = 0
  let missedDaysCount = 0

  for (const plan of activePlans) {
    totalTasks += plan.tasks.length
    const doneInDay = plan.tasks.filter((t) => Boolean(taskChecks[t.id])).length
    completedTasks += doneInDay
    if (plan.tasks.length > 0 && doneInDay === plan.tasks.length) {
      completedDays += 1
    } else if (plan.dayNumber < currentDayNumber) {
      missedDaysCount += 1
    }
  }

  const overallPercent = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100)

  return {
    completedDays,
    totalDays: activePlans.length,
    completedTasks,
    totalTasks,
    overallPercent,
    missedDaysCount,
  }
}
