# Random Pie

A spinning wheel app for random draws. Add options, spin the wheel, get a random result.

## Features

- SVG spinning wheel with smooth CSS animation
- Add, edit, and delete options (2–30)
- Save multiple wheel configurations and switch between them
- All data persisted in browser (IndexedDB) — no server required

## Tech Stack

- [Next.js 16](https://nextjs.org) + React 19 + TypeScript
- [Tailwind CSS 4](https://tailwindcss.com)
- [Dexie](https://dexie.org) (IndexedDB wrapper)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command           | Description              |
|-------------------|--------------------------|
| `npm run dev`     | Start dev server         |
| `npm run build`   | Production build         |
| `npm run start`   | Start production server  |
| `npm run lint`    | Run ESLint               |

## Project Structure

```
app/
  page.tsx                 — Main page
  layout.tsx               — Root layout
  globals.css              — Global styles + animations
components/
  Wheel.tsx                — SVG spinning wheel
  OptionEditor.tsx         — Option CRUD with auto-save
  ConfigManager.tsx        — Configuration picker
  ResultModal.tsx          — Winner popup
lib/
  db.ts                    — Dexie database schema & CRUD
  utils.ts                 — Color palette
```

## Deploy

Deploy to [Vercel](https://vercel.com):

```bash
npx vercel
```
