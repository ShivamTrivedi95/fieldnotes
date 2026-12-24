import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

let problems: string[] = []
let sent: string[] = []
test.beforeEach(async ({ page, context }) => {
  problems = []
  sent = []
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  page.on('pageerror', (e) => problems.push(e.message))
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()))
  page.on('request', (r) => (r.method() !== 'GET' || !r.url().startsWith('http://localhost')) && !/^(data|blob):/.test(r.url()) && sent.push(r.url()))
  await page.goto('/')
  await expect(page.getByRole('option').first()).toBeVisible()
})
// The promise in the README: no errors, and nothing leaves the browser.
test.afterEach(() => expect([problems, sent]).toEqual([[], []]))

const title = (page: Page) => page.getByRole('textbox', { name: 'Title' })
const copied = (page: Page) => page.evaluate(() => navigator.clipboard.readText())
async function write(page: Page, name: string, symptom: string) {
  await page.keyboard.press('c')
  await expect(title(page)).toBeFocused()
  await page.keyboard.type(name)
  await page.keyboard.press('Enter')
  await page.keyboard.type(symptom)
}

test('a private word takes the clean copy away, and a blacked-out copy leaves nothing behind', async ({ page }) => {
  await write(page, 'A leak', 'Acme lost an order. ACME fixed it.')
  await page.keyboard.press('Escape')
  await page.keyboard.press('s')
  const dialog = page.getByRole('dialog', { name: 'Share lesson' })
  await expect(dialog.getByText('1 private word found')).toBeVisible()
  for (const format of ['Post', 'Thread', 'Article outline', 'Markdown']) {
    await dialog.getByRole('radio', { name: format }).click()
    await expect(dialog.getByRole('button', { name: `Copy ${format.toLowerCase()}`, exact: true })).toHaveCount(0)
  }
  await dialog.getByRole('button', { name: 'Copy with redactions' }).click()
  await expect(dialog).toHaveCount(0)
  expect(await copied(page)).not.toMatch(/acme/i)
  expect(await copied(page)).toContain('████ lost an order')
})

test('a lesson without private words copies as written', async ({ page }) => {
  await write(page, 'Clean', 'The button did nothing.')
  await page.keyboard.press('Escape')
  await page.keyboard.press('s')
  await page.getByRole('button', { name: 'Copy post' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await copied(page)).toBe('The button did nothing.')
})

test('a word added in settings is caught in lessons already written', async ({ page }) => {
  await write(page, 'Later', 'Zoë found it first.')
  await page.keyboard.press('Control+k')
  await page.keyboard.type('private words')
  await page.keyboard.press('Enter')
  await page.getByRole('textbox', { name: 'New private word' }).fill('Zoë')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: '1 private word', exact: true })).toBeVisible()
})

test('typing is saved, also when you switch lessons straight away', async ({ page }) => {
  await write(page, 'Quick switch', 'Last words')
  // Sooner than the 300 ms save delay.
  await page.getByRole('option').last().click()
  await expect(title(page)).not.toHaveValue('Quick switch')
  await page.reload()
  await page.getByRole('option', { name: /Quick switch/ }).click()
  await expect(page.getByRole('textbox', { name: 'What happened' })).toHaveValue('Last words')
})

test('deleting can be undone', async ({ page }) => {
  await write(page, 'Keep me', 'Still here')
  await page.getByRole('button', { name: 'Delete lesson' }).click()
  await expect(page.getByRole('option', { name: /Keep me/ })).toHaveCount(0)
  await page.getByRole('button', { name: 'Undo' }).click()
  await page.getByRole('option', { name: /Keep me/ }).click()
  await expect(page.getByRole('textbox', { name: 'What happened' })).toHaveValue('Still here')
})

test('a finished rule shows up in the handbook', async ({ page }) => {
  await write(page, 'Rule maker', 'Something')
  await page.getByRole('textbox', { name: 'Rule' }).click()
  await page.keyboard.type('Measure before you guess.')
  await page.keyboard.press('Enter')
  await page.keyboard.press('g')
  await page.keyboard.press('h')
  await expect(page).toHaveURL(/#\/handbook$/)
  await expect(page.getByText('Measure before you guess.')).toBeVisible()
})

test('shortcuts stay quiet while you type', async ({ page }) => {
  const before = await page.getByRole('option').count()
  await write(page, 'cc jj ss ??', 'c s / ?')
  await expect(title(page)).toHaveValue('cc jj ss ??')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('option')).toHaveCount(before + 1)
})

