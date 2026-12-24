# Conventions

These rules keep the course consistent, modern, and easy to study. They apply to every lesson unless this document changes first.

## Lesson folders and naming

- Each lesson lives in `frontend/src/app/features/NN-kebab-case/` (two-digit sequence, for example `01-angular-basics`).
- Never renumber a delivered lesson folder; routes and docs link to it.
- Follow the Angular 2025 file naming style: `kebab-case.ts`, `.html`, `.css`, `.spec.ts` matching the `PascalCase` class name (`angular-basics.ts` → `AngularBasics`). Do not use a `.component` suffix.
- Selectors use the `app-` prefix (`app-home`, `app-angular-basics`).
- Every feature folder contains its own `README.md` beside the code.
- `00-home` is the exception: it lives in `features/00-home/` and is the root route (`''`), **not** a catalog lesson and not `/lessons/00-home`.

## Catalog and routes

- `frontend/src/app/lesson-catalog.ts` is the single source of truth for **delivered** lessons: `id`, `title`, `summary`, and a lazy `loadComponent` loader.
- Deliver a lesson completely (code, tests, README, route, catalog entry) in one commit before adding it to the catalog.
- Planned lessons appear only in `docs/ROADMAP.md` and the root README. Never add placeholder catalog entries or dead navigation links.
- `app.routes.ts` maps `''` to the lazy `Home` component and maps each catalog entry to `lessons/<id>` with a title (`<lesson title> · Angular Study`) and `data: { lessonId }`. Unknown URLs redirect to `''`.
- The shell navigation and Home page both render from `LESSON_CATALOG`; do not duplicate the lesson list by hand.

## Lesson README template

Each lesson's `README.md` uses these 11 sections, written for a beginner who is new to TypeScript and Angular:

1. **What you will learn / why it matters**
2. **Running the lesson** — commands, route/URL, and backend requirements if any
3. **Step-by-step code tour** — file paths and what each part does
4. **JS/TS notes** — everything new in this lesson
5. **Angular concepts introduced**
6. **Try it yourself exercises**
7. **How this lesson is tested**
8. **Design notes** — SOLID/DRY/YAGNI choices made
9. **Common mistakes / anti-patterns avoided**
10. **Recap**
11. **Official docs links and next lesson**

When a lesson uses the backend, add an **API endpoints used** section summarizing request/response shape and status codes.

## Code rules

- Use current Angular APIs only: standalone components (omit the redundant `standalone: true`), `signal`/`computed`, signal `input()`/`output()`/`model()`, `inject()`, built-in control flow (`@if`, `@for` with `track`, `@switch`), and native `class`/`style` bindings.
- Do not use NgModules for new features, `*ngIf`/`*ngFor`, decorator `@Input`/`@Output`, constructor injection, `NgClass`/`NgStyle`, zone.js, Karma, or deprecated CLI flags.
- TypeScript is strict: avoid `any`, prefer inferred types and narrow interfaces. Templates must pass Angular's strict checks.
- Apply SOLID/DRY/YAGNI visibly: small focused components, pure helpers only when reused, services only when state or logic is shared, and no speculative abstractions or placeholder folders.
- No extra dependencies beyond what `ng new` installed (Angular defaults + Tailwind v4 packages). Do not add Prettier, lint, test, or UI libraries.

## Tests

- Co-locate a `.spec.ts` file beside the component or module under test.
- Tests use Vitest via the Angular unit-test builder (`@angular/build:unit-test`). Run them from `frontend/` with `bun run test -- --watch=false`.
- Test observable behavior: rendered headings and links, router navigation and redirects, and user interactions. Provide `provideRouter([])` in component TestBed setups that use router directives.
- Router tests use `provideRouter(routes)` with `RouterTestingHarness` to verify root, lesson, and wildcard routes.
- Backend logic gets an xUnit project and `dotnet test` once it becomes non-trivial.

## Tailwind and accessibility

- Style with Tailwind CSS v4 utilities in templates; keep component `.css` files empty unless a real need appears. Only minimal global CSS belongs in `src/styles.css`, which keeps `@import 'tailwindcss';`.
- Use semantic HTML and native controls first. Label navigation and controls (`aria-label`, heading associations), provide a skip link to `#main-content`, and ensure visible keyboard focus with `focus-visible` utilities.
- Keep layouts responsive, text readable, and color contrast sufficient. Do not remove focus outlines without a visible replacement.
- Verify Tailwind actually compiled: a production build's CSS bundle must contain used utility rules such as `.bg-slate-50`.

## Verification and commit workflow

- Bun is the only frontend runtime and package manager: no Node.js, npm, or global installs. Run scripts from `frontend/` with Bun (`bun run ...`). If Bun cannot run a required command, stop and report before adding another runtime.
- Document only commands that were actually run and verified under Bun.
- Before each lesson commit, run the full suite (`bun run test -- --watch=false`), production build (`bun run build`) and check compiled Tailwind CSS, then smoke-check the dev server (`bun start`, `curl` the routes, stop the server and confirm no process remains).
- Check `git status --short`: commit only intended lesson and doc files; keep `AGENTS.md` and `.opencode/` untouched; never create backend files before Lesson 09.
- Deliver one lesson per verified commit on `main`. Push only after the lesson and final verification pass. Update `docs/ROADMAP.md` status and link the new lesson README in the root README when a lesson is delivered.
