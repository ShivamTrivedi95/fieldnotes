import { useSyncExternalStore } from 'react'

export type Toast = { id: number; message: string; action?: { label: string; run: () => void } }

let toasts: Toast[] = []
let nextId = 1
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export function showToast(message: string, action?: Toast['action'], ms = 5000) {
  const toast = { id: nextId++, message, action }
  toasts = [...toasts.slice(-2), toast]
  emit()
  window.setTimeout(() => dismissToast(toast.id), ms)
}

export function dismissToast(id: number) {
  toasts = toasts.filter((t) => t.id !== id)
  emit()
}

export function useToasts(): Toast[] {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => toasts,
  )
}
