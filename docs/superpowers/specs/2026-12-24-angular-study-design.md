# Angular Study — Full-Stack Learning Workspace Design

Date: 2026-12-24
Status: Revised — awaiting approval

## Intent and why

Build a single private GitHub repo where Aslam can learn Angular from scratch with AI help and master one feature at a time. Aslam is new to JS/TypeScript as well as Angular, so lessons must introduce language concepts where they appear instead of assuming prior knowledge.

Each Angular feature is a numbered lesson containing working code, a lesson document, tests, and a route in one learning app. Each verified lesson becomes a commit on `main` and is pushed to `origin/main`.

The repo is a monorepo:

- `frontend/` — Angular 22 learning app (Bun only, no Node/npm).
- `backend/` — ASP.NET Core 11 Web API supporting the data, file, streaming, caching, and session/cookie lessons. Created when the first API lesson starts.

## Goals

- One Angular 22 app in `frontend/` with a numbered folder per lesson.
- Modern Angular only: standalone components, signals, zoneless change detection, Vitest, strict TypeScript, Tailwind CSS v4.
- Bun only for frontend runtime and package management; no Node.js, npm, or global Angular CLI.
- Every lesson has: code folder, `README.md` lesson doc, tests, route, and an entry in the course navigation.
- Documentation systematic enough to study from: root README, roadmap, conventions/template, per-feature README.
- Small, focused lessons demonstrating SOLID, DRY, YAGNI and good Angular architecture where they naturally apply; no speculative abstractions.
- Cover the full requested path: fundamentals, routing, forms, RxJS, HTTP, search/pagination, file upload/download/streaming, caching and browser storage, CSR/SSR/SSG, testing, Tailwind UI/accessibility, performance, architecture, and a capstone.
- First delivery: frontend scaffold + root docs + roadmap + complete Lesson 01, verified and pushed.

## Non-goals

- SSR in the first delivery (deferred to the dedicated rendering lesson), backend in the first delivery (deferred to the first HTTP lesson), database, real authentication/OAuth/JWT, WebSockets/SignalR, payments, CI/CD, deployment, component libraries, state-management libraries.
- Separate mini-app per lesson (rejected in favour of one routed app).
- Teaching or using deprecated Angular APIs.
- Global installs or adding Node.js/npm to the machine.

## Confirmed facts and constraints

- Repo currently contains only `AGENTS.md`, `.opencode/`, git history, and the private `origin` remote. These must be preserved; the repo root stays the place for `AGENTS.md`, `.opencode/`, root README, and `docs/`. The Angular workspace lives in `frontend/`.
- Bun `1.5.0` is installed. `node` and `npm` are not installed.
- Angular docs are v22; Angular CLI `22.3.2` runs via Bun (`bunx --bun @angular/cli`).
- Angular CLI `ng new` options verified from CLI help: `--package-manager=bun`, `--style=tailwind`, `--zoneless`, `--routing`, `--ssr=false`, `--file-name-style-guide=2025`, `--ai-config=none`, `--directory frontend`, `--skip-git`, `--defaults`, `--interactive=false`.
- `--test-runner` is **deprecated** in Angular CLI 22.3.2 ("New projects will only be configured with Vitest in a future version") and its default is already `vitest`, so do **not** pass it; rely on the default and confirm Vitest after scaffolding.
- A dry run of `ng new ... --directory frontend` succeeded and listed only files under `frontend/`.
- `ng new --style=tailwind` generates `.postcssrc.json` and Tailwind CSS setup (Tailwind v4 PostCSS flow per Angular docs). Installed versions must be confirmed as latest Tailwind v4 during setup.
- Angular's docs list Node.js 22.22.3 as a prerequisite. CLI `new --dry-run` and `version` work under Bun, but `serve`, `build`, and `test` must be proven under Bun before documenting them as working. If a command cannot run without Node, stop and ask before introducing Node.
- Bun's `bun run --bun <script>` flag forces Bun's runtime instead of Node for package scripts/binaries; exact working commands will be confirmed during implementation.
- .NET SDK `11.0.101` and ASP.NET Core runtime `11.0.1` are installed. `dotnet new webapi` supports `net11.0` (default), minimal APIs by default, and OpenAPI enabled by default.

