import { useState } from 'react'
import { ToggleButton, ToggleButtonGroup } from 'react-aria-components'
import { cn } from '../lib/format'
import { findPrivateWords, redact, segment } from '../lib/redact'
import { buildShare, SHARE_FORMATS, threadPostLengths, type ShareFormat } from '../lib/share'
import { showToast } from '../lib/toast'
import type { Lesson } from '../types'
import { AppDialog, Btn } from './ui'

/**
 * The guard: private words are blacked out in the preview, and a clean copy
 * is only possible once none are left. Nothing leaves the page without passing through here.
 */
export function ShareDialog({
  lesson,
  privateWords,
  isOpen,
  onOpenChange,
  onEditPrivateWords,
}: {
  lesson: Lesson | undefined
  privateWords: string[]
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onEditPrivateWords: () => void
}) {
  const [format, setFormat] = useState<ShareFormat>('post')
  if (!lesson) return null

  const text = buildShare(lesson, format)
  const found = findPrivateWords(text, privateWords)
  const blocked = found.length > 0
  const longPosts =
    format === 'thread'
      ? threadPostLengths(text)
          .map((len, i) => ({ n: i + 1, len }))
          .filter((p) => p.len > 280)
      : []
  const label = SHARE_FORMATS.find((f) => f.id === format)!.label

  async function copy(contents: string, message: string, close: () => void) {
    try {
      await navigator.clipboard.writeText(contents)
      showToast(message)
      close()
    } catch {
      showToast('Copying was blocked by the browser. Select the text and copy it instead.')
    }
  }

  return (
    <AppDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title="Share lesson"
      description={lesson.title || 'Untitled lesson'}
      width="max-w-[640px]"
    >
      {(close) => (
        <div className="flex flex-col">
          <div className="px-5 pt-4">
            <ToggleButtonGroup
              aria-label="Format"
              selectionMode="single"
              disallowEmptySelection
              selectedKeys={[format]}
              onSelectionChange={(keys) => setFormat([...keys][0] as ShareFormat)}
              className="flex w-full rounded-lg border border-line bg-surface p-0.5 sm:inline-flex sm:w-auto"
            >
              {SHARE_FORMATS.map((f) => (
                <ToggleButton
                  key={f.id}
                  id={f.id}
                  className="h-7 flex-1 cursor-default rounded-md px-2.5 text-[13px] whitespace-nowrap text-muted outline-none transition-colors pointer-coarse:h-9 sm:flex-none sm:px-3 data-[focus-visible]:outline-2 data-[focus-visible]:outline-fg data-[hovered]:text-fg data-[selected]:bg-raised data-[selected]:font-medium data-[selected]:text-fg data-[selected]:shadow-[0_1px_2px_rgb(0_0_0/0.15)]"
                >
                  {f.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <p className="mt-2 text-[12.5px] text-faint">{SHARE_FORMATS.find((f) => f.id === format)!.description}</p>
          </div>

          <div className="scroll-thin mx-5 mt-3 max-h-[clamp(120px,calc(100dvh-400px),420px)] overflow-y-auto rounded-lg border border-line bg-surface px-4 py-3.5">
            <p className="text-[13.5px] leading-[1.65] whitespace-pre-wrap">
              {segment(text, privateWords).map((s, i) =>
                s.privateWord ? (
                  <span key={i} className="redacted" aria-label="private word, hidden">
                    {s.text}
                  </span>
                ) : (
                  <span key={i}>{s.text}</span>
                ),
              )}
            </p>
          </div>

          <div className="flex items-center justify-between px-5 pt-2 text-[12px] text-faint">
            <span>
              {longPosts.length > 0
                ? `Post ${longPosts.map((p) => p.n).join(', ')} ${longPosts.length === 1 ? 'is' : 'are'} over 280 characters`
                : ''}
            </span>
            <span className="tabular-nums">{text.length.toLocaleString()} characters</span>
          </div>

          <div
            className={cn(
              'mt-4 flex flex-wrap items-center gap-3 border-t px-5 py-3.5',
              blocked ? 'border-danger/30 bg-danger/[0.06]' : 'border-line',
            )}
          >
            <div className="min-w-0 flex-1 text-[13px]">
              {blocked ? (
                <>
                  <p className="font-medium text-danger">
                    {found.length === 1 ? '1 private word found' : `${found.length} private words found`}
                  </p>
                  <p className="text-muted">
                    {found.map((f) => `${f.word}${f.count > 1 ? ` ×${f.count}` : ''}`).join(', ')}. Edit the
                    lesson to remove {found.length === 1 ? 'it' : 'them'}, or copy with {found.length === 1 ? 'it' : 'them'}{' '}
                    blacked out.
                  </p>
                </>
              ) : (
                <p className="text-muted">
                  {privateWords.length > 0
                    ? `Checked against ${privateWords.length} private ${privateWords.length === 1 ? 'word' : 'words'}. Nothing found.`
                    : 'No private words set yet.'}{' '}
                  <button onClick={onEditPrivateWords} className="text-fg underline decoration-line underline-offset-4 hover:decoration-fg">
                    Edit private words
                  </button>
                </p>
              )}
            </div>
            {blocked ? (
              <Btn tone="quiet" className="max-sm:w-full" onPress={() => copy(redact(text, privateWords), `Copied ${label.toLowerCase()} with private words blacked out`, close)}>
                Copy with redactions
              </Btn>
            ) : (
              <Btn tone="primary" className="max-sm:w-full" onPress={() => copy(text, `Copied ${label.toLowerCase()}`, close)}>
                Copy {label.toLowerCase()}
              </Btn>
            )}
          </div>
        </div>
      )}
    </AppDialog>
  )
}
