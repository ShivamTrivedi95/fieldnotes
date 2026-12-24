/* What changed in each version, newest first. The first one is the version you're using. A test keeps package.json and the README in step. */

export type Change = { kind: 'New' | 'Better' | 'Fixed' | 'Removed'; what: string }
export type Version = { number: string; date: string; name: string; changes: Change[] }

export const VERSIONS: Version[] = [
  { number: '1.1.0', date: '2026-12-24', name: 'Open on something worth reading', changes: [
    { kind: 'New', what: 'Beside the list, your newest finished lesson is already open.' },
    { kind: 'New', what: 'This version history.' },
    { kind: 'Better', what: 'Go to the handbook and come back, and the lesson you were reading is still there.' },
    { kind: 'Better', what: 'The list of shortcuts shows every key, including Escape.' },
  ] },
  { number: '1.0.1', date: '2026-12-23', name: 'Keep every word', changes: [
    { kind: 'Fixed', what: 'Typing a new rule stopped after the first letter.' },
    { kind: 'Fixed', what: 'Deleting a lesson straight after typing lost the last words. Undo now brings them back too.' },
  ] },
  { number: '1.0.0', date: '2026-12-22', name: 'The first version', changes: [
    { kind: 'New', what: 'Lessons in five parts, from what happened to the one rule you’d tell a teammate.' },
    { kind: 'New', what: 'A handbook that collects your rules by tag.' },
    { kind: 'New', what: 'Sharing blacks out your private words before you can copy.' },
    { kind: 'New', what: 'Everything by keyboard, and layouts from phone to 4K.' },
  ] },
]
export const VERSION = VERSIONS[0].number
