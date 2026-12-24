import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, type RefObject } from 'react'
import { Input, SearchField } from 'react-aria-components'
import { cn, relativeTime } from '../lib/format'
import { keysOf } from '../lib/shortcuts'
import { filledParts, type Lesson } from '../types'
import { SearchIcon } from './icons'
import { Kbd, Trail } from './ui'

export function LessonList({
  title,
  lessons,
  totalCount,
  selectedId,
  query,
  onQueryChange,
  onSelect,
  onNew,
  searchRef,
}: {
  title: string
  lessons: Lesson[]
  totalCount: number
  selectedId?: string
  query: string
  onQueryChange: (q: string) => void
  onSelect: (id: string) => void
  onNew: () => void
  searchRef: RefObject<HTMLInputElement | null>
}) {
  const itemRefs = useRef(new Map<string, HTMLLIElement>())
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (selectedId) itemRefs.current.get(selectedId)?.scrollIntoView({ block: 'nearest' })
  }, [selectedId])

  return (
    <section aria-label={title} className="flex h-full min-h-0 flex-col border-r border-line bg-bg">
      <header className="flex flex-col gap-3 px-4 pt-4 pb-3">
        <div className="flex items-baseline justify-between">
          <h1 className="text-[15px] font-semibold tracking-[-0.01em]">{title}</h1>
          <span className="text-[12px] text-faint tabular-nums">
            {query ? `${lessons.length} of ${totalCount}` : totalCount}
          </span>
        </div>
        <SearchField value={query} onChange={onQueryChange} aria-label="Search lessons" className="group relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-faint" />
          <Input
            ref={searchRef}
            placeholder="Search lessons"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && lessons[0]) {
                onSelect(lessons[0].id)
                e.currentTarget.blur()
              }
            }}
            className="touch-16 h-8 w-full rounded-md border border-line bg-surface pr-8 pl-8 text-[13px] pointer-coarse:h-10 outline-none placeholder:text-faint focus:border-muted [&::-webkit-search-cancel-button]:hidden"
          />
          {!query && <Kbd className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2">{keysOf('search')}</Kbd>}
        </SearchField>
      </header>

      {lessons.length === 0 ? (
        <div className="flex flex-1 flex-col items-start gap-2 px-4 pt-6 text-[13px] text-muted">
          {query ? (
            <p>No lessons match “{query}”. Try fewer words, or search a tag.</p>
          ) : (
            <>
              <p>No lessons here yet. Write down the last bug you fixed: what happened, and what you learned.</p>
              <button onClick={onNew} className="font-medium text-fg underline decoration-line underline-offset-4 hover:decoration-fg">
                Write a lesson <Kbd className="ml-1">{keysOf('new')}</Kbd>
              </button>
            </>
          )}
        </div>
      ) : (
        <ul role="listbox" aria-label={title} className="scroll-thin min-h-0 flex-1 overflow-y-auto px-2 pb-3">
          <AnimatePresence initial={false}>
            {lessons.map((lesson) => {
              const selected = lesson.id === selectedId
              const preview = lesson.rule.trim() || lesson.symptom.trim()
              return (
                <motion.li
                  key={lesson.id}
                  ref={(el) => {
                    if (el) itemRefs.current.set(lesson.id, el)
                    else itemRefs.current.delete(lesson.id)
                  }}
                  layout={reduceMotion ? false : 'position'}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, height: 0, transition: { duration: 0.16 } }}
                  transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
                  role="option"
                  aria-selected={selected}
                  onClick={() => onSelect(lesson.id)}
                  className={cn(
                    'relative mb-px flex cursor-default flex-col gap-1 rounded-md px-3 py-2.5 transition-colors',
                    selected ? 'bg-raised' : 'hover:bg-surface',
                  )}
                >
                  {selected && <span className="absolute top-2.5 bottom-2.5 left-0 w-[2px] rounded-full bg-mark" />}
                  <div className="flex items-center gap-3">
                    <span className={cn('min-w-0 flex-1 truncate text-[13.5px]', lesson.title ? 'font-medium' : 'text-faint')}>
                      {lesson.title || 'Untitled lesson'}
                    </span>
                    <Trail filled={filledParts(lesson)} />
                  </div>
                  <div className="flex items-center gap-3 text-[12.5px]">
                    <span className={cn('min-w-0 flex-1 truncate', lesson.rule.trim() ? 'text-muted' : 'text-faint')}>
                      {preview || 'Nothing written yet'}
                    </span>
                    <time className="shrink-0 text-[12px] text-faint" dateTime={new Date(lesson.updatedAt).toISOString()}>
                      {relativeTime(lesson.updatedAt)}
                    </time>
                  </div>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
      )}
    </section>
  )
}
