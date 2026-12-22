import { useSyncExternalStore } from 'react'

export type View = 'lessons' | 'handbook' | 'tag'
export type Route = { view: View; tag?: string; id?: string }

/** Hash routes: #/lessons/:id · #/handbook · #/tag/:tag/:id. Hash routing keeps GitHub Pages happy. */
export function parseRoute(hash: string): Route {
  const [view, a, b] = hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent)
  if (view === 'handbook') return { view: 'handbook' }
  if (view === 'tag' && a) return { view: 'tag', tag: a, id: b || undefined }
  return { view: 'lessons', id: a || undefined }
}

export function routeToHash(route: Route): string {
  if (route.view === 'handbook') return '#/handbook'
  if (route.view === 'tag') return `#/tag/${encodeURIComponent(route.tag ?? '')}${route.id ? `/${route.id}` : ''}`
  return `#/lessons${route.id ? `/${route.id}` : ''}`
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  return parseRoute(hash)
}

export function navigate(route: Route, { replace = false } = {}) {
  const hash = routeToHash(route)
  if (hash === window.location.hash) return
  if (replace) {
    history.replaceState(null, '', hash)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  } else {
    window.location.hash = hash
  }
}
