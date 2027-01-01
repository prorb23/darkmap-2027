import { addDaysISO, diffDaysISO, parseISODate } from './retention'
import type { PacingSummary } from './types'

export function computeQuarterPacing(
  quarterStartISO: string,
  quarterEndISO: string,
  todayISO: string,
  completedCount: number,
  totalCount: number,
): PacingSummary {
  const totalDays = Math.max(1, diffDaysISO(quarterStartISO, quarterEndISO) + 1)
  const rawElapsed =
    parseISODate(todayISO) < parseISODate(quarterStartISO)
      ? 0
      : Math.min(totalDays, diffDaysISO(quarterStartISO, todayISO) + 1)
  const daysRemaining = Math.max(0, totalDays - rawElapsed)

  const expectedPercent = Math.round((rawElapsed / totalDays) * 100)
  const actualPercent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100)
  const deltaPercent = actualPercent - expectedPercent

  let status: PacingSummary['status'] = 'on-track'
  if (deltaPercent >= 8) status = 'ahead'
  else if (deltaPercent <= -10) status = 'behind'

  return {
    daysElapsed: rawElapsed,
    totalDays,
    daysRemaining,
    expectedPercent,
    actualPercent,
    deltaPercent,
    status,
  }
}

export function computeStreak(
  habitLog: Record<string, string[]>,
  todayISO: string,
  minHabitsForStreak = 2,
): number {
  let streak = 0
  let cursor = todayISO
  const todayCount = habitLog[todayISO]?.length ?? 0

  // If today hasn't hit the threshold yet, start counting from yesterday so active streaks don't vanish mid-day
  if (todayCount < minHabitsForStreak) {
    cursor = addDaysISO(todayISO, -1)
  }

  while ((habitLog[cursor]?.length ?? 0) >= minHabitsForStreak) {
    streak += 1
    cursor = addDaysISO(cursor, -1)
  }

  return streak
}
