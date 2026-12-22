import { useRef, useState } from 'react'
import { Button, Input, Tag, TagGroup, TagList, TextField, ToggleButton, ToggleButtonGroup } from 'react-aria-components'
import { exportBackup, importBackup, setSetting } from '../db'
import { download } from '../lib/format'
import { setThemePref, useThemePref, type ThemePref } from '../lib/theme'
import { showToast } from '../lib/toast'
import { CloseIcon } from './icons'
import { AppDialog, Btn } from './ui'

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-line px-5 py-4 last:border-b-0">
      <h3 className="text-[13.5px] font-medium">{title}</h3>
      <p className="mt-0.5 mb-3 text-[12.5px] text-muted">{description}</p>
      {children}
    </section>
  )
}

export function SettingsDialog({
  isOpen,
  onOpenChange,
  privateWords,
}: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  privateWords: string[]
}) {
  const [word, setWord] = useState('')
  const theme = useThemePref()
  const fileRef = useRef<HTMLInputElement>(null)

  function addWord() {
    const w = word.trim()
    if (w && !privateWords.some((p) => p.toLowerCase() === w.toLowerCase())) {
      void setSetting('privateWords', [...privateWords, w])
    }
    setWord('')
  }

  return (
    <AppDialog isOpen={isOpen} onOpenChange={onOpenChange} title="Settings">
      <Section
        title="Private words"
        description="Company names, product names, clients, internal codenames. Fieldnotes blacks them out before anything is copied."
      >
        {privateWords.length > 0 && (
          <TagGroup
            aria-label="Private words"
            onRemove={(keys) => void setSetting('privateWords', privateWords.filter((w) => !keys.has(w)))}
            className="mb-2.5"
          >
            <TagList className="flex flex-wrap gap-1.5">
              {privateWords.map((w) => (
                <Tag
                  key={w}
                  id={w}
                  textValue={w}
                  className="flex h-7 cursor-default items-center gap-1.5 rounded-md bg-redact pr-1 pl-2.5 text-[12.5px] text-[#e6e8ec] outline-none data-[focus-visible]:outline-2 data-[focus-visible]:outline-offset-2 data-[focus-visible]:outline-fg"
                >
                  {w}
                  <Button slot="remove" aria-label={`Remove ${w}`} className="grid size-5 place-items-center rounded outline-none data-[hovered]:bg-white/15">
                    <CloseIcon size={11} />
                  </Button>
                </Tag>
              ))}
            </TagList>
          </TagGroup>
        )}
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            addWord()
          }}
        >
          <TextField value={word} onChange={setWord} aria-label="New private word" className="flex-1">
            <Input
              placeholder="Add a word or phrase"
              className="touch-16 h-8 w-full rounded-md border border-line bg-surface px-3 text-[13px] pointer-coarse:h-10 outline-none placeholder:text-faint focus:border-muted"
            />
          </TextField>
          <Btn type="submit" isDisabled={!word.trim()}>
            Add
          </Btn>
        </form>
      </Section>

      <Section title="Appearance" description="Follow your system, or pick one.">
        <ToggleButtonGroup
          aria-label="Theme"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={[theme]}
          onSelectionChange={(keys) => setThemePref([...keys][0] as ThemePref)}
          className="inline-flex rounded-lg border border-line bg-surface p-0.5"
        >
          {(['system', 'light', 'dark'] as const).map((t) => (
            <ToggleButton
              key={t}
              id={t}
              className="h-7 cursor-default rounded-md px-3 text-[13px] text-muted capitalize outline-none data-[focus-visible]:outline-2 data-[focus-visible]:outline-fg data-[hovered]:text-fg data-[selected]:bg-raised data-[selected]:font-medium data-[selected]:text-fg"
            >
              {t}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Section>

      <Section
        title="Your data"
        description="Lessons live only in this browser. Export a backup before clearing site data or switching browsers."
      >
        <div className="flex flex-wrap gap-2">
          <Btn
            onPress={async () => {
              const backup = await exportBackup()
              download(`fieldnotes-backup-${backup.exportedAt.slice(0, 10)}.json`, JSON.stringify(backup, null, 2))
              showToast(`Exported ${backup.lessons.length} lessons`)
            }}
          >
            Export backup
          </Btn>
          <Btn onPress={() => fileRef.current?.click()}>Import backup</Btn>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (!file) return
              try {
                const count = await importBackup(JSON.parse(await file.text()))
                showToast(`Imported ${count} lessons`)
              } catch (err) {
                showToast(err instanceof Error && err.message.startsWith('This file') ? err.message : 'That file could not be read as a backup.')
              }
            }}
          />
        </div>
      </Section>
    </AppDialog>
  )
}
