import { useEffect, useLayoutEffect, useRef } from 'react'
import { modKey } from './format'

/**
 * Every shortcut, once. The key handler, the help sheet and the hints on buttons all read this list,
 * and TypeScript asks App.tsx for an action for each id. To add one, add it here and give it an action there.
 * The first combo in `on` is the one people see; the others are quiet alternatives.
 */
const LIST = [
  { id: 'menu', on: ['mod+k'], label: 'Open the command menu', group: 'General' },
  { id: 'new', on: ['c'], label: 'New lesson', group: 'General' },
  { id: 'search', on: ['/'], label: 'Search lessons', group: 'General' },
  { id: 'help', on: ['?'], label: 'Show keyboard shortcuts', group: 'General' },
  { id: 'next', on: ['j', 'ArrowDown'], label: 'Next lesson', group: 'Lessons' },
  { id: 'previous', on: ['k', 'ArrowUp'], label: 'Previous lesson', group: 'Lessons' },
  { id: 'edit', on: ['Enter'], label: 'Edit the selected lesson', group: 'Lessons' },
  { id: 'stop', on: ['Escape'], label: 'Stop editing', group: 'Lessons', inField: true },
  { id: 'back', on: ['Escape'], label: 'Back to the list, in a narrow window', group: 'Lessons' },
  { id: 'share', on: ['s'], label: 'Share the selected lesson', group: 'Lessons' },
  { id: 'lessons', on: ['g l'], label: 'Go to lessons', group: 'Navigation' },
  { id: 'handbook', on: ['g h'], label: 'Go to handbook', group: 'Navigation' },
] as const

type Shortcut = { id: ShortcutId; on: readonly string[]; label: string; group: string; inField?: boolean }
export type ShortcutId = (typeof LIST)[number]['id']
/** `inField` shortcuts work while you type, so the field handles them itself with `isShortcut`. */
type FieldShortcutId = Extract<(typeof LIST)[number], { inField: true }>['id']
export type ShortcutActions = Record<Exclude<ShortcutId, FieldShortcutId>, (e: KeyboardEvent) => void>

export const SHORTCUTS: readonly Shortcut[] = LIST

const BY_COMBO = new Map(SHORTCUTS.filter((s) => !s.inField).flatMap((s) => s.on.map((combo) => [combo, s.id as keyof ShortcutActions])))
const SEQUENCE_STARTS = new Set([...BY_COMBO.keys()].filter((c) => c.includes(' ')).map((c) => c.split(' ')[0]))

const comboOf = (id: ShortcutId) => SHORTCUTS.find((s) => s.id === id)!.on

/** What to print on a key hint: 'mod+k' becomes Ctrl K, 'g l' becomes G L. */
export function keysOf(id: ShortcutId): string[] {
  return comboOf(id)[0].split(/[ +]/).map((k) => (k === 'mod' ? modKey : k === 'Escape' ? 'Esc' : k.length === 1 ? k.toUpperCase() : k))
}

export function isShortcut(id: FieldShortcutId, e: { key: string }): boolean {
  return comboOf(id).includes(e.key)
}

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false
  return (
    el.isContentEditable ||
    el.closest('input, textarea, select, [role="combobox"], [contenteditable="true"]') !== null
  )
}

/** An open dialog or menu owns the keyboard. One that is animating closed doesn't. */
function overlayIsOpen(): boolean {
  return [...document.querySelectorAll('[role="dialog"], [role="alertdialog"], [role="menu"]')].some(
    (el) => !el.closest('[data-exiting]'),
  )
}

/**
 * Global single-key shortcuts that know when to stay quiet:
 * not while typing, not with a modifier held, not while a dialog is open.
 * "mod+k" style combos always work. "g l" style sequences wait 1s for the second key.
 */
export function useHotkeys(actions: ShortcutActions) {
  const actionsRef = useRef(actions)
  useLayoutEffect(() => {
    actionsRef.current = actions
  })

  useEffect(() => {
    let pending: string | null = null
    let timer = 0

    function onKeyDown(e: KeyboardEvent) {
      const run = (combo: string) => {
        const id = BY_COMBO.get(combo)
        if (!id) return
        e.preventDefault()
        actionsRef.current[id](e)
      }
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key

      if ((e.metaKey || e.ctrlKey) && BY_COMBO.has(`mod+${key}`)) return run(`mod+${key}`)

      if (e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      if (isTypingTarget(e.target)) return
      if (overlayIsOpen()) return

      if (pending) {
        const combo = `${pending} ${key}`
        pending = null
        window.clearTimeout(timer)
        return run(combo)
      }

      if (SEQUENCE_STARTS.has(key)) {
        pending = key
        timer = window.setTimeout(() => (pending = null), 1000)
        return
      }

      run(key)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.clearTimeout(timer)
    }
  }, [])
}
