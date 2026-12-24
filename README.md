<a href="https://shivamtrivedi95.github.io/fieldnotes/"><img src="docs/banner.png" alt="Fieldnotes, a journal that turns fixed bugs into lessons you can share" width="100%"></a>

# <img src="public/favicon.svg" alt="" width="28" height="28"> Fieldnotes

**Turn the bugs you fix into lessons you can share, without leaking what you can't.**

You fix a hard bug at work and learn something worth telling people. But the story is full of names you can't share: the client, the product, the internal codename. So it stays in your head and fades. Fieldnotes gives each lesson the shape a debugging story really has, collects your rules into a handbook, and blacks out your private words before anything leaves the page.

**[Try it live](https://shivamtrivedi95.github.io/fieldnotes/)**

![A finished lesson: five parts from symptom to rule, with the rule highlighted](docs/lesson.png)

It opens on a finished, made-up lesson with a few more beside it, so you can try everything straight away. Everything stays in your browser. There is no account, no server and no tracking.

## What it does

- **Lessons with a shape.** Five parts, in the order a bug unfolds: what happened, why it looked right, the root cause, the fix, and the one rule you'd tell a teammate. A trail of dots fills in as you write, so you can see what's still missing. "Why it looked right" is the part people skip and readers remember.
- **A handbook that writes itself.** Every rule you finish is highlighted and collected by tag. Copy it as Markdown or download it.
- **Share without leaking.** Turn a lesson into a post, a thread, an article outline or Markdown. Your private words are blacked out in the preview. You can only copy a clean version once none are left, or copy one with them blacked out.
- **Keyboard first.** `Ctrl K` (`⌘K` on a Mac) for everything, `C` for a new lesson, `J` and `K` to move, `S` to share, `/` to search, and `G` then `H` for the handbook. Press `?` for the full list.
- **Nothing gets lost.** Typing saves as you go. Deleting shows an Undo. A lesson you leave completely empty is thrown away, like an unsent draft.
- **Your data is yours.** Export a JSON backup from Settings, and import it in another browser.
- **Phone to 4K.** On phones, the navigation sits in a drawer and dialogs rise from the bottom edge. Tablets and open foldables get the list and the lesson side by side, and desktops add the sidebar. Touch screens get bigger buttons and no keyboard hints, and iPhones don't zoom in when you tap a field.

![Sharing a lesson: the private word “Acme” is blacked out in the preview](docs/share.png)

![The handbook in the light theme: every rule, grouped by tag](docs/handbook.png)

<p align="center">
  <img src="docs/phone.png" width="300" alt="The same lesson on a phone">
</p>

## Measured

- **JavaScript:** 210 KB gzipped, plus 8 KB of CSS. Most of it is React, React Aria and Motion.
- **Accessibility:** axe finds no problems on the lesson, share dialog and handbook, in light and dark, or on a phone. It reports one finding in the command menu. Its list scrolls, but you can't Tab into it, because focus stays in the search field while the arrow keys move through the items and scroll them into view. That is the usual pattern for a search menu, so I've left it.
- **Layout:** checked at 18 screen sizes, from a 320 px phone to a 3840 px 4K screen, with nothing spilling off the edge. Windows display scaling only changes the width a page gets, so these widths also cover 1080p, 1440p and 4K screens at 100% to 200%.

## How it works

```
you type ─▶ draft in React ─ 300 ms ─▶ IndexedDB (Dexie) ─ live query ─▶ list, handbook, sidebar
                                                 │
                         share ─▶ build text ─▶ find private words ─▶ preview with bars ─▶ copy
```

- **One pattern finds every private word.** All your words go into one regular expression, longest first, so "Acme Cloud" wins over "Acme". It ignores case, and it only matches whole words in any script, so "Acme" doesn't fire inside "Acmeville". A redacted copy swaps each letter for a block, so the shape of the sentence survives. See `src/lib/redact.ts`.
- **Saving never drops a keystroke.** The editor keeps its own draft and writes it 300 ms after you stop typing. It also writes straight away when you switch lessons or close the tab. See `src/components/LessonEditor.tsx`.
- **Shortcuts that know when to stay quiet.** Single-key shortcuts do nothing while you type, while a dialog is open or while a modifier key is held. The key handler, the help sheet and the hints on buttons read one list, and the build fails if a shortcut in it has no action. See `src/lib/shortcuts.ts`.
- **Hash routes and a relative base.** Links look like `#/lessons/…`, and the build doesn't care which folder it is served from, so it works on GitHub Pages without a 404 trick. See `src/lib/route.ts`.
- **No flash of the wrong theme.** A tiny script in `index.html` picks light or dark before the first paint. Choosing "System" follows your device as it changes.
- **Colours that pass.** The quietest text, like dates and counts, is checked against every background it sits on and is at least 4.5 : 1 in both themes.

## Limits

- Lessons live in one browser. Clearing site data deletes them, so export a backup first. There's no sync yet.
- Private words are matched exactly, as whole words. A misspelling, or a name glued to another word like "AcmeCorp", won't be caught unless you add it too.
- Lessons are plain text. The code box is a plain field, without highlighting.
- Screen sizes were tested in Chrome's emulator, not on real devices.

## Built with

React 19, TypeScript, Vite, Tailwind CSS v4, React Aria Components, Motion, Dexie for IndexedDB, and IBM Plex Sans and Mono.

## Versions

| | | What changed |
|---|---|---|
| 1.1.0 | 24 Dec 2026 | Opens on a finished lesson and keeps your place. One list for every shortcut. A version history in the app |
| 1.0.1 | 23 Dec 2026 | Two fixes in the editor: a rule no longer stops after its first letter, and Undo brings back the last words |
| 1.0.0 | 22 Dec 2026 | Lessons in five parts, the handbook, private words blacked out, everything by keyboard |

Press "What's new" in the sidebar to read the full list in the app. I numbered 1.0.1 afterwards, from the commit history.

## Built with AI

**AI writes fast. I think first, check everything, and own the result.**

I use AI extensively, and I'm responsible for everything here. I decide what to build, review the code, check the architecture and what the tests cover, then use it myself, because passing tests don't tell you how something feels.

To check it yourself: 23 unit tests and 14 browser tests. They cover the private-word check first, because that's the promise that matters most here.

## Run it

```bash
npm install
npm run dev
npm run build      # static site in dist/
npm test           # unit tests
npm run build && npm run test:e2e
```

Pushing to `main` deploys to GitHub Pages (Settings → Pages → Source: **GitHub Actions**).

## Roadmap

- [ ] Fuzzy ranking in the lesson list
- [ ] Syntax highlighting for code
- [ ] Link related lessons
- [ ] Optional sync through a file in your own cloud folder
- [ ] Arabic interface with a full right-to-left layout

## License

MIT
