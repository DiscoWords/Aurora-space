# Aurora — a calm personal space

A personal productivity app that combines tasks, notes, a planner, and areas
of life into one calm, glassy, animated space — designed to feel like a
premium native app rather than a dashboard. Fully client-side, fully local,
deployable to GitHub Pages as a static site.

## Highlights

- **No sidebar, no admin-panel look.** Navigation is a floating "Dynamic
  Island" pill that morphs into a glass panel, with the whole app blurring
  behind it.
- **Animated gradient background** with five built-in presets (Aurora, Ocean,
  Sunset, Midnight, Minimal) plus a fully custom option — all configurable in
  Settings (colors, intensity, animation speed, blur, glass strength).
- **Tasks** — categories, priorities, due date/time, subtasks, tags,
  recurrence, manual/priority/date/alphabetical sorting, Today/Tomorrow/
  Upcoming/Overdue/No-date grouping, swipe-free glass context menus, undo on
  delete.
- **Notes** — a distraction-free writing surface with a lightweight Markdown
  toolbar, autosave, pin/favorite/duplicate/archive.
- **Planner** — month grid + agenda view, tied directly to tasks.
- **Areas (categories)** — customizable color/name, reorderable, with a
  detail page showing everything filed under that area.
- **Global search** — `⌘/Ctrl K` opens a live, grouped search across tasks,
  notes, and areas.
- **Settings** — theme (light/dark/system), gradient customization, motion
  and blur intensity, default category/priority, date format, first day of
  week, JSON export/import (replace or merge), clear-all-data with
  confirmation.
- **Everything is local.** Data lives in `localStorage` only. Nothing is sent
  anywhere. The app works offline after first load (basic service worker
  caching) and is installable as a PWA.
- Respects `prefers-reduced-motion`, keyboard shortcuts (`N`, `Shift+N`,
  `Esc`, `⌘/Ctrl K`, `⌘/Ctrl /`), and uses semantic, accessible markup
  throughout.

## Getting started

```bash
npm install
npm run dev
```

Open the printed local URL. The app seeds itself with a small amount of
realistic demo data on first run (a few sample tasks, notes, and default
areas) — replace or delete it freely from within the app.

## Building

```bash
npm run build
```

Output goes to `dist/`. The Vite config uses a relative base path (`./`) by
default, so `dist/` can be opened or served from any subpath without extra
configuration.

## Deploying to GitHub Pages

A ready-to-use workflow lives at `.github/workflows/deploy.yml`. It:

1. Installs dependencies and builds the app, setting `BASE_PATH` to
   `/<your-repo-name>/` automatically so assets resolve correctly on a
   GitHub Pages *project* site (`username.github.io/repo-name`).
2. Copies `index.html` to `404.html` as a safety-net SPA fallback.
3. Publishes `dist/` via the official GitHub Pages actions.

To enable it:

1. Push this repository to GitHub.
2. In **Settings → Pages**, set the source to **GitHub Actions**.
3. Push to `main` (or run the workflow manually) — the site deploys
   automatically.

The app uses `HashRouter`, so routes like `#/tasks` or `#/notes/abc123`
always work after a hard refresh or direct link, with no server-side
rewrite rules required.

If you're deploying to a custom domain or the repo root (`username.github.io`
itself), you can override the base path manually:

```bash
BASE_PATH=/ npm run build
```

## Architecture

```
src/
  components/     shared UI: glass system, modal/bottom sheet, toasts,
                   the Dynamic Island nav, gradient background, FAB, etc.
  features/
    home/          overview page
    tasks/         task list, item, editor sheet, context menu
    notes/         notes list, card, minimal editor
    planner/       month + agenda calendar
    categories/    areas list, editor, detail page
    search/        global search overlay
    settings/      appearance/behavior/data/about
  hooks/           media query, reduced motion, keyboard shortcuts,
                   settings → CSS variable application
  lib/             ids, dates, seed data, storage, export/import
  store/           a single Zustand store for tasks/notes/categories/settings
  styles/          design tokens (CSS variables) + global reset
  types/           the full data model
```

### Data model & persistence

All state (tasks, notes, categories, settings) lives in one Zustand store,
persisted to `localStorage` on every change via defensive JSON
parsing/migration (`schemaVersion` is included for future migrations — see
`src/lib/storage.ts`). Corrupted or missing data falls back to a fresh seeded
state instead of crashing the app.

Export produces a single JSON file containing all four collections. Import
validates the shape of the file before touching existing data, and lets you
choose to **replace** everything or **merge** the backup into what you
already have.

### Design system

All color, spacing, radius, blur, and motion values are CSS custom
properties defined in `src/styles/tokens.css`, with a `[data-theme="dark"]`
override block for dark mode (not a naive color inversion). Settings for
blur/glass/animation intensity write directly to these CSS variables at
runtime via `useApplySettings`, so the whole app's "physicality" is
adjustable without touching component code.

## Browser support & offline behavior

Aurora registers a small service worker that caches the app shell so it
keeps working after the first visit even without a network connection. A
web manifest makes it installable on supported mobile/desktop browsers.

## Privacy

There is no backend, no analytics, and no third-party tracking. Everything
you create stays in your browser's local storage on your device.
