import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Button, Dialog, Modal, ModalOverlay } from 'react-aria-components'
import { CommandPalette, type Command } from './components/CommandPalette'
import { Handbook } from './components/Handbook'
import { HandbookIcon, HistoryIcon, KeyboardIcon, LessonsIcon, Logo, MenuIcon, PlusIcon, SearchIcon, ShareIcon, TrashIcon, GearIcon } from './components/icons'
import { LessonEditor } from './components/LessonEditor'
import { LessonList } from './components/LessonList'
import { SettingsDialog } from './components/SettingsDialog'
import { ShareDialog } from './components/ShareDialog'
import { ShortcutsDialog } from './components/ShortcutsDialog'
import { Sidebar } from './components/Sidebar'
import { Toasts } from './components/Toasts'
import { VersionsDialog } from './components/VersionsDialog'
import { IconBtn, Kbd, Keys } from './components/ui'
import { createLesson, db, deleteLesson, restoreLesson, useLessons, useSetting } from './db'
import { useMediaQuery } from './lib/media'
import { navigate, useRoute, type Route } from './lib/route'
import { matchesLesson } from './lib/search'
import { keysOf, useHotkeys } from './lib/shortcuts'
import { toggleTheme } from './lib/theme'
import { showToast } from './lib/toast'
import { isBlank, lessonToOpen } from './types'

type DialogName = 'palette' | 'share' | 'settings' | 'shortcuts' | 'versions' | null