test('opens on a finished lesson, and keeps your place when you come back to the list', async ({ page }) => {
  const selected = page.getByRole('option', { selected: true })
  await expect(selected).toHaveCount(1)
  for (const part of ['What happened', 'Why it looked right', 'Root cause', 'Fix']) await expect(page.getByRole('textbox', { name: part })).not.toHaveValue('')
  // Nothing is focused, so the keys work straight away.
  await page.keyboard.press('j')
  await expect(page.getByRole('option').nth(1)).toHaveAttribute('aria-selected', 'true')
  for (const go of ['h', 'l', 'l']) {
    await page.keyboard.press('g')
    await page.keyboard.press(go)
  }
  await expect(page.getByRole('option').nth(1)).toHaveAttribute('aria-selected', 'true')
})

test('on a phone the list comes first, and Escape goes back to it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('about:blank')
  await page.goto('/')
  await expect(page.getByRole('option').first()).toBeVisible()
  await expect(title(page)).toHaveCount(0)
  await page.getByRole('option').first().click()
  await expect(title(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('option').first()).toBeVisible()
  await expect(title(page)).toHaveCount(0)
})

// They share one list, so they can't disagree about which keys exist. This checks that each key does what its label says.
test('every shortcut in the help sheet does something', async ({ page }) => {
  const outcome: Record<string, () => Promise<unknown>> = {
    'Open the command menu': () => expect(page.getByPlaceholder('Type a command, or search your lessons')).toBeVisible(),
    'New lesson': () => expect(title(page)).toHaveValue(''),
    'Search lessons': () => expect(page.getByRole('searchbox', { name: 'Search lessons' })).toBeFocused(),
    'Show keyboard shortcuts': () => expect(page.getByRole('dialog')).toBeVisible(),
    'Next lesson': () => expect(page.getByRole('option').nth(2)).toHaveAttribute('aria-selected', 'true'),
    'Previous lesson': () => expect(page.getByRole('option').nth(0)).toHaveAttribute('aria-selected', 'true'),
    'Edit the selected lesson': () => expect(title(page)).toBeFocused(),
    'Stop editing': () => expect(title(page)).not.toBeFocused(),
    'Back to the list, in a narrow window': () => expect(title(page)).toHaveCount(0),
    'Share the selected lesson': () => expect(page.getByRole('dialog', { name: 'Share lesson' })).toBeVisible(),
    'Go to lessons': () => expect(page).toHaveURL(/#\/lessons/),
    'Go to handbook': () => expect(page).toHaveURL(/#\/handbook$/),
  }
  await page.keyboard.press('?')
  const rows = await page.getByRole('dialog').evaluate((d) => [...d.querySelectorAll('kbd')].map((k) => k.parentElement!.parentElement!.innerText))
  const shown = [...new Set(rows)].map((r) => r.split('\n').map((x) => x.trim()).filter(Boolean))
  expect(shown.map(([label]) => label).sort()).toEqual(Object.keys(outcome).sort())
  for (const [label, ...keys] of shown) {
    await page.setViewportSize({ width: label.endsWith('narrow window') ? 700 : 1280, height: 800 })
    await page.goto('about:blank')
    await page.goto('/')
    await page.getByRole('option').nth(1).click()
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
    if (label === 'Stop editing') await title(page).focus()
    if (keys[0] === 'Ctrl') await page.keyboard.press(`Control+${keys[1].toLowerCase()}`)
    else for (const k of keys.filter((k) => k !== 'then')) await page.keyboard.press({ Esc: 'Escape' }[k] ?? (k.length === 1 ? k.toLowerCase() : k))
    await test.step(label, outcome[label])
  }
})

for (const scheme of ['light', 'dark'] as const)
  test(`axe finds nothing in ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme })
    await page.getByRole('option').first().click()
    const check = async (where: string) => {
      await page.waitForTimeout(400)
      const { violations } = await new AxeBuilder({ page }).analyze()
      expect(violations.map((v) => `${where}, ${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([])
    }
    await check('lesson')
    await page.getByRole('button', { name: /^Share/ }).last().click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await check('share')
    await page.goto('/#/handbook')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await check('handbook')
  })