## Approaches considered

### Frontend structure

1. **One Angular app with lesson routes (chosen).** Each lesson lives in its own numbered folder, is lazy-loaded by route, and is listed in a small lesson catalog used by both routes and navigation. One `start` command, one shared Tailwind shell, no duplicated config.
2. **Multi-project Angular workspace.** Each lesson is a separate app under `features/NN-name/`, run independently. More isolation, but duplicates config/shell, needs per-app scripts, and makes one consistent learning UI harder. Rejected.
3. **Plain folder of standalone demos.** No shared app shell or navigation. Not really learning an Angular application architecture. Rejected.

### Practice backend

1. **ASP.NET Core Web API in `backend/` (chosen by user).** A real separate backend project in .NET 11, with Angular in `frontend/` calling `/api` through a dev proxy. Can honestly demonstrate pagination, search, upload progress, downloads, HTTP streaming/SSE, cache headers, and HttpOnly session cookies without network flakiness.
2. Tiny Bun mock API in repo. Would work, but user wants ASP.NET Core.
3. Public demo APIs (JSONPlaceholder, DummyJSON, httpbin). Flaky, CORS/rate limits, unreliable uploads/streaming/cookies. Rejected.
4. In-browser mocks only. Cannot honestly teach real upload progress, streaming, cache headers, or cookies. Rejected.

## Design

### Workspace and tooling

- Angular 22 workspace created inside `frontend/` from the repo root with:
  `ng new AngularStudy --directory frontend --skip-git --style=tailwind --routing --ssr=false --zoneless --file-name-style-guide=2025 --ai-config=none --package-manager=bun --defaults --interactive=false`
  (executed through `bunx --bun @angular/cli`).
  - Omit `--test-runner` (deprecated flag; default is Vitest — verify after scaffold).
  - `--ssr=false` keeps the first lessons browser-only **CSR**; SSR is enabled in the rendering lesson with `ng add @angular/ssr`.
- Preserve existing `AGENTS.md` and `.opencode/` at repo root. Replace Angular's boilerplate welcome page with the course shell/home, and replace `frontend/README.md` with a short pointer to the root README/docs.
- Keep npm scripts as standard Angular CLI commands and invoke them through Bun's runtime flag so no Node.js is required. Document only verified commands in the root README. No global packages.
- Commit `frontend/bun.lock`; ignore `frontend/node_modules/`, `frontend/dist/`, and Angular cache via the generated `frontend/.gitignore`.
- Use Angular 22 defaults: standalone components, zoneless, Vitest, strict TypeScript/templates. Tailwind v4 with PostCSS as generated by the CLI's `tailwind` style option.
- Root is not an Angular workspace; each project keeps its own config (`frontend/angular.json`, later `backend/...csproj`).

### Backend (added when Lesson 09 starts)

- Project: `backend/AngularStudy.Api/` targeting `net11.0` with ASP.NET Core minimal APIs and OpenAPI enabled (template defaults). No solution file yet; add a solution/test project when backend logic or tests arrive.
- Dev setup: fixed local HTTP port; Angular `frontend/proxy.conf.json` maps `/api` → the backend (added with Lesson 09). Proxy keeps API calls same-origin in dev, avoids CORS config, and keeps session cookies first-party.
- Data: seeded in-memory lists; no database. Data resets on backend restart (record as a deliberate simplification with a `shortcut:` comment and upgrade path to EF Core/SQLite if persistence becomes a lesson).
- Endpoints are added only when a lesson needs them (health/items → search/pagination → upload/download/streaming → cache headers/session cookies). OpenAPI describes the API.
- Trust boundaries: validate upload size/type, never use client filenames as server paths, set cookies `HttpOnly` and `SameSite=Lax`, and avoid exposing secrets. Demo session/cookie logic is not real authentication (non-goal).
- Backend tests: add an xUnit test project when backend logic becomes non-trivial (search/pagination, upload limits, cache headers, session), run with `dotnet test`. Document API contracts in the relevant lesson README and add `backend/README.md` when created.
- Docs and commands live in root README (`dotnet run --project backend/AngularStudy.Api`) and the relevant lesson README.

