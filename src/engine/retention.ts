import type { ReviewRating, TopicNode, TopicProgress } from './types'

const MS_PER_DAY = 86_400_000

export function parseISODate(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

export function addDaysISO(iso: string, days: number): string {
  const ms = parseISODate(iso) + days * MS_PER_DAY
  return new Date(ms).toISOString().slice(0, 10)
}

export function diffDaysISO(fromISO: string, toISO: string): number {
  return Math.max(0, Math.round((parseISODate(toISO) - parseISODate(fromISO)) / MS_PER_DAY))
}

export function createInitialProgress(todayISO: string): TopicProgress {
  return {
    completedAt: todayISO,
    lastReviewedAt: todayISO,
    intervalDays: 1,
    easeFactor: 2.1,
    reviewCount: 0,
  }
}

export function getNextReviewDate(progress: TopicProgress): string {
  return addDaysISO(progress.lastReviewedAt, progress.intervalDays)
}

/**
 * Computes retention percentage [0, 100] using an exponential forgetting curve
 * where intervalDays represents the stability half-life.
 */
export function computeRetentionPercent(progress: TopicProgress, todayISO: string): number {
  const elapsed = diffDaysISO(progress.lastReviewedAt, todayISO)
  if (elapsed === 0) return 100
  const stability = Math.max(1, progress.intervalDays)
  const retention = Math.exp((-Math.LN2 * elapsed) / (stability * 1.45))
  return Math.max(0, Math.min(100, Math.round(retention * 100)))
}

export function isDueForReview(progress: TopicProgress, todayISO: string): boolean {
  return parseISODate(todayISO) >= parseISODate(getNextReviewDate(progress))
}

export function applyReview(
  progress: TopicProgress,
  rating: ReviewRating,
  todayISO: string,
): TopicProgress {
  const nextCount = progress.reviewCount + 1
  let nextInterval = progress.intervalDays
  let nextEase = progress.easeFactor

  if (rating === 'hard') {
    nextInterval = Math.max(1, Math.round(progress.intervalDays * 0.5))
    nextEase = Math.max(1.3, Number((progress.easeFactor - 0.15).toFixed(2)))
  } else if (rating === 'good') {
    if (progress.reviewCount === 0) nextInterval = 2
    else if (progress.reviewCount === 1) nextInterval = 4
    else nextInterval = Math.max(progress.intervalDays + 1, Math.round(progress.intervalDays * progress.easeFactor))
  } else {
    if (progress.reviewCount === 0) nextInterval = 4
    else nextInterval = Math.max(progress.intervalDays + 2, Math.round(progress.intervalDays * (progress.easeFactor + 0.35)))
    nextEase = Math.min(2.8, Number((progress.easeFactor + 0.1).toFixed(2)))
  }

  return {
    ...progress,
    lastReviewedAt: todayISO,
    intervalDays: nextInterval,
    easeFactor: nextEase,
    reviewCount: nextCount,
  }
}

export interface DueTopicItem {
  topic: TopicNode
  progress: TopicProgress
  retention: number
  nextReviewDate: string
  overdueDays: number
}

export function getDueTopics(
  topics: TopicNode[],
  progressMap: Record<string, TopicProgress>,
  todayISO: string,
): DueTopicItem[] {
  const items: DueTopicItem[] = []
  for (const topic of topics) {
    const prog = progressMap[topic.id]
    if (!prog) continue
    if (!isDueForReview(prog, todayISO)) continue
    const nextReviewDate = getNextReviewDate(prog)
    items.push({
      topic,
      progress: prog,
      retention: computeRetentionPercent(prog, todayISO),
      nextReviewDate,
      overdueDays: diffDaysISO(nextReviewDate, todayISO),
    })
  }
  return items.sort((a, b) => a.retention - b.retention || b.overdueDays - a.overdueDays)
}
