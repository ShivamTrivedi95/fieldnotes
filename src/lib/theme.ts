import { useEffect, useSyncExternalStore } from 'react'

export type ThemePref = 'system' | 'light' | 'dark'
const KEY = 'fieldnotes-theme'
const listeners = new Set<() => void>()

function read(): ThemePref {
  try {
    return (localStorage.getItem(KEY) as ThemePref) || 'system'
  } catch {
    return 'system'
  }
}

function resolve(pref: ThemePref): 'light' | 'dark' {
  if (pref !== 'system') return pref
  return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

function apply(pref: ThemePref) {
  document.documentElement.dataset.theme = resolve(pref)
}

export function setThemePref(pref: ThemePref) {
  try {
    localStorage.setItem(KEY, pref)
  } catch {
    /* storage blocked: the theme still applies for this visit */
  }
  apply(pref)
  listeners.forEach((l) => l())
}

export function toggleTheme() {
  setThemePref(resolve(read()) === 'dark' ? 'light' : 'dark')
}

export function useThemePref(): ThemePref {
  const pref = useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    read,
  )

  // Follow the OS live while the preference is "system".
  useEffect(() => {
    if (pref !== 'system') return
    const mq = matchMedia('(prefers-color-scheme: light)')
    const onChange = () => apply('system')
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [pref])

  return pref
}
