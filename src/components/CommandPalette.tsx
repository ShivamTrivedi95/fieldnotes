import type { ReactNode } from 'react'
import {
  Autocomplete,
  Collection,
  Dialog,
  Header,
  Input,
  Menu,
  MenuItem,
  MenuSection,
  Modal,
  ModalOverlay,
  SearchField,
} from 'react-aria-components'
import { fuzzyScore } from '../lib/search'
import type { Lesson } from '../types'
import { SearchIcon } from './icons'
import { Keys } from './ui'

export type Command = { id: string; label: string; icon: ReactNode; keys?: readonly string[]; run: () => void }

const itemClass =
  'flex h-9 cursor-default items-center gap-3 rounded-md px-2.5 text-[13.5px] text-fg outline-none data-[focused]:bg-surface'

export function CommandPalette({
  isOpen,
  onOpenChange,
  commands,
  lessons,
  onOpenLesson,
}: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  commands: Command[]
  lessons: Lesson[]
  onOpenLesson: (id: string) => void
}) {
  const close = () => onOpenChange(false)

  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isDismissable
      className="overlay fixed inset-0 z-50 flex items-start justify-center bg-[#0b0e13]/45 px-3 pt-[max(env(safe-area-inset-top),12px)] backdrop-blur sm:px-4 sm:pt-[min(14vh,120px)]-[2px]"
    >
      <Modal className="modal w-full max-w-[580px] overflow-hidden rounded-xl border border-line bg-raised shadow-[0_24px_60px_-12px_rgb(0_0_0/0.5)]">
        <Dialog aria-label="Command menu" className="outline-none">
          <Autocomplete filter={(text, input) => fuzzyScore(input, text) > 0}>
            <SearchField aria-label="Search commands and lessons" autoFocus className="relative border-b border-line">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-faint" />
              <Input
                onKeyDown={(e) => e.key === 'Escape' && close()}
                placeholder="Type a command, or search your lessons"
                className="touch-16 h-12 w-full bg-transparent pr-4 pl-11 text-[14.5px] outline-none placeholder:text-faint [&::-webkit-search-cancel-button]:hidden"
              />
            </SearchField>
            <Menu
              aria-label="Commands and lessons"
              className="scroll-thin max-h-[min(420px,60dvh)] overflow-y-auto p-1.5 outline-none"
              renderEmptyState={() => (
                <p className="px-3 py-6 text-center text-[13px] text-muted">Nothing matches. Try another word.</p>
              )}
            >
              <MenuSection className="pb-1">
                <Header className="px-2.5 pt-1.5 pb-1 text-[12px] font-medium text-faint">Actions</Header>
                <Collection items={commands}>
                  {(cmd) => (
                    <MenuItem
                      id={cmd.id}
                      textValue={cmd.label}
                      onAction={() => {
                        close()
                        // Let the menu close before the command moves focus or opens another dialog.
                        requestAnimationFrame(cmd.run)
                      }}
                      className={itemClass}
                    >
                      <span className="text-muted">{cmd.icon}</span>
                      <span className="flex-1">{cmd.label}</span>
                      {cmd.keys && <Keys keys={cmd.keys} />}
                    </MenuItem>
                  )}
                </Collection>
              </MenuSection>
              {lessons.length > 0 && (
                <MenuSection>
                  <Header className="px-2.5 pt-2 pb-1 text-[12px] font-medium text-faint">Lessons</Header>
                  <Collection items={lessons}>
                    {(lesson) => (
                      <MenuItem
                        id={`lesson:${lesson.id}`}
                        textValue={`${lesson.title} ${lesson.rule} ${lesson.tags.join(' ')}`}
                        onAction={() => {
                          close()
                          onOpenLesson(lesson.id)
                        }}
                        className={itemClass}
                      >
                        <span className="min-w-0 flex-1 truncate">{lesson.title || 'Untitled lesson'}</span>
                        {lesson.tags[0] && <span className="shrink-0 text-[12px] text-faint">#{lesson.tags[0]}</span>}
                      </MenuItem>
                    )}
                  </Collection>
                </MenuSection>
              )}
            </Menu>
          </Autocomplete>
        </Dialog>
      </Modal>
    </ModalOverlay>
  )
}