### Folder and naming conventions

Every lesson folder under `frontend/src/app/features/` is `NN-kebab-case` (two-digit sequence). Never renumber a delivered lesson. Angular files follow the 2025 style guide: `kebab-case.ts/.html/.css/.spec.ts`, matching `PascalCase` class, no `.component` suffix, selector prefix `app-`. Backend names follow .NET conventions (PascalCase C# types, kebab routes under `/api`).

```
AngularStudy/
├── AGENTS.md                        existing, untouched
├── .opencode/                       existing, untouched
├── README.md                        start here: repo map, commands, course map
├── docs/
│   ├── ROADMAP.md                   lesson order, status
│   ├── CONVENTIONS.md               naming, doc template, code rules
│   └── superpowers/specs/           design/plan documents
├── frontend/                        Angular 22 workspace (first delivery)
│   ├── README.md                    short pointer to root docs
│   ├── angular.json, package.json, bun.lock, tsconfig*.json, .postcssrc.json
│   ├── proxy.conf.json              added at Lesson 09
│   └── src/
│       ├── main.ts, index.html, styles.css
│       └── app/
│           ├── app.ts / app.html / app.css / app.spec.ts
│           ├── app.config.ts
│           ├── app.routes.ts
│           ├── lesson-catalog.ts    delivered lessons only: id/title/summary/loader
│           └── features/
│               ├── 00-home/         dashboard at route '', not a catalog lesson
│               │   ├── home.ts / home.html / home.css / home.spec.ts
│               │   └── README.md
│               └── 01-angular-basics/
│                   ├── angular-basics.ts / .html / .css / .spec.ts
│                   └── README.md    Lesson 01 document
└── backend/                         reserved; created at Lesson 09
    └── AngularStudy.Api/
        ├── AngularStudy.Api.csproj
        ├── Program.cs
        └── ... feature endpoint files added per lesson
```

- `lesson-catalog.ts` is the single source of truth for **delivered** lessons: metadata plus lazy component loaders. Planned lessons live only in `docs/ROADMAP.md` (and root README course map) so the app never shows dead links or needs placeholder loaders.
- `app.routes.ts` maps `''` to `00-home` (not a catalog lesson) and each delivered catalog entry to `/lessons/<folder-name>`, e.g. `/lessons/01-angular-basics`. Shell nav and home render lesson links from the catalog (DRY).
- Every feature folder has a `README.md`; this is the per-feature "subfolder by subfolder" documentation, kept beside its code to avoid duplication.

### Lesson document template

Defined in `docs/CONVENTIONS.md` and followed by every feature README:

1. What you will learn / why it matters
2. Running the lesson (commands, route/URL, backend if needed)
3. Step-by-step code tour with file paths
4. JS/TS notes for everything new in this lesson
5. Angular concepts introduced
6. Try it yourself exercises
7. How this lesson is tested
8. Design notes: SOLID/DRY/YAGNI and choices made
9. Common mistakes / anti-patterns avoided
10. Recap
11. Official docs links and next lesson

For backend-backed lessons, add an "API endpoints used" section summarizing request/response shape and status codes.

The root `README.md` covers prerequisites (Bun, .NET when backend exists), verified commands, repo map, and links to every lesson README and roadmap. `docs/ROADMAP.md` marks lessons Planned / In progress / Done.

### Code and quality rules

- Use only current Angular APIs: standalone components (omit redundant `standalone: true`), `signal`/`computed`, signal `input()`/`output()`/`model()`, `inject()`, built-in control flow (`@if`, `@for` with `track`, `@switch`), native `class`/`style` bindings, Vitest.
- Avoid deprecated/legacy patterns: NgModules for new features, `*ngIf`/`*ngFor`, decorator `@Input`/`@Output`, constructor injection, `NgClass`/`NgStyle`, zone.js, Karma, deprecated CLI flags.
- Apply SOLID/DRY/YAGNI visibly: small focused components, pure functions/helpers only when reused, services only when state/logic is shared, co-located tests, no unused abstractions or placeholder folders.
- Accessibility is part of every UI: semantic HTML, labelled controls, keyboard/focus states with Tailwind.
- Strict TS: avoid `any`; prefer inferred types and narrow interfaces.
- Security at trust boundaries (Angular escaping, upload validation, safe DOM use, HttpOnly cookies, no secrets in browser storage) is taught in the relevant lessons and never cut for brevity.

### Proposed roadmap (tentative; one lesson per session)

| #   | Folder                       | Topic                                                                                                                                                    | Status after this delivery |
| --- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| 00  | `00-home`                    | Course dashboard and navigation (root route, not a catalog lesson)                                                                                       | In this delivery           |
| 01  | `01-angular-basics`          | How Angular boots, components, templates, interpolation, events, first signal                                                                            | In this delivery           |
| 02  | `02-template-control-flow`   | `@if`, `@for` with `track`, `@switch`, class/style bindings                                                                                              | Planned                    |
| 03  | `03-signals-in-depth`        | `signal`, `computed`, `effect`, derived state patterns                                                                                                   | Planned                    |
| 04  | `04-component-communication` | Signal `input`, `output`, `model`, content projection, lifecycle                                                                                         | Planned                    |
| 05  | `05-services-and-di`         | `@Injectable`, `inject()`, providers, injection tokens, shared signal state                                                                              | Planned                    |
| 06  | `06-routing`                 | Nested routes, params, query params, guards, lazy loading, titles                                                                                        | Planned                    |
| 07  | `07-reactive-forms`          | Typed reactive forms, validation, accessible error display                                                                                               | Planned                    |
| 08  | `08-rxjs-essentials`         | Observables, operators, async pipe, `toSignal` interop                                                                                                   | Planned                    |
| 09  | `09-http-client-and-api`     | First backend project + proxy, `HttpClient`, typed API service, interceptors, loading/error states                                                       | Planned                    |
| 10  | `10-search-and-pagination`   | Server-side search, filter, sort, pagination, query params + URL state, debounce, stale-request cancellation                                             | Planned                    |
| 11  | `11-files-and-streaming`     | Upload progress + validation, authenticated download, blob handling, chunked/streaming responses and SSE, cancellation                                   | Planned                    |
| 12  | `12-caching-and-storage`     | HTTP cache headers/ETag, in-memory cache, `localStorage`, `sessionStorage`, cookies + HttpOnly session, IndexedDB, Cache API, expiry/versioning/security | Planned                    |
| 13  | `13-rendering-ssr-ssg`       | CSR vs SSR vs SSG/prerender, hydration, transfer state; `ng add @angular/ssr`, backend fetch from server, Bun runtime check                              | Planned                    |
| 14  | `14-directives-and-pipes`    | Custom attribute directive, pure/custom pipes                                                                                                            | Planned                    |
| 15  | `15-testing`                 | Vitest + TestBed, HTTP testing, TDD workflow, backend endpoint tests with `dotnet test`                                                                  | Planned                    |
| 16  | `16-tailwind-ui-a11y`        | Responsive design, Tailwind v4 theming, accessible components                                                                                            | Planned                    |
| 17  | `17-performance-async-ux`    | `@defer`, lazy loading, image optimization, zoneless change detection                                                                                    | Planned                    |
| 18  | `18-architecture-patterns`   | SOLID/DRY/YAGNI in a feature, smart/presentational split, error handling                                                                                 | Planned                    |
| 19  | `19-pwa-offline`             | Service worker caching, offline behavior, update handling                                                                                                | Planned                    |
| 20  | `20-capstone`                | Small app combining the course                                                                                                                           | Planned                    |

Order and titles can change before a lesson starts; each new lesson is confirmed when its session begins.

### Lesson 01 scope (first delivery)

- Frontend app shell in Tailwind: header/home link to `''`, lesson navigation from catalog, `<router-outlet>`, active link state, responsive layout.
- `00-home`: brief course intro, how to run/test, cards/links for delivered lessons. Planned lessons are documented in `docs/ROADMAP.md`, not listed as dead links in the app.
- `01-angular-basics`: a small interactive counter demo showing app bootstrap, a standalone component, interpolation `{{ }}`, event binding `(click)`, and a `signal` for state with `.set()`. Includes "Add one" and "Reset" buttons. No `computed`, `effect`, control flow, services, or routing inside the lesson itself — those are later lessons.
  - TS notes cover: `signal` type inference, `protected readonly`, methods, `.set(this.count() + 1)` / `.set(0)`, template vs TypeScript.
- Tests: replace boilerplate `app.spec.ts`; add home and lesson specs verifying rendered heading/link and counter increments/resets. A small router-level test verifies `/lessons/01-angular-basics` resolves and renders the lesson.
- No `backend/` folder or `proxy.conf.json` yet.

### Verification before pushing

First delivery (frontend only):

1. Install with Bun only; no npm/Node.
2. Production build passes using the documented Bun command.
3. Non-watch unit tests pass using the documented Bun command; Vitest is the runner.
4. Dev server smoke check under Bun: start server, fetch `/` and `/lessons/01-angular-basics`, confirm HTTP 200 and the Angular app shell, stop server and confirm no process left running. With SSR off, both paths return the same shell over HTTP; actual rendering and route resolution are proven by the Vitest component and router tests, not by `curl`. No browser automation dependency is added.
5. `git status` shows only intended files; `AGENTS.md` and `.opencode/` unchanged; no backend files yet.
6. Commit setup (frontend scaffold, root docs, conventions, roadmap, shell/home) and Lesson 01 separately on `main`, then push to `origin main` only after all checks pass.

Later backend-backed lessons add: `dotnet build`/`dotnet run` verification, backend tests once added, proxy smoke check against the live backend, and confirming no Node/npm usage.

## Decisions made by the assistant (check these when reviewing)

- Monorepo layout: `frontend/` Angular 22 workspace; `backend/` ASP.NET Core 11 Web API added at Lesson 09. Root docs stay at repo root.
- Angular 22 workspace in `frontend/` with Bun runner; tests with Vitest via default (omit deprecated `--test-runner`); SSR off for now; zoneless; Tailwind v4 via CLI.
- Backend: .NET 11 minimal APIs, OpenAPI enabled, in-memory seeded data, dev proxy `/api` to fixed HTTP port, no DB/real auth. xUnit tests added once backend logic is non-trivial.
- New roadmap includes search/pagination, files/streaming, caching/browser storage, SSR/SSG/CSR rendering, PWA/offline, and capstone.
- Lesson catalog drives both routes and nav, and contains delivered lessons only; `docs/ROADMAP.md` is the only place for planned lessons.
- `00-home` lives in `features/00-home/` but is the root route, not a catalog lesson or `/lessons/00-home`.
- Co-located feature READMEs instead of a separate parallel `docs/features` tree.
- Lesson 01 uses a simple signal counter with Add one and Reset, without `computed`/`effect`.
- Browser smoke checking is not added: HTTP 200 + app shell via `curl`, plus Vitest component/router tests, is the verification bar.
- Setup and Lesson 01 are two commits on `main`, pushed after verification.

## What is left to the builder

- Confirm exact Bun invocation for Angular CLI scripts (`bun run --bun ...` or equivalent) with `serve`, `build`, `test` and document only commands that actually work without Node.
- Confirm Vitest is the default test runner after omitting `--test-runner`; confirm generated Tailwind version and config, adjusting to latest Tailwind v4 per Angular guide if needed.
- Confirm non-watch Vitest CLI flag in Angular 22.
- Replace boilerplate template/spec/README, implement shell/home/catalog/Lesson 01 and docs content; keep copy beginner-friendly.
- When Lesson 09 starts: scaffold the .NET 11 Web API in `backend/`, configure fixed HTTP port + `proxy.conf.json`, verify `dotnet build`/`dotnet run` and frontend-to-backend smoke call before building the lesson; add backend README and tests as endpoints grow.
- When Lesson 13 starts: verify SSR builds/serves under Bun before documenting it; if Bun cannot run SSR, stop and ask before adding any runtime dependency.
- Record any non-obvious Bun/Angular/.NET limitation in the root README and a `shortcut:` comment where a deliberate simplification has a known ceiling.
