import { describe, expect, it } from 'vitest'
import { computeQuarterPacing, computeStreak } from '../pacing'
import { computeOverallProgress, formatDisplayDate, getDateForDayNumber, getDayNumberForDate } from '../schedule'
import { computeNavagrahaAlignment, getRulingGrahaForDate } from '../vedic'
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

describe('day-wise schedule engine', () => {
  it('maps Jan 1 2027 to Day 0 (Planning Day) and Jan 2 2027 to Day 1', () => {
    expect(getDayNumberForDate('2027-01-01')).toBe(0)
    expect(getDayNumberForDate('2027-01-02')).toBe(1)
    expect(getDayNumberForDate('2027-03-31')).toBe(89)
    expect(getDateForDayNumber(0)).toBe('2027-01-01')
    expect(getDateForDayNumber(1)).toBe('2027-01-02')
    expect(getDateForDayNumber(89)).toBe('2027-03-31')
  })

  it('formats weekday and date cleanly in UTC', () => {
    const d0 = formatDisplayDate('2027-01-01')
    expect(d0.weekday).toBe('Friday')
    const d1 = formatDisplayDate('2027-01-02')
    expect(d1.weekday).toBe('Saturday')
  })

  it('computes overall progress and missed days accurately', () => {
    const plans = [
      {
        dayNumber: 0,
        dateISO: '2027-01-01',
        areaId: 'daily-tools',
        sprintTitle: 'Prep',
        title: 'Planning Day',
        objective: 'Setup',
        tasks: [{ id: 'd0-1', text: 'Setup', minutes: 20 }],
        resources: [],
      },
      {
        dayNumber: 1,
        dateISO: '2027-01-02',
        areaId: 'lang-runtime',
        sprintTitle: 'Sprint 1',
        title: 'Day 1',
        objective: 'Rewire',
        tasks: [
          { id: 'd1-1', text: 'Task A', minutes: 30 },
          { id: 'd1-2', text: 'Task B', minutes: 30 },
        ],
        resources: [],
      },
      {
        dayNumber: 2,
        dateISO: '2027-01-03',
        areaId: 'lang-runtime',
        sprintTitle: 'Sprint 1',
        title: 'Day 2',
        objective: 'Rewire',
        tasks: [{ id: 'd2-1', text: 'Task C', minutes: 30 }],
        resources: [],
      },
    ]
    const summary = computeOverallProgress(plans, { 'd1-1': true, 'd1-2': true }, 3)
    expect(summary.totalDays).toBe(2)
    expect(summary.completedDays).toBe(1)
    expect(summary.completedTasks).toBe(2)
    expect(summary.totalTasks).toBe(3)
    expect(summary.overallPercent).toBe(67)
    expect(summary.missedDaysCount).toBe(1)
  })
})

describe('vedic graha alignment engine', () => {
  it('maps weekdays to their ruling Graha', () => {
    expect(getRulingGrahaForDate('2027-01-01').id).toBe('shukra') // Friday
    expect(getRulingGrahaForDate('2027-01-02').id).toBe('shani') // Saturday
  })

  it('computes alignment percentages for weekday planets, Rahu, and Ketu', () => {
    const plans = [
      {
        dayNumber: 1,
        dateISO: '2027-01-02', // Saturday -> Shani
        areaId: 'lang-runtime',
        sprintTitle: 'Sprint 1',
        title: 'Day 1',
        objective: 'Rewire',
        tasks: [{ id: 'd1-1', text: 'Code by hand', minutes: 30, handCode: true }],
        resources: [],
      },
    ]
    const alignment = computeNavagrahaAlignment(
      plans,
      { 'd1-1': true },
      { 'git-objects': createInitialProgress('2027-01-01') },
      [sampleTopic],
      '2027-01-01',
    )
    const shani = alignment.find((a) => a.graha.id === 'shani')
    const rahu = alignment.find((a) => a.graha.id === 'rahu')
    const ketu = alignment.find((a) => a.graha.id === 'ketu')
    expect(shani?.percent).toBe(100)
    expect(rahu?.percent).toBe(100)
    expect(ketu?.percent).toBe(100)
  })
})
