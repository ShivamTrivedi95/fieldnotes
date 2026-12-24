import { VERSIONS } from '../versions'
import { AppDialog } from './ui'

const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

/** What changed, version by version. The top one is what you're using now. */
export function VersionsDialog({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <AppDialog isOpen={isOpen} onOpenChange={onOpenChange} title="Version history" width="max-w-[560px]">
      {/* Focusable, so the list can be scrolled from the keyboard. */}
      <ol tabIndex={0} aria-label="Versions, newest first" className="scroll-thin divide-y divide-line px-5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-fg sm:max-h-[min(70vh,560px)] sm:overflow-y-auto">
        {VERSIONS.map((v, i) => (
          <li key={v.number} className="py-5">
            <p className="flex flex-wrap items-baseline gap-x-2.5 text-[12.5px] text-muted">
              <b className="font-semibold text-fg tabular-nums">{v.number}</b>
              <time dateTime={v.date}>{day.format(new Date(v.date))}</time>
              {i === 0 && <span>You’re on this</span>}
            </p>
            <h3 className="mt-1 text-[15px] font-semibold">{v.name}</h3>
            <ul className="mt-2.5 flex flex-col gap-1.5">
              {v.changes.map((c) => (
                <li key={c.what} className="grid grid-cols-[4rem_1fr] text-[13.5px]">
                  <span className="text-[12.5px] leading-[1.6] text-muted">{c.kind}</span>
                  <span className="text-pretty">{c.what}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </AppDialog>
  )
}
