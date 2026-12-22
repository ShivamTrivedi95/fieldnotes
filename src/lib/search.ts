import type { Lesson } from '../types'

/**
 * Subsequence fuzzy score, tuned for short labels like command names and titles.
 * Consecutive characters and word starts score higher. 0 means no match.
 */
export function fuzzyScore(query: string, text: string): number {
  const q = query.trim().toLowerCase()
  if (!q) return 1
  const t = text.toLowerCase()
  if (t.includes(q)) return 100 + (t.startsWith(q) ? 50 : 0) - t.length / 100

  let score = 0
  let ti = 0
  let streak = 0
  for (const ch of q) {
    if (ch === ' ') continue
    const found = t.indexOf(ch, ti)
    if (found === -1) return 0
    const wordStart = found === 0 || /[\s\-_/.]/.test(t[found - 1])
    streak = found === ti ? streak + 1 : 0
    score += 1 + streak * 2 + (wordStart ? 3 : 0)
    ti = found + 1
  }
  return score
}

/** Every word of the query must appear somewhere in the lesson. */
export function matchesLesson(lesson: Lesson, query: string): boolean {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return true
  const hay = [
    lesson.title,
    lesson.symptom,
    lesson.assumption,
    lesson.cause,
    lesson.fix,
    lesson.rule,
    lesson.code,
    lesson.tags.join(' '),
  ]
    .join('\n')
    .toLowerCase()
  return words.every((w) => hay.includes(w))
}
