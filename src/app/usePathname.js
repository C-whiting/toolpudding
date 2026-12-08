import { useSyncExternalStore } from 'react'
import { normalizePathname } from './metadata'

function subscribe(callback) {
  window.addEventListener('popstate', callback)
  return () => window.removeEventListener('popstate', callback)
}

export function usePathname(initialPath = '/') {
  return useSyncExternalStore(subscribe, () => normalizePathname(window.location.pathname), () => initialPath)
}
