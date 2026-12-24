import type { ReactNode } from 'react'
import { Button } from 'react-aria-components'
import { cn } from '../lib/format'
import { navigate, type Route } from '../lib/route'
import { keysOf } from '../lib/shortcuts'
import type { Lesson } from '../types'
import { VERSION } from '../versions'
import { GearIcon, HandbookIcon, HistoryIcon, KeyboardIcon, LessonsIcon, Logo, LockIcon, PlusIcon, SearchIcon, TagIcon } from './icons'
import { Kbd, Keys } from './ui'

function NavItem({
  icon,
  label,
  count,
  active,
  onPress,
  hint,
}: {
  icon: ReactNode
  label: string
  count?: number
  active?: boolean
  onPress: () => void
  hint?: ReactNode
}) {
  return (
    <Button
      onPress={onPress}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'group flex h-8 w-full cursor-default items-center gap-2.5 rounded-md px-2 text-left text-[13px] pointer-coarse:h-10 outline-none transition-colors',
        'data-[focus-visible]:outline-2 data-[focus-visible]:outline-fg',
        active ? 'bg-raised font-medium text-fg' : 'text-muted data-[hovered]:bg-raised/60 data-[hovered]:text-fg',
      )}
    >
      <span className={cn('shrink-0', active ? 'text-fg' : 'text-faint')}>{icon}</span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {hint && <span className="hidden group-data-[hovered]:inline-flex">{hint}</span>}
      {count !== undefined && <span className="text-[12px] text-faint tabular-nums">{count}</span>}
    </Button>
  )
}

export function Sidebar({
  route,
  lessons,
  onNew,
  onOpenPalette,
  onOpenSettings,
  onOpenShortcuts,
  onOpenVersions,
}: {
  route: Route
  lessons: Lesson[]
  onNew: () => void
  onOpenPalette: () => void
  onOpenSettings: () => void
  onOpenShortcuts: () => void
  onOpenVersions: () => void
}) {
  const ruleCount = lessons.filter((l) => l.rule.trim()).length
  const tagCounts = new Map<string, number>()
  for (const l of lessons) for (const t of l.tags) tagCounts.set(t, (tagCounts.get(t) ?? 0) + 1)
  const tags = [...tagCounts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))

  return (
    <nav aria-label="Fieldnotes" className="flex h-full flex-col gap-5 border-r border-line bg-surface px-3 pt-4 pb-3">
      <div className="flex items-center gap-2 px-1.5">
        <Logo />
        <span className="text-[15px] font-semibold tracking-[-0.01em]">Fieldnotes</span>
      </div>

      <div className="flex flex-col gap-1.5">
        <Button
          onPress={onNew}
          className="flex h-8 cursor-default items-center gap-2 rounded-md pointer-coarse:h-10 bg-mark px-2.5 text-[13px] font-medium text-mark-fg outline-none data-[focus-visible]:outline-2 data-[focus-visible]:outline-offset-2 data-[focus-visible]:outline-fg data-[hovered]:brightness-95 data-[pressed]:brightness-90"
        >
          <PlusIcon />
          <span className="flex-1 text-left">New lesson</span>
          <Kbd className="border-mark-fg/20 bg-mark-fg/10 text-mark-fg/70">{keysOf('new')}</Kbd>
        </Button>
        <Button
          onPress={onOpenPalette}
          className="flex h-8 cursor-default items-center gap-2 rounded-md pointer-coarse:h-10 border border-line bg-raised px-2.5 text-[13px] text-muted outline-none data-[focus-visible]:outline-2 data-[focus-visible]:outline-fg data-[hovered]:text-fg"
        >
          <SearchIcon />
          <span className="flex-1 truncate text-left">Search…</span>
          <Keys keys={keysOf('menu')} />
        </Button>
      </div>

      <div className="flex flex-col gap-0.5">
        <NavItem
          icon={<LessonsIcon />}
          label="Lessons"
          count={lessons.length}
          active={route.view === 'lessons'}
          onPress={() => navigate({ view: 'lessons' })}
        />
        <NavItem
          icon={<HandbookIcon />}
          label="Handbook"
          count={ruleCount}
          active={route.view === 'handbook'}
          onPress={() => navigate({ view: 'handbook' })}
        />
      </div>

      {tags.length > 0 && (
        <div className="flex min-h-0 flex-col gap-0.5">
          <h2 className="px-2 pb-1 text-[12px] font-medium text-faint">Tags</h2>
          <div className="scroll-thin flex min-h-0 flex-col gap-0.5 overflow-y-auto">
            {tags.map(([tag, count]) => (
              <NavItem
                key={tag}
                icon={<TagIcon />}
                label={tag}
                count={count}
                active={route.view === 'tag' && route.tag === tag}
                onPress={() => navigate({ view: 'tag', tag })}
              />
            ))}
          </div>
        </div>
      )}

      <div className="mt-auto flex flex-col gap-0.5">
        <NavItem icon={<KeyboardIcon />} label="Keyboard shortcuts" onPress={onOpenShortcuts} hint={<Kbd>{keysOf('help')}</Kbd>} />
        <NavItem icon={<GearIcon />} label="Settings" onPress={onOpenSettings} />
        <NavItem icon={<HistoryIcon />} label="What’s new" onPress={onOpenVersions} hint={<span className="text-[12px] text-faint tabular-nums">{VERSION}</span>} />
        <p className="mt-2 flex items-center gap-1.5 px-2 text-[12px] text-faint">
          <LockIcon size={13} />
          Stored only in this browser
        </p>
      </div>
    </nav>
  )
}
