# Fieldnotes

**Turn the bugs you fix into lessons you can share, without leaking what you can't.**

Fieldnotes is a keyboard-first engineering journal. Every lesson follows the shape a debugging story actually has: what happened, why it looked right, the root cause, the fix, and the one rule you'd tell a teammate. Your rules collect into a personal handbook. When you want to write about your work, Fieldnotes drafts the post and blacks out the words you can't share, like client names, product names and internal codenames, before anything leaves the page.

Everything stays in your browser. No account, no server, no tracking.

<!-- Add a 20-second GIF here: create a lesson, highlight the rule, share with a redaction. -->

**[Try it →](https://shivamtrivedi95.github.io/fieldnotes/)**

## Why

Most engineers learn the hard lessons at work and then can't talk about them, because the story is tangled up with code and names they don't own. Fieldnotes separates the two: you keep the lesson and share the pattern, and the private details stay where they belong.

## What it does

- **Lessons with a shape.** Five parts, from symptom to rule. A progress trail shows what's still missing, because the "why it looked right" part is the one people skip and readers remember.
- **A handbook that writes itself.** Every rule you finish is highlighted and collected by tag. Copy it as Markdown or download it.
- **Share without leaking.** Turn a lesson into a post, a thread, an article outline or Markdown. Your private words are blacked out in the preview, and a clean copy is blocked until they're gone.
- **Keyboard first.** `⌘K` / `Ctrl K` for everything, `C` for a new lesson, `J`/`K` to move, `S` to share, `/` to search, `?` for the full list.
- **Local only.** Lessons live in IndexedDB. Export and import a JSON backup from Settings.

## Built with

React 19, TypeScript, Vite, Tailwind CSS v4, React Aria Components (accessible dialogs, menus, tag groups and the command palette), Motion, and Dexie for IndexedDB.

A few details I cared about:

- Single-key shortcuts that stay quiet while you type or while a dialog is open, and one shortcut list that drives both the handler and the help sheet.
- Autosave that is debounced, flushed on lesson switch and page hide, and never loses a keystroke.
- A blank lesson is discarded when you leave it, like an unsent draft.
- No theme flash: the theme is applied before first paint.
- Visible focus everywhere, reduced-motion support, and every action reachable without a mouse.

## Run it

```bash
npm install
npm run dev
```

`npm run build` outputs a static site in `dist/` that works on any path, because it uses hash routing and a relative base. Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml` (in the repo settings, set Pages → Source to **GitHub Actions**).

## Roadmap

- [ ] Fuzzy search ranking in the list
- [ ] Rich text and syntax-highlighted code
- [ ] Link related lessons
- [ ] Optional sync through a file in your own cloud folder
- [ ] Arabic interface with full right-to-left layout

## License

MIT
