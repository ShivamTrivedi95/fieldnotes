import type { Lesson } from './types'

const DAY = 86_400_000
const now = Date.now()

function lesson(partial: Partial<Lesson> & Pick<Lesson, 'id' | 'title'>, daysAgo: number): Lesson {
  const at = now - daysAgo * DAY
  return {
    symptom: '',
    assumption: '',
    cause: '',
    fix: '',
    rule: '',
    code: '',
    tags: [],
    createdAt: at,
    updatedAt: at,
    ...partial,
  }
}

/** Sample lessons for a first visit. "Acme" is a sample private word, to show the redaction guard. */
export const SEED_LESSONS: Lesson[] = [
  lesson(
    {
      id: 'seed-autosave',
      title: 'Autosave dropped edits made during a save',
      symptom:
        'In the Acme diagram editor, text typed while a save request was in flight never reached the server. No errors, no failed requests.',
      assumption: 'Clearing the pending changes after a successful save felt like the careful order.',
      cause:
        "The pending slot meant 'not sent yet', but it was cleared on success, after newer edits had already landed in it.",
      fix: 'Clear the pending payload when handing it to the request, allow one request in flight, and flush whatever queued up once it settles.',
      rule: "Keep 'not sent yet' and 'not confirmed yet' in separate places.",
      code: `function flush() {
  if (inFlight || !pending) return
  const snapshot = pending
  pending = null // cleared on hand-off, not on success
  inFlight = true
  save(snapshot).finally(() => {
    inFlight = false
    flush() // send what queued meanwhile
  })
}`,
      tags: ['react', 'state'],
    },
    0,
  ),
  lesson(
    {
      id: 'seed-translate',
      title: 'Drag handle jumped by half its height',
      symptom: 'While dragging, the handle jumped down by 50% of its own height.',
      assumption: 'The centring utility used transform, so overriding transform during the drag seemed safe.',
      cause:
        'Tailwind v4 compiles -translate-y-1/2 to the standalone translate property, which stacks with an inline transform instead of being replaced by it.',
      fix: 'Set translate instead of transform while dragging.',
      rule: 'In Tailwind v4, translate, scale and rotate are their own CSS properties, separate from transform.',
      tags: ['css', 'tailwind'],
    },
    2,
  ),
  lesson(
    {
      id: 'seed-suspense',
      title: 'Dialog crashed only on the slow server',
      symptom: 'A dialog crashed with a minified React error, but only on a slow environment.',
      assumption: 'Translations load fast, so components could fetch their namespace on first render.',
      cause:
        'A component suspended while the dialog was animating open, and no Suspense boundary sat close enough to catch it.',
      fix: 'Wrap the dialog content in its own Suspense boundary, and preload the translations when the page mounts.',
      rule: 'Anything on first paint needs its data ready, or a Suspense boundary right next to it.',
      tags: ['react', 'i18n'],
    },
    5,
  ),
  lesson(
    {
      id: 'seed-rtl',
      title: 'Tab indicator slid the wrong way in Arabic',
      symptom: 'In Arabic, the sliding tab indicator moved left while the tabs moved right.',
      assumption: 'Flex rows mirror in right-to-left layouts, so everything inside them would too.',
      cause: "Animated translateX values are absolute. They don't flip with layout direction.",
      fix: 'Multiply the animated x offset by -1 when the layout is right to left.',
      rule: "Layout mirrors in RTL; transforms don't. Flip them yourself.",
      tags: ['rtl', 'react-native'],
    },
    9,
  ),
  lesson(
    {
      id: 'seed-stale',
      title: "Dropdown didn't show the record I just created",
      symptom: 'After creating a project, the project picker in another dialog still showed the old list.',
      assumption: 'The list refetches on mount, so opening the dialog would load fresh data.',
      tags: ['tanstack-query'],
    },
    12,
  ),
]

export const SEED_PRIVATE_WORDS = ['Acme']
