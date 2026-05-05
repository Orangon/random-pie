<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Random Pie — Spinning Wheel App

## Tech Stack

- **Next.js 16** + **React 19** + **TypeScript** (strict mode)
- **Tailwind CSS 4** — uses `@import "tailwindcss"` syntax (NOT the old `@tailwind base/components/utilities`)
- **Dexie** (IndexedDB wrapper) — all data is client-side only, no server database
- **ESLint** — flat config in `eslint.config.mjs`, uses `eslint-config-next`

## Commands

```bash
npm run dev       # Dev server at http://localhost:3000
npm run build     # Production build (runs typecheck + lint implicitly)
npm run lint      # ESLint only
```

There is **no dedicated typecheck script**. Run `npx tsc --noEmit` to type-check manually.

## Architecture

```
app/page.tsx              — Main page, owns global state (options, activeConfigId, winner, spinning)
components/Wheel.tsx      — SVG spinning wheel with CSS animation
components/OptionEditor.tsx — CRUD for options, auto-saves to DB (debounced 500ms)
components/ConfigManager.tsx — Config dropdown + Save As / Delete buttons
components/ResultModal.tsx — Winner popup
lib/db.ts                 — Dexie DB schema + all CRUD functions
lib/utils.ts              — Color palette (30 hardcoded pastel colors)
```

**Data model:** `configurations` table stores each config as `{ id, name, options: DrawOption[], createdAt, updatedAt }`. Options are embedded as JSON, not a separate relation. The old `options` table exists from v1 schema but is no longer used for reads.

## Key Patterns

- **All components are `"use client"`** — this is a fully client-side app
- **Auto-save:** OptionEditor debounces writes to IndexedDB on every edit. Do NOT add manual save buttons for options.
- **Config switching:** When `activeConfigId` changes, OptionEditor uses a `skipNextAutoSave` ref to avoid writing stale data back to the old config. Preserve this guard if refactoring.
- **ID generation:** Option IDs use `Date.now()`, not DB auto-increment. This is intentional since options live inside the config JSON blob.
- **Migration:** `migrateIfNeeded()` in `lib/db.ts` converts v1 `options` table data into a "Default" config on first v2 load. It seeds 2 default options if the DB is empty.
- **Path alias:** `@/*` maps to project root (e.g., `@/lib/db`, `@/components/Wheel`)

## Constraints

- Min 2 options, max 30 options (enforced in UI and DB layer)
- Wheel colors come from a fixed 30-color palette in `lib/utils.ts` — colors wrap with modulo
- No test framework is installed — verify changes by running `npm run build` and manual testing
- No CI/CD configured yet
