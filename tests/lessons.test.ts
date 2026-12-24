import { describe, expect, it } from 'vitest'
import { redact } from '../src/lib/redact'
import { parseRoute, routeToHash } from '../src/lib/route'
import { fuzzyScore, matchesLesson } from '../src/lib/search'
import { buildShare, SHARE_FORMATS, threadPostLengths } from '../src/lib/share'
import { filledParts, isBlank, lessonToOpen, type Lesson } from '../src/types'

const empty: Lesson = { id: 'a', title: '', symptom: '', assumption: '', cause: '', fix: '', rule: '', code: '', tags: [], createdAt: 0, updatedAt: 0 }
const full: Lesson = {
  ...empty,
  title: 'Acme title',
  symptom: 'Acme symptom',
  assumption: 'Acme assumption',
  cause: 'Acme cause',
  fix: 'Acme fix',
  rule: 'Acme rule',
  code: 'const acme = 1',
  tags: ['acme'],
}

describe('sharing', () => {
  for (const { id } of SHARE_FORMATS)
    it(`leaves no private word in a redacted ${id}, whichever part it was in`, () => {
      expect(buildShare(full, id)).toMatch(/acme/i)
      expect(redact(buildShare(full, id), ['Acme'])).not.toMatch(/acme/i)
    })

  it('leaves out parts that are not written yet', () => {
    expect(buildShare({ ...empty, symptom: 'It broke' }, 'post')).toBe('It broke')
    expect(buildShare(empty, 'markdown')).toBe('# Untitled lesson')
  })

  it('numbers a thread and measures each post', () => {
    const text = buildShare({ ...empty, symptom: 'One', fix: 'Two' }, 'thread')
    expect(text).toBe('1/ One\n\n2/ The fix: Two')
    expect(threadPostLengths(text)).toEqual([6, 15])
  })
})

describe('lessons', () => {
  it('counts a part as written only when it says something', () => {
    expect(filledParts({ ...empty, symptom: 'x', fix: '  ' })).toEqual([true, false, false, false, false])
  })

  it('calls a lesson blank only when every field is', () => {
    expect(isBlank({ ...empty, title: '  ' })).toBe(true)
    for (const part of [{ rule: 'x' }, { code: 'x' }, { tags: ['x'] }]) expect(isBlank({ ...empty, ...part })).toBe(false)
  })

  it('opens the lesson you had open, then the newest finished one, and never a blank one', () => {
    const blank = { ...empty, id: 'blank' }
    const half = { ...empty, id: 'half', symptom: 'x' }
    const done = { ...full, id: 'done' }
    expect(lessonToOpen([blank, half, done])?.id).toBe('done')
    expect(lessonToOpen([blank, half, done], 'half')?.id).toBe('half')
    expect(lessonToOpen([blank, half], 'blank')?.id).toBe('half')
    expect(lessonToOpen([blank])).toBeUndefined()
  })

  it('finds a lesson when every word appears somewhere in it', () => {
    expect(matchesLesson(full, 'RULE const')).toBe(true)
    expect(matchesLesson(full, 'rule missing')).toBe(false)
    expect(matchesLesson(full, '  ')).toBe(true)
  })

  it('ranks a direct match above a scattered one', () => {
    expect(fuzzyScore('new', 'New lesson')).toBeGreaterThan(fuzzyScore('new', 'Never edit words'))
    expect(fuzzyScore('xyz', 'New lesson')).toBe(0)
  })
})

describe('links', () => {
  it('survive a round trip, odd characters included', () => {
    for (const route of [{ view: 'handbook' }, { view: 'lessons', id: 'a b' }, { view: 'tag', tag: 'c/c++ #1', id: 'x' }] as const)
      expect(parseRoute(routeToHash(route))).toEqual(expect.objectContaining(route))
  })
})
