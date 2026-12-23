import { useEffect, useLayoutEffect, useRef } from 'react'
import { modKey } from './format'

/** What the help sheet shows. The keys themselves are handled in App.tsx, so change both together. */
export const SHORTCUTS = [
  { keys: [modKey, 'K'], label: 'Open the command menu', group: 'General' },
  { keys: ['C'], label: 'New lesson', group: 'General' },
  { keys: ['/'], label: 'Search lessons', group: 'General' },
  { keys: ['?'], label: 'Show keyboard shortcuts', group: 'General' },
  { keys: ['J'], label: 'Next lesson', group: 'Lessons' },
  { keys: ['K'], label: 'Previous lesson', group: 'Lessons' },
  { keys: ['Enter'], label: 'Edit the selected lesson', group: 'Lessons' },
  { keys: ['Esc'], label: 'Stop editing', group: 'Lessons' },
  { keys: ['S'], label: 'Share the selected lesson', group: 'Lessons' },
  { keys: ['G', 'L'], label: 'Go to lessons', group: 'Navigation' },
  { keys: ['G', 'H'], label: 'Go to handbook', group: 'Navigation' },
] as const

export type HotkeyMap = Record<string, (e: KeyboardEvent) => void>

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
 * "mod+k" is the one combo that always works. "g l" style sequences wait 1s for the second key.
 */
export function useHotkeys(map: HotkeyMap) {
  const mapRef = useRef(map)
  useLayoutEffect(() => {
    mapRef.current = map
  })

  useEffect(() => {
    let pending: string | null = null
    let timer = 0

    function onKeyDown(e: KeyboardEvent) {
      const keys = mapRef.current
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key

      if ((e.metaKey || e.ctrlKey) && key === 'k' && keys['mod+k']) {
        e.preventDefault()
        keys['mod+k'](e)
        return
      }

      if (e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      if (isTypingTarget(e.target)) return
      if (overlayIsOpen()) return

      if (pending) {
        const combo = `${pending} ${key}`
        pending = null
        window.clearTimeout(timer)
        if (keys[combo]) {
          e.preventDefault()
          keys[combo](e)
        }
        return
      }

      if (Object.keys(keys).some((k) => k.startsWith(`${key} `))) {
        pending = key
        timer = window.setTimeout(() => (pending = null), 1000)
        return
      }

      const handler = keys[e.key === '?' ? '?' : key]
      if (handler) {
        e.preventDefault()
        handler(e)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.clearTimeout(timer)
    }
  }, [])
}
