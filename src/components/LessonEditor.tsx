import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Button, Input, Label, Tag, TagGroup, TagList, TextArea, TextField } from 'react-aria-components'
import { updateLesson } from '../db'
import { cn, relativeTime } from '../lib/format'
import { findPrivateWords } from '../lib/redact'
import { isShortcut, keysOf } from '../lib/shortcuts'
import { PARTS, filledParts, type Lesson, type PartKey } from '../types'
import { BackIcon, CloseIcon, CodeIcon, ShareIcon, TrashIcon } from './icons'
import { IconBtn, Kbd, Trail } from './ui'

const EDITABLE = ['title', 'symptom', 'assumption', 'cause', 'fix', 'rule', 'code', 'tags'] as const
const SAVE_DELAY = 300

/** Leaves the field, so single-key shortcuts work again. */
function blurOnEscape(e: KeyboardEvent<HTMLElement>) {
  if (isShortcut('stop', e)) {
    e.preventDefault()
    e.currentTarget.blur()
  }
}

export function LessonEditor({
  lesson,
  privateWords,
  autoFocusTitle,
  onFocused,
  onShare,
  onDelete,
  onBack,
}: {
  lesson: Lesson
  privateWords: string[]
  autoFocusTitle: boolean
  onFocused: () => void
  onShare: () => void
  onDelete: () => void
  onBack: () => void
}) {
  const [draft, setDraft] = useState(lesson)
  const draftRef = useRef(lesson)
  const dirty = useRef(false)
  const timer = useRef(0)
  const titleRef = useRef<HTMLTextAreaElement>(null)
  const ruleRef = useRef<HTMLTextAreaElement>(null)
  const [editingRule, setEditingRule] = useState(false)
  const [justMarked, setJustMarked] = useState(false)
  const [showCode, setShowCode] = useState(Boolean(lesson.code))
  const [tagInput, setTagInput] = useState('')

  function flush() {
    window.clearTimeout(timer.current)
    if (!dirty.current) return
    dirty.current = false
    const d = draftRef.current
    const patch: Partial<Lesson> = {}
    for (const k of EDITABLE) (patch as Record<string, unknown>)[k] = d[k]
    void updateLesson(d.id, patch)
  }

  function change(patch: Partial<Lesson>) {
    const next = { ...draftRef.current, ...patch }
    draftRef.current = next
    setDraft(next)
    dirty.current = true
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(flush, SAVE_DELAY)
  }

  // The editor is keyed by lesson id, so switching lessons unmounts it: save what's pending on the way out.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => flush, [])

  // Save on tab close or reload too.
  useEffect(() => {
    window.addEventListener('pagehide', flush)
    return () => window.removeEventListener('pagehide', flush)
  })

  useEffect(() => {
    if (autoFocusTitle) {
      titleRef.current?.focus()
      onFocused()
    }
  }, [autoFocusTitle, onFocused])

  // Enter on the list (or the command menu) moves focus into the editor.
  useEffect(() => {
    const focus = () => titleRef.current?.focus()
    window.addEventListener('fieldnotes:focus-editor', focus)
    return () => window.removeEventListener('fieldnotes:focus-editor', focus)
  }, [])

  useEffect(() => {
    if (editingRule) ruleRef.current?.focus()
  }, [editingRule])

  const filled = filledParts(draft)
  const found = findPrivateWords(
    [draft.title, ...PARTS.map((p) => draft[p.key]), draft.code].join('\n'),
    privateWords,
  )

  function addTag(raw: string) {
    const tag = raw
      .trim()
      .toLowerCase()
      .replace(/^#/, '')
      .replace(/\s+/g, '-')
    if (tag && !draftRef.current.tags.includes(tag)) change({ tags: [...draftRef.current.tags, tag] })
    setTagInput('')
  }

  return (
    <article aria-label={draft.title || 'Untitled lesson'} className="flex h-full min-h-0 flex-col bg-bg">
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-line px-4">
        <IconBtn label="Back to lessons" onPress={onBack} className="md:hidden">
          <BackIcon />
        </IconBtn>
        <Trail filled={filled} />
        <span className="hidden text-[12px] whitespace-nowrap text-faint lg:inline">
          {filled.filter(Boolean).length === 5 ? 'Lesson complete' : `${filled.filter(Boolean).length} of 5 written`}
        </span>
        {found.length > 0 && (
          <button
            onClick={onShare}
            className="ml-1 rounded-full border border-danger/40 px-2 py-0.5 text-[12px] whitespace-nowrap text-danger hover:bg-danger/10"
          >
            {found.length === 1 ? '1 private word' : `${found.length} private words`}
          </button>
        )}
        <div className="ml-auto flex items-center gap-1">
          <span className="mr-2 hidden text-[12px] whitespace-nowrap text-faint xl:inline">Edited {relativeTime(lesson.updatedAt)}</span>
          <Button
            onPress={onShare}
            className="inline-flex h-7 cursor-default items-center gap-1.5 rounded-md px-2 text-[13px] text-muted outline-none data-[focus-visible]:outline-2 data-[focus-visible]:outline-fg data-[hovered]:bg-raised data-[hovered]:text-fg"
          >
            <ShareIcon />
            Share
            <Kbd className="ml-0.5">{keysOf('share')}</Kbd>
          </Button>
          <IconBtn
            label="Delete lesson"
            onPress={() => {
              flush() // so Undo brings back the last words too
              onDelete()
            }}
            className="data-[hovered]:text-danger">
            <TrashIcon />
          </IconBtn>
        </div>
      </header>

      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-[680px] flex-col px-5 pt-8 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-8 md:px-10 2xl:max-w-[760px] 2xl:pt-12">
          <TextField value={draft.title} onChange={(title) => change({ title })} aria-label="Title">
            <TextArea
              ref={titleRef}
              rows={1}
              placeholder="Name the lesson"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  document.getElementById('part-symptom')?.focus()
                }
                blurOnEscape(e)
              }}
              className="w-full overflow-hidden bg-transparent text-[24px] leading-[1.25] font-semibold tracking-[-0.015em] outline-none placeholder:text-faint"
            />
          </TextField>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {draft.tags.length > 0 && (
              <TagGroup
                aria-label="Tags"
                onRemove={(keys) => change({ tags: draftRef.current.tags.filter((t) => !keys.has(t)) })}
              >
                <TagList className="flex flex-wrap gap-1.5">
                  {draft.tags.map((t) => (
                    <Tag
                      key={t}
                      id={t}
                      textValue={t}
                      className="flex h-6 cursor-default items-center gap-1 rounded-full border border-line bg-surface pr-1 pl-2.5 text-[12px] text-muted outline-none data-[focus-visible]:outline-2 data-[focus-visible]:outline-fg"
                    >
                      #{t}
                      <Button slot="remove" className="grid size-4 place-items-center rounded-full outline-none data-[hovered]:bg-raised data-[hovered]:text-fg">
                        <CloseIcon size={10} />
                      </Button>
                    </Tag>
                  ))}
                </TagList>
              </TagGroup>
            )}
            <TextField value={tagInput} onChange={setTagInput} aria-label="Add a tag">
              <Input
                placeholder={draft.tags.length ? 'Add tag' : 'Add a tag, like react or css'}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault()
                    addTag(tagInput)
                  } else if (e.key === 'Backspace' && !tagInput && draftRef.current.tags.length) {
                    change({ tags: draftRef.current.tags.slice(0, -1) })
                  }
                  blurOnEscape(e)
                }}
                onBlur={() => tagInput && addTag(tagInput)}
                className="touch-16 h-6 w-48 bg-transparent px-1 text-[12.5px] outline-none placeholder:text-faint"
              />
            </TextField>
          </div>

          <ol className="relative mt-8 flex flex-col">
            {PARTS.map((part, i) => {
              const value = draft[part.key]
              const isRule = part.key === 'rule'
              const showMark = isRule && value.trim() && !editingRule
              return (
                <li key={part.key} className="relative grid grid-cols-[20px_1fr] gap-x-4 pb-7 last:pb-0">
                  {/* The trail: a dot per part, joined by a line, filling in as the story gets written. */}
                  {i < PARTS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={cn('absolute top-[22px] bottom-[2px] left-[9.5px] w-px', filled[i] && filled[i + 1] ? 'bg-muted' : 'bg-line')}
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'relative mt-[3px] grid size-5 place-items-center rounded-full border text-[11px] font-medium transition-colors duration-300',
                      filled[i]
                        ? isRule
                          ? 'border-mark bg-mark text-mark-fg'
                          : 'border-muted bg-muted text-bg'
                        : 'border-line bg-bg text-faint',
                    )}
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <TextField value={value} onChange={(v) => change({ [part.key]: v } as Partial<Lesson>)}>
                      <Label className="block text-[13px] font-medium text-fg">{part.label}</Label>
                      {showMark ? (
                        <Button
                          onPress={() => setEditingRule(true)}
                          aria-label={`Rule: ${value}. Press to edit.`}
                          className="mt-1.5 block w-full cursor-text text-left text-[16px] leading-[1.6] font-medium outline-none data-[focus-visible]:outline-2 data-[focus-visible]:outline-offset-4 data-[focus-visible]:outline-fg"
                        >
                          <span className={cn('mark', justMarked && 'mark-sweep')}>{value}</span>
                        </Button>
                      ) : (
                        <TextArea
                          id={`part-${part.key}`}
                          ref={isRule ? ruleRef : undefined}
                          rows={isRule ? 1 : 2}
                          placeholder={part.hint}
                          onKeyDown={(e) => {
                            if (isRule && e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault()
                              e.currentTarget.blur()
                              return
                            }
                            blurOnEscape(e)
                          }}
                          // Without this, the first letter would turn the field into the highlighted rule mid-word.
                          onFocus={() => isRule && setEditingRule(true)}
                          onBlur={() => {
                            if (isRule) {
                              setEditingRule(false)
                              setJustMarked(Boolean(draftRef.current.rule.trim()))
                            }
                          }}
                          className={cn(
                            'touch-16 mt-1 block min-h-[1.6em] w-full bg-transparent leading-[1.6] outline-none placeholder:text-faint',
                            isRule ? 'text-[16px] font-medium' : 'text-[14.5px] text-fg/90',
                          )}
                        />
                      )}
                    </TextField>
                  </div>
                </li>
              )
            })}
          </ol>

          <div className="mt-10 border-t border-line pt-5">
            {showCode ? (
              <TextField value={draft.code} onChange={(code) => change({ code })}>
                <div className="flex items-center justify-between">
                  <Label className="text-[13px] font-medium">Code</Label>
                  {!draft.code && (
                    <button onClick={() => setShowCode(false)} className="text-[12px] text-faint hover:text-fg">
                      Remove
                    </button>
                  )}
                </div>
                <TextArea
                  rows={4}
                  spellCheck={false}
                  wrap="off"
                  placeholder="A small example that shows the fix."
                  onKeyDown={(e) => {
                    if (e.key === 'Tab' && !e.shiftKey) {
                      e.preventDefault()
                      const el = e.currentTarget
                      const { selectionStart: s, selectionEnd: end } = el
                      change({ code: el.value.slice(0, s) + '  ' + el.value.slice(end) })
                      requestAnimationFrame(() => el.setSelectionRange(s + 2, s + 2))
                    }
                    blurOnEscape(e)
                  }}
                  className="scroll-thin mt-2 block min-h-[96px] w-full overflow-x-auto rounded-lg border border-line bg-surface px-4 py-3 font-mono whitespace-pre text-[12.5px] leading-[1.7] outline-none placeholder:font-sans placeholder:text-faint focus:border-muted"
                />
              </TextField>
            ) : (
              <button
                onClick={() => setShowCode(true)}
                className="inline-flex items-center gap-2 text-[13px] text-muted hover:text-fg"
              >
                <CodeIcon />
                Add a code example
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

export type { PartKey }
