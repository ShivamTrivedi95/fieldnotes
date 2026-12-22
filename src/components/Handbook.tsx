import { useMemo } from 'react'
import { download } from '../lib/format'
import { findPrivateWords, redact } from '../lib/redact'
import { navigate } from '../lib/route'
import { showToast } from '../lib/toast'
import type { Lesson } from '../types'
import { Btn } from './ui'

/** Every rule you've written, grouped by tag. Your bugs, turned into a handbook. */
export function Handbook({ lessons, privateWords }: { lessons: Lesson[]; privateWords: string[] }) {
  const groups = useMemo(() => {
    const withRules = lessons.filter((l) => l.rule.trim())
    const map = new Map<string, Lesson[]>()
    for (const l of withRules) {
      const key = l.tags[0] ?? 'untagged'
      map.set(key, [...(map.get(key) ?? []), l])
    }
    return [...map.entries()].sort((a, b) =>
      a[0] === 'untagged' ? 1 : b[0] === 'untagged' ? -1 : b[1].length - a[1].length || a[0].localeCompare(b[0]),
    )
  }, [lessons])

  const total = groups.reduce((n, [, ls]) => n + ls.length, 0)

  function toMarkdown() {
    return [
      '# My engineering handbook',
      '',
      ...groups.flatMap(([tag, ls]) => [`## ${tag}`, '', ...ls.map((l) => `- ${l.rule.trim()}`), '']),
    ].join('\n')
  }

  async function copyHandbook() {
    const md = toMarkdown()
    const found = findPrivateWords(md, privateWords)
    await navigator.clipboard.writeText(found.length ? redact(md, privateWords) : md)
    showToast(found.length ? `Copied. ${found.map((f) => f.word).join(', ')} blacked out.` : 'Copied handbook as Markdown')
  }

  return (
    <section aria-labelledby="handbook-title" className="scroll-thin h-full overflow-y-auto bg-bg">
      <div className="mx-auto max-w-[720px] px-6 pt-12 pb-24 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 id="handbook-title" className="text-[28px] leading-tight font-semibold tracking-[-0.02em]">
              Handbook
            </h1>
            <p className="mt-1.5 max-w-[46ch] text-[14px] text-muted">
              Every rule you've written, grouped by tag. The short version of everything your bugs taught you.
            </p>
          </div>
          {total > 0 && (
            <div className="flex gap-2">
              <Btn onPress={copyHandbook}>Copy as Markdown</Btn>
              <Btn
                onPress={() => {
                  const md = toMarkdown()
                  download('handbook.md', redact(md, privateWords), 'text/markdown')
                }}
              >
                Download
              </Btn>
            </div>
          )}
        </div>

        {total === 0 ? (
          <p className="mt-12 max-w-[52ch] text-[14px] text-muted">
            No rules yet. Finish a lesson with a one-sentence rule, the thing you'd tell a teammate, and it lands here.
          </p>
        ) : (
          <div className="mt-10 flex flex-col gap-10">
            {groups.map(([tag, ls]) => (
              <section key={tag} aria-labelledby={`hb-${tag}`}>
                <h2 id={`hb-${tag}`} className="flex items-baseline gap-2 border-b border-line pb-2 text-[13px] font-medium text-muted">
                  #{tag}
                  <span className="text-faint tabular-nums">{ls.length}</span>
                </h2>
                <ul className="mt-4 flex flex-col gap-5">
                  {ls.map((l) => (
                    <li key={l.id}>
                      <p className="text-[17px] leading-[1.6] font-medium">
                        <span className="mark">{l.rule.trim()}</span>
                      </p>
                      <button
                        onClick={() => navigate({ view: 'lessons', id: l.id })}
                        className="mt-1 text-[12.5px] text-faint hover:text-fg"
                      >
                        From “{l.title || 'Untitled lesson'}”
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
