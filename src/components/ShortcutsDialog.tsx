import { keysOf, SHORTCUTS } from '../lib/shortcuts'
import { AppDialog, Keys } from './ui'

export function ShortcutsDialog({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  const groups = [...new Set(SHORTCUTS.map((s) => s.group))]
  return (
    <AppDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title="Keyboard shortcuts"
      description="Everything in Fieldnotes works without a mouse."
      width="max-w-[440px]"
    >
      <div className="flex flex-col gap-5 px-5 py-4">
        {groups.map((group) => (
          <section key={group}>
            <h3 className="mb-1.5 text-[12px] font-medium text-faint">{group}</h3>
            <ul>
              {SHORTCUTS.filter((s) => s.group === group).map((s) => (
                <li key={s.id} className="flex h-8 items-center justify-between text-[13.5px]">
                  {s.label}
                  <Keys always keys={s.on[0].includes(' ') ? keysOf(s.id).flatMap((k, i) => (i ? ['then', k] : [k])) : keysOf(s.id)} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </AppDialog>
  )
}
