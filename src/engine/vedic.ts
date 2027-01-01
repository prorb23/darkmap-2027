import type { DailyPlan } from './schedule'
import { isDueForReview } from './retention'
import type { TopicNode, TopicProgress } from './types'

export type GrahaId =
  | 'surya'
  | 'chandra'
  | 'mangala'
  | 'budha'
  | 'brihaspati'
  | 'shukra'
  | 'shani'
  | 'rahu'
  | 'ketu'

export interface GrahaInfo {
  id: GrahaId
  name: string
  sanskrit: string
  vara?: string
  weekdayIndex?: number // 0 = Sun .. 6 = Sat
  domain: string
  engineeringVirtue: string
  cue: string
}

export const NAVAGRAHA: GrahaInfo[] = [
  {
    id: 'surya',
    name: 'Surya (Sun)',
    sanskrit: 'सूर्य',
    vara: 'Ravivara · Sunday',
    weekdayIndex: 0,
    domain: 'Core Identity & Authority',
    engineeringVirtue: 'Self-reliance, architecture ownership & calm leadership',
    cue: 'Stand on your own fundamentals—own the system end-to-end.',
  },
  {
    id: 'chandra',
    name: 'Chandra (Moon)',
    sanskrit: 'चन्द्र',
    vara: 'Somavara · Monday',
    weekdayIndex: 1,
    domain: 'Mind, Flow & Stability',
    engineeringVirtue: 'Calm focus without anxiety or constant switching',
    cue: 'Protect your mental stillness—one task, steady breath.',
  },
  {
    id: 'mangala',
    name: 'Mangala (Mars)',
    sanskrit: 'मङ्गल',
    vara: 'Mangalavara · Tuesday',
    weekdayIndex: 2,
    domain: 'Courage & Execution',
    engineeringVirtue: 'Breaking inertia, debugging hard bugs & shipping code',
    cue: 'Attack the hardest bug first without retreating.',
  },
  {
    id: 'budha',
    name: 'Budha (Mercury)',
    sanskrit: 'बुध',
    vara: 'Budhavara · Wednesday',
    weekdayIndex: 3,
    domain: 'Intellect, Syntax & Logic',
    engineeringVirtue: 'Clean Java syntax, DSA reasoning & crisp articulation',
    cue: 'Think clearly, write exact code, explain it out loud.',
  },
  {
    id: 'brihaspati',
    name: 'Brihaspati (Jupiter)',
    sanskrit: 'बृहस्पति',
    vara: 'Guruvara · Thursday',
    weekdayIndex: 4,
    domain: 'Wisdom & Deep Systems',
    engineeringVirtue: 'First-principles understanding of JVM, Spring & architecture',
    cue: 'Seek why it works underneath, not just how to copy it.',
  },
  {
    id: 'shukra',
    name: 'Shukra (Venus)',
    sanskrit: 'शुक्र',
    vara: 'Shukravara · Friday',
    weekdayIndex: 5,
    domain: 'Craft, Harmony & Design',
    engineeringVirtue: 'Clean API contracts, DTO boundaries & refined engineering taste',
    cue: 'Make your code and interfaces clean, balanced, and intentional.',
  },
  {
    id: 'shani',
    name: 'Shani (Saturn)',
    sanskrit: 'शनि',
    vara: 'Shanivara · Saturday',
    weekdayIndex: 6,
    domain: 'Karma, Discipline & Endurance',
    engineeringVirtue: 'Zero shortcuts—tests, Git discipline & daily consistency',
    cue: 'Shani rewards honest, patient effort done every single day.',
  },
  {
    id: 'rahu',
    name: 'Rahu (North Node)',
    sanskrit: 'राहु',
    domain: 'Conquering Illusion & Shortcuts',
    engineeringVirtue: 'Coding by hand with AI autocomplete OFF (no illusion of skill)',
    cue: 'Satisfied every time you write real code with your own hands.',
  },
  {
    id: 'ketu',
    name: 'Ketu (South Node)',
    sanskrit: 'केतु',
    domain: 'Closure & Memory Liberation',
    engineeringVirtue: 'Active recall & finishing what you started without forgetting',
    cue: 'Satisfied when you clear your Memory Queue and close loops.',
  },
]

export function getRulingGrahaForDate(dateISO: string): GrahaInfo {
  const [y, m, d] = dateISO.split('-').map(Number)
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
  return NAVAGRAHA.find((g) => g.weekdayIndex === weekday) ?? NAVAGRAHA[0]
}

export interface GrahaAlignmentItem {
  graha: GrahaInfo
  doneCount: number
  targetCount: number
  percent: number
  status: 'satisfied' | 'rising' | 'dormant'
}

export function computeNavagrahaAlignment(
  plans: DailyPlan[],
  taskChecks: Record<string, boolean>,
  progress: Record<string, TopicProgress>,
  topics: TopicNode[],
  todayISO: string,
): GrahaAlignmentItem[] {
  const activePlans = plans.filter((p) => p.dayNumber >= 1)

  return NAVAGRAHA.map((graha) => {
    if (graha.weekdayIndex !== undefined) {
      const matchingPlans = activePlans.filter((p) => {
        const [y, m, d] = p.dateISO.split('-').map(Number)
        return new Date(Date.UTC(y, m - 1, d)).getUTCDay() === graha.weekdayIndex
      })
      const tasks = matchingPlans.flatMap((p) => p.tasks)
      const done = tasks.filter((t) => Boolean(taskChecks[t.id])).length
      const target = tasks.length
      const percent = target === 0 ? 0 : Math.round((done / target) * 100)
      return {
        graha,
        doneCount: done,
        targetCount: target,
        percent,
        status: percent >= 75 ? 'satisfied' : done > 0 ? 'rising' : 'dormant',
      }
    }

    if (graha.id === 'rahu') {
      const handTasks = activePlans.flatMap((p) => p.tasks).filter((t) => t.handCode)
      const done = handTasks.filter((t) => Boolean(taskChecks[t.id])).length
      const target = handTasks.length
      const percent = target === 0 ? 0 : Math.round((done / target) * 100)
      return {
        graha,
        doneCount: done,
        targetCount: target,
        percent,
        status: percent >= 75 ? 'satisfied' : done > 0 ? 'rising' : 'dormant',
      }
    }

    // Ketu: Mastered topics that are NOT overdue for review
    const mastered = topics.filter((t) => Boolean(progress[t.id]))
    const healthy = mastered.filter((t) => !isDueForReview(progress[t.id], todayISO)).length
    const target = topics.length
    const percent = target === 0 ? 0 : Math.round((healthy / target) * 100)
    return {
      graha,
      doneCount: healthy,
      targetCount: target,
      percent,
      status: percent >= 75 ? 'satisfied' : healthy > 0 ? 'rising' : 'dormant',
    }
  })
}