export default function App() {
  const route = useRoute()
  const allLessons = useLessons()
  const privateWords = useSetting<string[]>('privateWords', [])
  const [query, setQuery] = useState('')
  const [dialog, setDialog] = useState<DialogName>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [focusTitleId, setFocusTitleId] = useState<string | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const lessons = useMemo(() => allLessons ?? [], [allLessons])
  const inView = useMemo(
    () => (route.view === 'tag' ? lessons.filter((l) => l.tags.includes(route.tag!)) : lessons),
    [lessons, route.view, route.tag],
  )
  const visible = useMemo(() => inView.filter((l) => matchesLesson(l, query)), [inView, query])
  const selected = route.id ? lessons.find((l) => l.id === route.id) : undefined
  const listRoute = (id?: string): Route =>
    route.view === 'tag' ? { view: 'tag', tag: route.tag, id } : { view: 'lessons', id }

  // A lesson left completely blank is discarded when you move away from it, like an unsent draft.
  const prevId = useRef<string | undefined>(undefined)
  useEffect(() => {
    const prev = prevId.current
    prevId.current = route.id
    if (prev && prev !== route.id) {
      void db.lessons.get(prev).then((l) => {
        if (l && isBlank(l)) return db.lessons.delete(prev)
      })
    }
  }, [route.id])

  // A link to a lesson that no longer exists falls back to the list.
  useEffect(() => {
    if (allLessons && route.id && !selected) navigate(listRoute(), { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allLessons, route.id, selected])

  // Beside the list there's always a lesson to read. On a phone the list comes first, so nothing opens by itself.
  // In a layout effect, so the empty side never shows in between.
  const sideBySide = useMediaQuery('(min-width: 768px)')
  const lastId = useRef<string | undefined>(undefined)
  useLayoutEffect(() => {
    if (route.id) lastId.current = route.id
    else if (sideBySide && route.view !== 'handbook') {
      const lesson = lessonToOpen(visible, lastId.current)
      if (lesson) navigate(listRoute(lesson.id), { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.view, route.tag, route.id, sideBySide, visible])

  const newLesson = useCallback(async () => {
    setQuery('')
    const lesson = await createLesson(route.view === 'tag' && route.tag ? { tags: [route.tag] } : {})
    setFocusTitleId(lesson.id)
    navigate(route.view === 'tag' ? { view: 'tag', tag: route.tag, id: lesson.id } : { view: 'lessons', id: lesson.id })
  }, [route.view, route.tag])

  function move(delta: 1 | -1) {
    if (!visible.length) return
    const i = visible.findIndex((l) => l.id === route.id)
    const next = i === -1 ? (delta === 1 ? 0 : visible.length - 1) : Math.min(Math.max(i + delta, 0), visible.length - 1)
    navigate(listRoute(visible[next].id), { replace: true })
  }

  async function remove(id: string) {
    const i = visible.findIndex((l) => l.id === id)
    const neighbour = visible[i + 1] ?? visible[i - 1]
    const removed = await deleteLesson(id)
    navigate(listRoute(neighbour?.id), { replace: true })
    if (removed && !isBlank(removed)) {
      showToast('Lesson deleted', {
        label: 'Undo',
        run: () => {
          void restoreLesson(removed).then(() => navigate(listRoute(removed.id), { replace: true }))
        },
      })
    }
  }

  const openDialog = (name: DialogName) => () => setDialog(name)

  useHotkeys({
    menu: () => setDialog((d) => (d === 'palette' ? null : 'palette')),
    new: () => void newLesson(),
    search: () => {
      if (route.view === 'handbook') navigate({ view: 'lessons' })
      requestAnimationFrame(() => searchRef.current?.focus())
    },
    help: openDialog('shortcuts'),
    next: () => move(1),
    previous: () => move(-1),
    // Only when nothing has focus: Enter inside a field or on a button means something else.
    edit: (e) => {
      if (selected && e.target === document.body) window.dispatchEvent(new Event('fieldnotes:focus-editor'))
    },
    share: () => selected && setDialog('share'),
    back: () => {
      if (route.id && !sideBySide) navigate(listRoute())
    },
    lessons: () => navigate({ view: 'lessons' }),
    handbook: () => navigate({ view: 'handbook' }),
  })

  const commands: Command[] = [
    { id: 'new', label: 'New lesson', icon: <PlusIcon />, keys: keysOf('new'), run: () => void newLesson() },
    ...(selected
      ? [
          { id: 'share', label: 'Share this lesson', icon: <ShareIcon />, keys: keysOf('share'), run: () => setDialog('share') },
          { id: 'delete', label: 'Delete this lesson', icon: <TrashIcon />, run: () => void remove(selected.id) },
        ]
      : []),
    { id: 'lessons', label: 'Go to lessons', icon: <LessonsIcon />, keys: keysOf('lessons'), run: () => navigate({ view: 'lessons' }) },
    { id: 'handbook', label: 'Go to handbook', icon: <HandbookIcon />, keys: keysOf('handbook'), run: () => navigate({ view: 'handbook' }) },
    { id: 'theme', label: 'Switch light or dark theme', icon: <span className="block size-4 rounded-full border-[1.5px] border-current [background:linear-gradient(90deg,currentColor_50%,transparent_50%)]" />, run: toggleTheme },
    { id: 'private', label: 'Edit private words', icon: <GearIcon />, run: () => setDialog('settings') },
    { id: 'shortcuts', label: 'Keyboard shortcuts', icon: <KeyboardIcon />, keys: keysOf('help'), run: () => setDialog('shortcuts') },
    { id: 'versions', label: 'Version history', icon: <HistoryIcon />, run: () => setDialog('versions') },
  ]

  // Navigating anywhere closes the drawer (adjusted during render, not in an effect).
  const routeKey = `${route.view}/${route.tag ?? ''}/${route.id ?? ''}`
  const [drawerRoute, setDrawerRoute] = useState(routeKey)
  if (drawerRoute !== routeKey) {
    setDrawerRoute(routeKey)
    setDrawerOpen(false)
  }

  const listTitle = route.view === 'tag' ? `#${route.tag}` : 'Lessons'
  const showHandbook = route.view === 'handbook'

  const sidebar = (inDrawer: boolean) => {
    // In the drawer, every action closes it first.
    const then = (fn: () => void) => () => {
      if (inDrawer) setDrawerOpen(false)
      fn()
    }
    return (
      <Sidebar
        route={route}
        lessons={lessons}
        onNew={then(() => void newLesson())}
        onOpenPalette={then(openDialog('palette'))}
        onOpenSettings={then(openDialog('settings'))}
        onOpenShortcuts={then(openDialog('shortcuts'))}
        onOpenVersions={then(openDialog('versions'))}
      />
    )
  }

  return (
    <div className="flex h-dvh flex-col">
      {/* Top bar on phones and tablets; the sidebar lives in a drawer behind the menu button. */}
      <header className="shrink-0 border-b border-line bg-surface pt-[env(safe-area-inset-top)] pr-[max(env(safe-area-inset-right),0.5rem)] pl-[max(env(safe-area-inset-left),0.5rem)] lg:hidden">
        <div className="flex h-12 items-center gap-1 pointer-coarse:h-14">
          <IconBtn label="Open navigation" onPress={() => setDrawerOpen(true)}>
            <MenuIcon />
          </IconBtn>
          <div className="flex flex-1 items-center gap-2 pl-1">
            <Logo size={20} />
            <span className="font-semibold tracking-[-0.01em]">Fieldnotes</span>
          </div>
          <IconBtn label="Search or jump to" onPress={() => setDialog('palette')}>
            <SearchIcon />
          </IconBtn>
          <IconBtn label="New lesson" onPress={() => void newLesson()}>
            <PlusIcon />
          </IconBtn>
        </div>
      </header>

      <ModalOverlay
        isOpen={drawerOpen}
        onOpenChange={setDrawerOpen}
        isDismissable
        className="overlay fixed inset-0 z-50 bg-[#0b0e13]/45 backdrop-blur-[2px] lg:hidden"
      >
        <Modal className="drawer fixed inset-y-0 left-0 w-[min(280px,85vw)] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] shadow-[0_24px_60px_-12px_rgb(0_0_0/0.5)] [&_nav]:border-r-0 bg-surface">
          <Dialog aria-label="Navigation" className="h-full outline-none">
            {sidebar(true)}
          </Dialog>
        </Modal>
      </ModalOverlay>

      <div className="flex min-h-0 flex-1 flex-col pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] md:grid md:grid-cols-[minmax(280px,340px)_minmax(0,1fr)] lg:grid-cols-[232px_minmax(300px,340px)_minmax(0,1fr)] lg:p-0 2xl:grid-cols-[248px_380px_minmax(0,1fr)]">
      <div className="hidden min-h-0 lg:block">{sidebar(false)}</div>

      {showHandbook ? (
        <main className="min-h-0 flex-1 md:col-span-2">
          <Handbook lessons={lessons} privateWords={privateWords} />
        </main>
      ) : (
        <>
          <div className={`min-h-0 flex-1 ${route.id ? 'hidden md:block' : ''}`}>
            {allLessons && (
              <LessonList
                title={listTitle}
                lessons={visible}
                totalCount={inView.length}
                selectedId={route.id}
                query={query}
                onQueryChange={setQuery}
                onSelect={(id) => navigate(listRoute(id))}
                onNew={() => void newLesson()}
                searchRef={searchRef}
              />
            )}
          </div>
          <main className={`min-h-0 flex-1 ${route.id ? '' : 'hidden md:block'}`}>
            {selected ? (
              <LessonEditor
                key={selected.id}
                lesson={selected}
                privateWords={privateWords}
                autoFocusTitle={focusTitleId === selected.id}
                onFocused={() => setFocusTitleId(null)}
                onShare={() => setDialog('share')}
                onDelete={() => void remove(selected.id)}
                onBack={() => navigate(listRoute())}
              />
            ) : allLessons && (
              <EmptyDetail hasLessons={visible.length > 0} onNew={() => void newLesson()} />
            )}
          </main>
        </>
      )}
      </div>

      <CommandPalette
        isOpen={dialog === 'palette'}
        onOpenChange={(open) => setDialog(open ? 'palette' : null)}
        commands={commands}
        lessons={lessons}
        onOpenLesson={(id) => navigate({ view: 'lessons', id })}
      />
      <ShareDialog
        lesson={selected}
        privateWords={privateWords}
        isOpen={dialog === 'share'}
        onOpenChange={(open) => setDialog(open ? 'share' : null)}
        onEditPrivateWords={() => setDialog('settings')}
      />
      <SettingsDialog
        isOpen={dialog === 'settings'}
        onOpenChange={(open) => setDialog(open ? 'settings' : null)}
        privateWords={privateWords}
      />
      <ShortcutsDialog isOpen={dialog === 'shortcuts'} onOpenChange={(open) => setDialog(open ? 'shortcuts' : null)} />
      <VersionsDialog isOpen={dialog === 'versions'} onOpenChange={(open) => setDialog(open ? 'versions' : null)} />
      <Toasts />
    </div>
  )
}

function EmptyDetail({ hasLessons, onNew }: { hasLessons: boolean; onNew: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
      <p className="max-w-[36ch] text-[14px] text-muted">
        {hasLessons
          ? 'Pick a lesson to read or edit it, or start a new one from the last bug you fixed.'
          : 'Every bug you fix teaches you something. Write it down while it still hurts.'}
      </p>
      <div className="flex items-center gap-4 text-[12.5px] text-faint">
        {hasLessons && (
          <span className="flex items-center gap-1.5">
            <Keys keys={[...keysOf('next'), ...keysOf('previous')]} /> to move
          </span>
        )}
        <Button onPress={onNew} className="flex cursor-default items-center gap-1.5 rounded outline-none data-[focus-visible]:outline-2 data-[focus-visible]:outline-fg data-[hovered]:text-fg">
          <Kbd>{keysOf('new')}</Kbd> new lesson
        </Button>
        <span className="flex items-center gap-1.5">
          <Keys keys={keysOf('menu')} /> commands
        </span>
      </div>
    </div>
  )
}
