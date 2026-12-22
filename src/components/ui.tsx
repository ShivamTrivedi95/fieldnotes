import type { ReactNode } from 'react'
import { Button, Dialog, Heading, Modal, ModalOverlay, type ButtonProps } from 'react-aria-components'
import { cn } from '../lib/format'
import { CloseIcon } from './icons'

/** A key cap. Hidden on touch screens unless `always`, since a hint for a key you don't have is noise. */
export function Kbd({ children, className, always }: { children: ReactNode; className?: string; always?: boolean }) {
  return (
    <kbd
      className={cn(
        !always && 'kbd-hint',
        'inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] border border-line bg-surface px-1 font-sans text-[11px] leading-none font-medium text-muted',
        className,
      )}
    >
      {children}
    </kbd>
  )
}

export function Keys({ keys, always }: { keys: readonly string[]; always?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-1', !always && 'kbd-hint')}>
      {keys.map((k, i) => (
        <Kbd key={i} always>
          {k}
        </Kbd>
      ))}
    </span>
  )
}

type Tone = 'primary' | 'quiet' | 'danger'

export function Btn({ tone = 'quiet', className, ...props }: ButtonProps & { tone?: Tone; className?: string }) {
  return (
    <Button
      {...props}
      className={cn(
        'inline-flex h-8 cursor-default items-center justify-center gap-2 rounded-md px-3 text-[13px] pointer-coarse:h-10 font-medium transition-colors outline-none select-none',
        'data-[disabled]:opacity-45 data-[focus-visible]:outline-2 data-[focus-visible]:outline-offset-2 data-[focus-visible]:outline-fg',
        tone === 'primary' && 'bg-mark text-mark-fg data-[hovered]:brightness-95 data-[pressed]:brightness-90',
        tone === 'quiet' && 'border border-line bg-raised text-fg data-[hovered]:bg-surface data-[pressed]:bg-bg',
        tone === 'danger' && 'border border-line bg-raised text-danger data-[hovered]:bg-surface',
        className,
      )}
    />
  )
}

export function IconBtn({ label, className, ...props }: ButtonProps & { label: string; className?: string }) {
  return (
    <Button
      aria-label={label}
      {...props}
      className={cn(
        'grid size-7 shrink-0 cursor-default place-items-center rounded-md pointer-coarse:size-10 text-muted outline-none transition-colors',
        'data-[hovered]:bg-raised data-[hovered]:text-fg data-[pressed]:bg-surface',
        'data-[focus-visible]:outline-2 data-[focus-visible]:outline-fg',
        className,
      )}
    />
  )
}

/** A centred modal with React Aria's focus trap, Escape to close and animated enter/exit. */
export function AppDialog({
  isOpen,
  onOpenChange,
  title,
  description,
  width = 'max-w-[520px]',
  children,
}: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: ReactNode
  width?: string
  children: ReactNode | ((close: () => void) => ReactNode)
}) {
  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isDismissable
      className="overlay fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-[#0b0e13]/45 backdrop-blur-[2px] sm:items-start sm:px-4 sm:pt-[min(12vh,96px)] sm:pb-6"
    >
      <Modal
        className={cn(
          'modal scroll-thin w-full overflow-hidden max-sm:max-h-[92dvh] max-sm:overflow-y-auto rounded-t-2xl border border-b-0 border-line bg-raised pb-[env(safe-area-inset-bottom)] shadow-[0_24px_60px_-12px_rgb(0_0_0/0.45)] sm:rounded-xl sm:border-b sm:pb-0',
          width,
        )}
      >
        <Dialog className="outline-none">
          {({ close }) => (
            <>
              <div className="flex items-start justify-between gap-4 border-b border-line px-5 pt-4 pb-3.5">
                <div>
                  <Heading slot="title" className="text-[15px] font-semibold">
                    {title}
                  </Heading>
                  {description && <p className="mt-0.5 text-[13px] text-muted">{description}</p>}
                </div>
                <IconBtn label="Close" onPress={close} className="-mr-1.5">
                  <CloseIcon />
                </IconBtn>
              </div>
              {typeof children === 'function' ? children(close) : children}
            </>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  )
}

/** Five segments, one per lesson part. A filled lesson reads as a solid line. */
export function Trail({ filled, className }: { filled: boolean[]; className?: string }) {
  const count = filled.filter(Boolean).length
  return (
    <span
      role="img"
      aria-label={`${count} of 5 parts written`}
      className={cn('inline-flex items-center gap-[3px]', className)}
    >
      {filled.map((on, i) => (
        <span
          key={i}
          className={cn(
            'h-[3px] w-[7px] rounded-full transition-colors duration-300',
            on ? (count === 5 ? 'bg-mark-strong' : 'bg-muted') : 'bg-line',
          )}
        />
      ))}
    </span>
  )
}
