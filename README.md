# Angular Study

A private learning workspace for studying modern Angular from scratch, one feature at a time. Each lesson lives in the same Angular app at its own numbered folder and route, with working code, tests, and a beginner-friendly README.

## What is here now

- `frontend/` — Angular 22 learning app (standalone components, zoneless, Tailwind CSS v4, Vitest, Bun only). The course shell, Home page, and Lessons 01 and 02 are in place.
- `backend/` — reserved for Lesson 09 (ASP.NET Core 11 Web API). Not created yet, and no `proxy.conf.json` exists yet.

## Prerequisites

- [Bun](https://bun.sh/) 1.5 (the only runtime and package manager used for the frontend; Node.js and npm are not required).
- .NET SDK 11 is needed later, only when the backend arrives with Lesson 09.

## Run the frontend

Run these verified commands from `frontend/`:

```bash
bun install                                 # install dependencies from bun.lock
bun start                                   # dev server at http://localhost:4200/
bun run build                               # production build in dist/AngularStudy/
bun run test -- --watch=false               # unit tests once
```

No global Angular CLI install is needed; the workspace scripts run the local CLI through Bun.

## Repository map

```
AngularStudy/
├── AGENTS.md                          agent instructions (existing, untouched)
├── .opencode/                         tooling config (existing, untouched)
├── README.md                          start here: overview, commands, repo map
├── docs/
│   ├── ROADMAP.md                     lesson order and status
│   ├── CONVENTIONS.md                 naming, lesson template, code and test rules
│   └── superpowers/                   design and plan documents
└── frontend/                          Angular 22 workspace
    ├── README.md                      frontend quick reference
    ├── angular.json, package.json, bun.lock, tsconfig*.json, .postcssrc.json
    └── src/
        ├── index.html, main.ts, styles.css
        └── app/
            ├── app.ts / app.html / app.css / app.spec.ts   shell and navigation
            ├── app.config.ts, app.routes.ts
            ├── app.routes.spec.ts
            ├── lesson-catalog.ts     delivered lessons only
            └── features/
                ├── 00-home/          course home at the root route
                ├── 01-angular-basics/ Lesson 01 at /lessons/01-angular-basics
                └── 02-template-control-flow/ Lesson 02 at /lessons/02-template-control-flow
```

## Course docs

- [Roadmap](docs/ROADMAP.md) — planned lessons 00–20 and their status.
- [Conventions](docs/CONVENTIONS.md) — folder naming, lesson README template, modern Angular rules, testing, accessibility, and commit workflow.

Feature READMEs:

- [Home](frontend/src/app/features/00-home/README.md) — root route, not a catalog lesson.
- [Lesson 01: Angular Basics](frontend/src/app/features/01-angular-basics/README.md) — delivered.
- [Lesson 02: Template Control Flow](frontend/src/app/features/02-template-control-flow/README.md) — delivered; current lesson at `/lessons/02-template-control-flow`.

The in-app lesson list comes from `frontend/src/app/lesson-catalog.ts` and contains only delivered lessons. Planned lessons are listed only in [docs/ROADMAP.md](docs/ROADMAP.md) so the app never links to missing pages.
