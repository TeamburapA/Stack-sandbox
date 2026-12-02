# Stack Sandbox

**Play it:** https://teamburapa.github.io/Stack-sandbox/

A browser-only, bilingual (English / Thai) teaching app for beginners:

- **Part 1 – Inside a server (MVC):** follow one request as an envelope travelling Browser → Controller → Model → Database → View, with the matching code highlighted.
- **Part 2 – When traffic grows:** a live simulation where thousands of requests queue up, slow down and crash a server — then fix it with a Load Balancer, more servers and a Cache.
- **Sandbox:** build any system and throw traffic at it.
- **Coach panel:** pre-written questions and answers for every page, with search. There is no live AI.
- **Light and dark themes.**

No backend: progress, language and theme are stored in the browser (`localStorage`).

UI design (Figma): https://www.figma.com/design/HPJC6CXjVfPpr6YFwPAEh3

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit + UI tests (Vitest)
npm run build    # static site in dist/ (hash routing, works on GitHub Pages)
npm run preview  # serve the built site
```

Every push to `main` is tested, built and published to GitHub Pages by `.github/workflows/deploy.yml`.

## Project structure

```
src/
  engine/     pure TypeScript simulation (queues, timeouts, load balancer, cache, crashes)
  mvc/        MVC step player (logic + UI)
  levels/     level types, objective checker, and level data (data/level1..7.ts)
  board/      React Flow board, run controls, live metrics, server zoom-in
  pages/      Home, Level, Sandbox pages
  shell/      app layout: icon rail, top bar, coach panel slot
  coach/      coach Q&A content per page (coach/data.ts) and search
  theme/      light/dark theme (colour tokens live in styles.css)
  ui/         shared icon set
  i18n/       EN/TH text layer (every string is { en, th })
  progress/   unlock rules and saved progress
```

Design spec: `docs/superpowers/specs/2026-12-02-web-architecture-simulator-design.md` (Thai).

## Adding a level

1. Create `src/levels/data/levelN.ts` exporting an `MvcLevel` (a scenario of steps) or a `LoadLevel` (initial graph, palette, objective, hints). Every text is `{ en, th }`.
2. Add it to `LEVELS` in `src/levels/data/index.ts` and bump `LEVEL_COUNT` in `src/progress/progress.ts`.
3. Add coach questions for it in `src/coach/data.ts` (`levelN`).
4. `npm test`: `content.test.ts` checks every text has both languages and MVC scenarios reach their end. For load levels, add a case to `solvability.test.ts` proving the intended solution passes and the naive one fails.
