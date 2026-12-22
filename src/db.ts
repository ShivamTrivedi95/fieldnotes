import Dexie, { type EntityTable } from 'dexie'
import { useLiveQuery } from 'dexie-react-hooks'
import { SEED_LESSONS, SEED_PRIVATE_WORDS } from './seed'
import type { Lesson } from './types'

type Setting = { key: string; value: unknown }

/** Everything lives in this browser's IndexedDB. Nothing is sent anywhere. */
export const db = new Dexie('fieldnotes') as Dexie & {
  lessons: EntityTable<Lesson, 'id'>
  settings: EntityTable<Setting, 'key'>
}

db.version(1).stores({
  lessons: 'id, updatedAt, *tags',
  settings: 'key',
})

db.on('populate', (tx) => {
  tx.table('lessons').bulkAdd(SEED_LESSONS)
  tx.table('settings').add({ key: 'privateWords', value: SEED_PRIVATE_WORDS })
})

export function useLessons(): Lesson[] | undefined {
  return useLiveQuery(() => db.lessons.orderBy('updatedAt').reverse().toArray(), [])
}

export async function createLesson(seed: Partial<Lesson> = {}): Promise<Lesson> {
  const at = Date.now()
  const lesson: Lesson = {
    id: crypto.randomUUID(),
    title: '',
    symptom: '',
    assumption: '',
    cause: '',
    fix: '',
    rule: '',
    code: '',
    tags: [],
    createdAt: at,
    updatedAt: at,
    ...seed,
  }
  await db.lessons.add(lesson)
  return lesson
}

export function updateLesson(id: string, patch: Partial<Lesson>) {
  return db.lessons.update(id, { ...patch, updatedAt: Date.now() })
}

export async function deleteLesson(id: string): Promise<Lesson | undefined> {
  const lesson = await db.lessons.get(id)
  await db.lessons.delete(id)
  return lesson
}

export function restoreLesson(lesson: Lesson) {
  return db.lessons.put(lesson)
}

export function useSetting<T>(key: string, fallback: T): T {
  const row = useLiveQuery(() => db.settings.get(key), [key])
  return (row?.value as T | undefined) ?? fallback
}

export function setSetting(key: string, value: unknown) {
  return db.settings.put({ key, value })
}

export type Backup = { app: 'fieldnotes'; version: 1; exportedAt: string; lessons: Lesson[]; privateWords: string[] }

export async function exportBackup(): Promise<Backup> {
  const lessons = await db.lessons.toArray()
  const words = (await db.settings.get('privateWords'))?.value as string[] | undefined
  return { app: 'fieldnotes', version: 1, exportedAt: new Date().toISOString(), lessons, privateWords: words ?? [] }
}

export async function importBackup(data: unknown): Promise<number> {
  const backup = data as Partial<Backup>
  if (backup?.app !== 'fieldnotes' || !Array.isArray(backup.lessons)) {
    throw new Error('This file is not a Fieldnotes backup.')
  }
  await db.transaction('rw', db.lessons, db.settings, async () => {
    await db.lessons.bulkPut(backup.lessons!)
    if (Array.isArray(backup.privateWords)) {
      const current = ((await db.settings.get('privateWords'))?.value as string[] | undefined) ?? []
      const merged = [...new Set([...current, ...backup.privateWords!])]
      await db.settings.put({ key: 'privateWords', value: merged })
    }
  })
  return backup.lessons.length
}
