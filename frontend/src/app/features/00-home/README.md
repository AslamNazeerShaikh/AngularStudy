# Home

`00-home` is the course dashboard at the root route (`''` → `/`). It is **not** a catalog lesson: it is never added to `LESSON_CATALOG` and has no `/lessons/00-home` route.

## Files

- `home.ts` — standalone `Home` component (selector `app-home`, imports `RouterLink`).
- `home.html` — hero, delivered-lesson cards, and quick-start commands.
- `home.css` — intentionally empty; styling uses Tailwind utilities in the template.
- `home.spec.ts` — Vitest tests for the heading and delivered-lesson links.

## How it works

- `Home` exposes `protected readonly lessons = LESSON_CATALOG;` from `frontend/src/app/lesson-catalog.ts`.
- The "Delivered lessons" section loops over the catalog with `@for (lesson of lessons; track lesson.id)` and renders a `routerLink` card for each delivered lesson.
- While the catalog is empty, the page still renders the hero and quick start without errors. New delivered lessons appear here automatically when added to the catalog.
- The shell navigation in `app.html` is driven by the same catalog, so routes, header links, and cards stay in sync.

## Related docs

- [Root README](../../../../../README.md)
- [Roadmap](../../../../../docs/ROADMAP.md)
- [Conventions](../../../../../docs/CONVENTIONS.md)
- [Lesson catalog](../../lesson-catalog.ts)
