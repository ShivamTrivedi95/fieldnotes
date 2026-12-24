export type Lesson = {
  id: string
  title: string
  symptom: string
  assumption: string
  cause: string
  fix: string
  rule: string
  code: string
  tags: string[]
  createdAt: number
  updatedAt: number
}

/** The five parts of a lesson, in the order a debugging story unfolds. */
export const PARTS = [
  { key: 'symptom', label: 'What happened', hint: 'The symptom you or a user saw.' },
  { key: 'assumption', label: 'Why it looked right', hint: 'The belief that turned out to be wrong.' },
  { key: 'cause', label: 'Root cause', hint: 'What was actually going on.' },
  { key: 'fix', label: 'Fix', hint: 'What you changed, and why it works.' },
  { key: 'rule', label: 'Rule', hint: 'One sentence you would tell a teammate.' },
] as const

export type PartKey = (typeof PARTS)[number]['key']

export function filledParts(lesson: Lesson): boolean[] {
  return PARTS.map((p) => lesson[p.key].trim().length > 0)
}

export function isFinished(lesson: Lesson): boolean {
  return filledParts(lesson).every(Boolean)
}

/** What to show when nothing is picked: the lesson you had open, or else the newest finished one. */
export function lessonToOpen(lessons: Lesson[], lastId?: string): Lesson | undefined {
  const written = lessons.filter((l) => !isBlank(l))
  return written.find((l) => l.id === lastId) ?? written.find(isFinished) ?? written[0]
}

export function isBlank(lesson: Lesson): boolean {
  return (
    !lesson.title.trim() &&
    !lesson.code.trim() &&
    lesson.tags.length === 0 &&
    PARTS.every((p) => !lesson[p.key].trim())
  )
}
