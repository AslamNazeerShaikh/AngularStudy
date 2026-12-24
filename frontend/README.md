# Angular Study frontend

Angular 22 workspace for the Angular Study course: standalone components, zoneless change detection, Tailwind CSS v4, Vitest, and Bun only.

Run every command from this folder (`frontend/`). Verified commands:

```bash
bun install
bun start
bun run build
bun run test -- --watch=false
```

- `bun install` installs dependencies from `bun.lock`.
- `bun start` serves the app at http://localhost:4200/ in watch mode.
- `bun run build` creates a production build under `dist/AngularStudy/`.
- `bun run test -- --watch=false` runs the Vitest suite once and exits.

Start with the root [README](../README.md), [roadmap](../docs/ROADMAP.md), and [conventions](../docs/CONVENTIONS.md). Each feature folder under `src/app/features/` has its own README; begin with [Home](src/app/features/00-home/README.md).
