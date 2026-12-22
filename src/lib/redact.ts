export type Segment = { text: string; privateWord?: string }

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** One regex for all private words: case-insensitive, whole words only, longest first. */
export function privateWordPattern(words: string[]): RegExp | null {
  const clean = [...new Set(words.map((w) => w.trim()).filter(Boolean))].sort((a, b) => b.length - a.length)
  if (!clean.length) return null
  return new RegExp(`(?<![\\p{L}\\p{N}])(${clean.map(escapeRegExp).join('|')})(?![\\p{L}\\p{N}])`, 'giu')
}

/** Split text into plain and private segments, so a preview can draw redaction bars. */
export function segment(text: string, words: string[]): Segment[] {
  const pattern = privateWordPattern(words)
  if (!pattern) return [{ text }]
  const out: Segment[] = []
  let last = 0
  for (const m of text.matchAll(pattern)) {
    const start = m.index ?? 0
    if (start > last) out.push({ text: text.slice(last, start) })
    out.push({ text: m[0], privateWord: m[0] })
    last = start + m[0].length
  }
  if (last < text.length) out.push({ text: text.slice(last) })
  return out
}

/** Distinct private words found in the text, with how often each appears. */
export function findPrivateWords(text: string, words: string[]): { word: string; count: number }[] {
  const counts = new Map<string, { word: string; count: number }>()
  for (const s of segment(text, words)) {
    if (!s.privateWord) continue
    const key = s.privateWord.toLowerCase()
    const entry = counts.get(key) ?? { word: s.privateWord, count: 0 }
    entry.count += 1
    counts.set(key, entry)
  }
  return [...counts.values()]
}

export function redact(text: string, words: string[]): string {
  return segment(text, words)
    .map((s) => (s.privateWord ? '█'.repeat(s.privateWord.length) : s.text))
    .join('')
}
