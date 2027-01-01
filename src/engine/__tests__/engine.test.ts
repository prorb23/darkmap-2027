import { describe, expect, it } from 'vitest'
import { computeQuarterPacing, computeStreak } from '../pacing'
import {
  applyReview,
  computeRetentionPercent,
  createInitialProgress,
  getDueTopics,
  getNextReviewDate,
  isDueForReview,
} from '../retention'
import type { TopicNode } from '../types'

const sampleTopic: TopicNode = {
  id: 'git-objects',
  areaId: 'daily-tools',
  quarter: 'Q1',
  weekTarget: 1,
  title: 'Git Objects & Content Addressing',
  summary: 'Blobs, trees, commits, and reflog.',
  handCodeRule: 'Inspect .git/objects manually',
  recallPrompts: ['What is a branch in Git?'],
  resources: [],
}

describe('retention engine', () => {
  it('starts at 100% retention on completion day and decays over time', () => {
    const prog = createInitialProgress('2027-01-01')
    expect(computeRetentionPercent(prog, '2027-01-01')).toBe(100)
    expect(computeRetentionPercent(prog, '2027-01-03')).toBeLessThan(100)
    expect(isDueForReview(prog, '2027-01-01')).toBe(false)
    expect(isDueForReview(prog, '2027-01-02')).toBe(true)
    expect(getNextReviewDate(prog)).toBe('2027-01-02')
  })

  it('expands interval on good/easy reviews and shrinks on hard', () => {
    const initial = createInitialProgress('2027-01-01')
    const afterGood1 = applyReview(initial, 'good', '2027-01-02')
    expect(afterGood1.intervalDays).toBe(2)

    const afterGood2 = applyReview(afterGood1, 'good', '2027-01-04')
    expect(afterGood2.intervalDays).toBe(4)

    const afterHard = applyReview(afterGood2, 'hard', '2027-01-08')
    expect(afterHard.intervalDays).toBe(2)
    expect(afterHard.easeFactor).toBeLessThan(afterGood2.easeFactor)
  })

  it('returns due topics sorted by lowest retention first', () => {
    const topic2: TopicNode = { ...sampleTopic, id: 'jvm-gc', title: 'JVM GC' }
    const p1 = createInitialProgress('2027-01-01') // more overdue
    const p2 = createInitialProgress('2027-01-04') // less overdue
    const due = getDueTopics(
      [sampleTopic, topic2],
      { 'git-objects': p1, 'jvm-gc': p2 },
      '2027-01-06',
    )
    expect(due.map((d) => d.topic.id)).toEqual(['git-objects', 'jvm-gc'])
  })
})

describe('pacing and streak engine', () => {
  it('calculates quarter pacing accurately', () => {
    const pacing = computeQuarterPacing('2027-01-01', '2027-03-31', '2027-01-15', 5, 10)
    expect(pacing.totalDays).toBe(90)
    expect(pacing.daysElapsed).toBe(15)
    expect(pacing.actualPercent).toBe(50)
    expect(pacing.status).toBe('ahead')
  })

  it('computes consecutive daily habit streaks gracefully', () => {
    const log = {
      '2027-01-01': ['exercism', 'spring'],
      '2027-01-02': ['exercism', 'dsa'],
      '2027-01-03': ['exercism'], // only 1 habit today so far
    }
    expect(computeStreak(log, '2027-01-03', 2)).toBe(2)
    expect(computeStreak({ ...log, '2027-01-03': ['exercism', 'spring'] }, '2027-01-03', 2)).toBe(3)
  })
})
