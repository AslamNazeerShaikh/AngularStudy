# Angular Study First Delivery Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. After each task, run the review gate from that skill (fresh reviewer, fixes until clean) before starting the next task. Load `test-driven-development` before any code, `receiving-code-review` before applying review feedback, `verification-before-completion` before claiming completion/pushing, and `requesting-code-review` plus `ponytail-review` for review gates.

**Goal:** Deliver the approved first milestone: `frontend/` Angular 22 workspace with course shell, root learning docs/roadmap/conventions, and Lesson 01 (`01-angular-basics`) with tests, verified under Bun only.

**Architecture:** One Angular 22 standalone, zoneless app in `frontend/` with Tailwind v4 and Vitest. Routes and nav are driven by a delivered-lessons-only catalog. Home and Lesson 01 live under `src/app/features/NN-kebab-name/` with co-located tests and README. Root repo keeps `AGENTS.md`, `.opencode/`, docs, and will later host `backend/`.

**Tech Stack:** Angular 22.3, Angular CLI 22.3.2 via Bun 1.5.0, Tailwind CSS v4 (CLI `--style=tailwind`), Vitest (CLI default), TypeScript strict, zoneless, standalone components.

**Spec:** `docs/superpowers/specs/2026-12-24-angular-study-design.md`

## Global Constraints

- Work only in `/Users/aslamshaikh/Projects/AngularStudy`; never install global packages; never use Node/npm; never modify `AGENTS.md` or `.opencode/`; never create `backend/` or `proxy.conf.json` in this delivery.
- Frontend workspace path is `frontend/`; all Angular commands run from `frontend/`.
- Scaffold command (from repo root, omit `--test-runner` because the flag is deprecated and Vitest is the default):
  `bunx --bun @angular/cli new AngularStudy --directory frontend --skip-git --style=tailwind --routing --ssr=false --zoneless --file-name-style-guide=2025 --ai-config=none --package-manager=bun --defaults --interactive=false`
- Use only current Angular APIs: standalone components (omit `standalone: true`), signals, built-in control flow (`@if`/`@for`), built-in `class`/`style` bindings. No NgModules, `*ngIf`/`*ngFor`, decorator inputs/outputs, `NgClass`/`NgStyle`, zone.js, Karma, or deprecated flags.
- Lesson folders: `frontend/src/app/features/NN-kebab-name/`. Angular file naming per 2025 style guide: `kebab-case.ts/.html/.css/.spec.ts` matching `PascalCase` class, selector prefix `app-`.
- Delivered-only lesson catalog. Planned lessons appear only in `docs/ROADMAP.md` / root README. `00-home` is the root route, not a catalog lesson.
- Accessibility: semantic HTML, native controls, labelled nav, skip link, visible focus rings.
- No extra dependencies beyond what `ng new` installs (Tailwind v4 packages + Angular defaults). Do not add Prettier/lint/test/UI libraries.
- Two commits on `main`: Task 1 setup commit, Task 2 Lesson 01 commit. Push only after Task 2 and final verification pass. No push between tasks.
- Record exact working Bun commands after verifying; never document an unverified command. If Bun-only execution fails, stop and report before adding Node or another runtime.

## Review Focus

- **Direct deep link/reload `/lessons/01-angular-basics`:** dev server must serve the app shell with HTTP 200 and router tests must resolve the lazy lesson route to the rendered counter. Covered in Task 2 (`app.routes.spec.ts` + dev-server smoke check).
- **Unknown URL:** navigating to an unknown path must redirect to home, not show a blank outlet. Covered in Task 1 (`app.routes.spec.ts`).
- **Repeated clicks and reset:** Add one twice yields 2; Reset after an increment yields 0. Covered in Task 2 (`angular-basics.spec.ts`).
- **Tailwind actually compiled:** building must emit a CSS bundle containing used utility classes (for example `.bg-slate-50`), not just classes in templates. Covered in Task 1 build verification.
- **Empty catalog before Lesson 01 exists:** shell and home must render without errors while `LESSON_CATALOG` is empty. Covered in Task 1 (`app.spec.ts`, `home.spec.ts`) and Task 2 keeps the dynamic assertions passing when the catalog has one entry.

---

### Task 1: Frontend scaffold, docs, shell, home (setup commit)

**Files:**

- Create (generated): `frontend/` Angular workspace (`angular.json`, `package.json`, `bun.lock`, `tsconfig*.json`, `.postcssrc.json`, `src/`, `public/`, etc.)
- Modify: `frontend/README.md`, `frontend/src/index.html`, `frontend/src/styles.css`, `frontend/src/app/app.ts`, `app.html`, `app.css`, `app.spec.ts`, `app.routes.ts`
- Create: `frontend/src/app/lesson-catalog.ts`, `frontend/src/app/app.routes.spec.ts`
- Create: `frontend/src/app/features/00-home/home.ts`, `home.html`, `home.css`, `home.spec.ts`, `README.md`
- Create: root `README.md`, `docs/ROADMAP.md`, `docs/CONVENTIONS.md`

**Interfaces:**

- Consumes: generated Angular CLI workspace.
- Produces (`frontend/src/app/lesson-catalog.ts`):
  ```ts
  import { Type } from "@angular/core";

  export interface LessonSummary {
    readonly id: string;
    readonly title: string;
    readonly summary: string;
    readonly loadComponent: () => Promise<Type<unknown>>;
  }

  export const LESSON_CATALOG: readonly LessonSummary[] = [];
  ```
- Produces routes: `''` → lazy `Home` (title `'Angular Study'`), one lazy route per `LESSON_CATALOG` entry at `lessons/${lesson.id}` (title `` `${lesson.title} · Angular Study` ``, `data: { lessonId: lesson.id }`), and `'**'` redirect to `''`.
- Produces `App` (selector `app-root`): imports `RouterLink`, `RouterLinkActive`, `RouterOutlet`; `protected readonly lessons = LESSON_CATALOG;` with separate generated-style `app.html`/`app.css`.
- Produces `Home` (selector `app-home`, file `home.ts`, class `Home`): imports `RouterLink`; `protected readonly lessons = LESSON_CATALOG;`.

- [ ] **Step 1: Scaffold the workspace and verify generated setup**

Run from repo root:

```bash
bunx --bun @angular/cli new AngularStudy --directory frontend --skip-git --style=tailwind --routing --ssr=false --zoneless --file-name-style-guide=2025 --ai-config=none --package-manager=bun --defaults --interactive=false
```

Expected: files only under `frontend/`, `bun.lock` present, no nested `.git`, no npm usage. Inspect `frontend/package.json`, `frontend/angular.json`, `frontend/.postcssrc.json`, `frontend/src/styles.css`: confirm Vitest is the test runner (`@angular/build:unit-test` or equivalent), `tailwindcss` v4.x + `@tailwindcss/postcss` installed, `.postcssrc.json` has `@tailwindcss/postcss`, `styles.css` imports `tailwindcss`. Confirm `app.config.ts` has zoneless + router providers and generated spec shows the exact Vitest globals/import style to reuse. If Tailwind is not v4 or not wired, configure per Angular's Tailwind guide using Bun before continuing.

- [ ] **Step 2: Write failing shell/home/route tests**

Replace `app.spec.ts` with assertions: creates app; renders brand link text `Angular Study` with `href="/"`; renders skip link `Skip to content` targeting `#main-content`; `<main id="main-content">` exists; nav has `LESSON_CATALOG.length` links whose `href` starts with `/lessons/` (0 while catalog is empty). Provide `provideRouter([])` in TestBed.

Create `home.spec.ts` with assertions: renders `h1` text `Learn Angular, one feature at a time`; renders `LESSON_CATALOG.length` lesson links with `href` starting `/lessons/`. Provide `provideRouter([])`.

Create `app.routes.spec.ts` using `provideRouter(routes)` + `RouterTestingHarness`:

```ts
it("renders home at the root route", async () => {
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl("/");
  expect(harness.routeNativeElement?.textContent).toContain(
    "Learn Angular, one feature at a time",
  );
});

it("redirects unknown URLs to home", async () => {
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl("/not-a-real-page");
  expect(harness.routeNativeElement?.textContent).toContain(
    "Learn Angular, one feature at a time",
  );
});
```

Match the generated spec's `describe`/`it`/`expect` import style.

- [ ] **Step 3: Run tests and verify they fail**

Run from `frontend/`: `bun run test -- --watch=false`. Expected: FAIL because shell/home content, `lesson-catalog.ts`, `Home`, and routes do not exist yet. Confirm the command runs under Bun without Node; if argument forwarding is wrong, find and record the working non-watch invocation.

- [ ] **Step 4: Implement catalog, routes, shell, home**

Write `lesson-catalog.ts` exactly as the Interfaces block (empty catalog for now).

Write `app.routes.ts` with `''`, catalog lesson routes, and wildcard redirect. Update `app.ts`/`app.html`/`app.css`:

- Shell uses Tailwind utilities only, responsive layout, `min-h-screen bg-slate-50 text-slate-900`.
- Skip link `<a href="#main-content" class="sr-only focus:not-sr-only ...">Skip to content</a>` as first focusable element.
- Header with brand `Angular Study` (`routerLink="/"`), `<nav aria-label="Lessons">` with Home link (`routerLink="/"`, `routerLinkActive`, exact) and `@for (lesson of lessons; track lesson.id)` links to `['/lessons', lesson.id]` labelled `{{ lesson.title }}`, active styling + `ariaCurrentWhenActive="page"`, visible `focus-visible` rings.
- `<main id="main-content">` wrapping `<router-outlet />`.

Create `features/00-home/home.ts` as in Interfaces; `home.html` with:

- Hero `h1` exactly `Learn Angular, one feature at a time`, beginner-friendly short intro, link/text pointing to `docs/ROADMAP.md` and `docs/CONVENTIONS.md` (plain text paths are fine).
- Section heading `Delivered lessons`; `@for (lesson of lessons; track lesson.id)` renders a card link `[routerLink]="['/lessons', lesson.id]"` containing `{{ lesson.title }}` and `{{ lesson.summary }}`; no `@empty` copy required.
- Static quick-start block showing verified commands from Step 8 (update after verification).
- `home.css` empty (Tailwind only). Use accessible cards/links with focus rings.

Update `src/index.html` title to `Angular Study`; keep `<app-root>`. Keep Tailwind import in `src/styles.css`; add only minimal global CSS if needed.

Replace `frontend/README.md` with a short pointer to `../README.md`, `../docs/ROADMAP.md`, `../docs/CONVENTIONS.md` and note commands run from `frontend/`.

- [ ] **Step 5: Write root docs**

Create `README.md` (repo root): what the repo is, `frontend/` now / `backend/` reserved for Lesson 09, prerequisites (Bun; .NET only when backend arrives), verified commands from `frontend/` (install/start/build/single test run), repo map, links to `docs/ROADMAP.md`, `docs/CONVENTIONS.md`, feature READMEs (at this task, only Home; Lesson 01 listed as in progress).

Create `docs/CONVENTIONS.md`: lesson folder/naming rules, delivered-only catalog rule, `00-home` exception, lesson README template (11 sections from spec + API section when backend exists), code rules/deprecated ban, test co-location, Tailwind/accessibility expectations, commit/verification workflow, Bun-only constraint.

Create `docs/ROADMAP.md`: full 00–20 roadmap table from the spec; statuses `In progress` for `00-home` and `01-angular-basics` at this commit, `Planned` for 02–20; link each delivered lesson README once it exists.

Create `features/00-home/README.md`: explains home is the root route, not a catalog lesson, renders delivered lessons from `lesson-catalog.ts`, links to root docs/conventions.

- [ ] **Step 6: Run tests and build**

From `frontend/`:

```bash
bun run test -- --watch=false
bun run build
```

Expected: all tests PASS; production build succeeds. Confirm compiled CSS includes Tailwind utilities: locate CSS under `frontend/dist/` and grep for `bg-slate-50` (must find the generated rule). If not, fix Tailwind config/import before continuing.

- [ ] **Step 7: Dev server smoke check under Bun**

Start dev server from `frontend/` on port 4200 (e.g. `bun start`; use verified Bun command). Fetch `http://localhost:4200/` with `curl`; expect HTTP 200 and HTML containing `<app-root>`. Stop the server (kill process/process group) and confirm no listener/process remains. Record exact working commands in `README.md` and `home.html` quick-start.

- [ ] **Step 8: Verify and commit setup**

Run `git status --short`; ensure `AGENTS.md` and `.opencode/` unchanged and no `backend/` created. Commit only intended paths, e.g.:

```bash
git add frontend README.md docs/ROADMAP.md docs/CONVENTIONS.md
git commit -m "feat: scaffold Angular study workspace and course shell"
```

Do not push yet. Report exact verification outputs to the controller/reviewer.

**Review gate:** fresh reviewer loads `requesting-code-review` and `ponytail-review`, checks spec compliance, tests, Tailwind output, accessibility, Bun-only evidence, and docs accuracy; loops with implementer until clean.

---

### Task 2: Lesson 01 — Angular Basics (lesson commit)

**Files:**

- Create: `frontend/src/app/features/01-angular-basics/angular-basics.ts`, `.html`, `.css`, `.spec.ts`, `README.md`
- Modify: `frontend/src/app/lesson-catalog.ts`, `frontend/src/app/features/00-home/home.spec.ts`, `frontend/src/app/app.routes.spec.ts`, `frontend/src/app/app.spec.ts` (only if explicit nav assertion is added), root `README.md`, `docs/ROADMAP.md`

**Interfaces:**

- Consumes: `LessonSummary`, `LESSON_CATALOG` from Task 1; routes shell/home.
- Produces catalog entry:
  ```ts
  {
    id: '01-angular-basics',
    title: 'Angular Basics',
    summary: 'Bootstrapping, components, templates, and your first signal.',
    loadComponent: () =>
      import('./features/01-angular-basics/angular-basics').then(
        (module) => module.AngularBasics,
      ),
  }
  ```
- Produces `AngularBasics` (selector `app-angular-basics`, file `angular-basics.ts`):
  ```ts
  import { Component, signal } from "@angular/core";

  @Component({
    selector: "app-angular-basics",
    templateUrl: "./angular-basics.html",
    styleUrl: "./angular-basics.css",
  })
  export class AngularBasics {
    protected readonly count = signal(0);

    protected increment(): void {
      this.count.set(this.count() + 1);
    }

    protected reset(): void {
      this.count.set(0);
    }
  }
  ```
- Produces template contract: `h1` text `Angular Basics`; count element `data-testid="count"` whose trimmed text is `{{ count() }}`; native buttons with accessible names exactly `Add one` and `Reset`, `type="button"`, wired to `increment()`/`reset()`. Tailwind-only styling with accessible live region for count and focus rings.

- [ ] **Step 1: Write failing Lesson 01 tests**

Create `angular-basics.spec.ts` (match generated Vitest style):

```ts
function button(
  fixture: ComponentFixture<AngularBasics>,
  label: string,
): HTMLButtonElement {
  const match = Array.from(
    fixture.nativeElement.querySelectorAll(
      "button",
    ) as NodeListOf<HTMLButtonElement>,
  ).find((candidate) => candidate.textContent?.trim() === label);
  if (!match) throw new Error(`Button not found: ${label}`);
  return match;
}

// beforeEach: TestBed.configureTestingModule({ imports: [AngularBasics] }); fixture = TestBed.createComponent(AngularBasics); fixture.detectChanges();

it("renders the heading and initial count", () => {
  expect(fixture.nativeElement.querySelector("h1")?.textContent).toContain(
    "Angular Basics",
  );
  expect(
    fixture.nativeElement
      .querySelector('[data-testid="count"]')
      ?.textContent?.trim(),
  ).toBe("0");
});

it("increments after clicking Add one twice", () => {
  button(fixture, "Add one").click();
  fixture.detectChanges();
  button(fixture, "Add one").click();
  fixture.detectChanges();
  expect(
    fixture.nativeElement
      .querySelector('[data-testid="count"]')
      ?.textContent?.trim(),
  ).toBe("2");
});

it("resets to zero after an increment", () => {
  button(fixture, "Add one").click();
  fixture.detectChanges();
  button(fixture, "Reset").click();
  fixture.detectChanges();
  expect(
    fixture.nativeElement
      .querySelector('[data-testid="count"]')
      ?.textContent?.trim(),
  ).toBe("0");
});
```

Extend `home.spec.ts`: lesson link `/lessons/01-angular-basics` exists, text contains `Angular Basics` and its summary, and total lesson links equal `LESSON_CATALOG.length` (now 1). Extend `app.spec.ts` (or route test) to assert nav has link `/lessons/01-angular-basics` labelled `Angular Basics`. Extend `app.routes.spec.ts`:

```ts
it("renders Lesson 01 at /lessons/01-angular-basics", async () => {
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl("/lessons/01-angular-basics");
  expect(harness.routeNativeElement?.textContent).toContain("Angular Basics");
  expect(
    harness.routeNativeElement
      ?.querySelector('[data-testid="count"]')
      ?.textContent?.trim(),
  ).toBe("0");
});
```

- [ ] **Step 2: Run tests and verify they fail**

From `frontend/`: `bun run test -- --watch=false`. Expected: FAIL (missing `angular-basics` module, catalog/home/nav/route assertions).

- [ ] **Step 3: Implement catalog entry and lesson component**

Add the exact catalog entry above. Create `angular-basics.ts` exactly as Interfaces (no extra state/methods). Create `angular-basics.html`:

- Semantic `<section>` with badge `Lesson 01`, `h1` `Angular Basics`, short beginner intro.
- Demo panel: count wrapper with `aria-live="polite"` containing `<span data-testid="count">{{ count() }}</span>`; `<button type="button" (click)="increment()">Add one</button>`; `<button type="button" (click)="reset()">Reset</button>`.
- Tailwind classes only; responsive, clear focus-visible states, native buttons. Empty `angular-basics.css`.

- [ ] **Step 4: Write lesson documentation and update course docs**

Create `features/01-angular-basics/README.md` following the 11-section template in `docs/CONVENTIONS.md`: what/why, run command + URL `http://localhost:4200/lessons/01-angular-basics`, file-by-file tour, JS/TS notes (template strings, `signal`, `protected readonly`, `.set`, method types, template vs class), Angular concepts (bootstrap via `main.ts`/`app.config.ts`, standalone component, interpolation `{{ }}`, event binding `(click)`), 3–4 try-it exercises, how tests prove behavior, SOLID/DRY/YAGNI design notes, common mistakes/anti-patterns, recap, docs links (`https://angular.dev/guide/components`, `https://angular.dev/guide/templates`, `https://angular.dev/guide/signals`) and next lesson (`02-template-control-flow`).

Update root `README.md`: add delivered Lesson 01 README link and mark it delivered/current. Update `docs/ROADMAP.md`: mark `00-home` and `01-angular-basics` `Done`.

- [ ] **Step 5: Run tests, build, and dev-server smoke check**

From `frontend/`:

```bash
bun run test -- --watch=false
bun run build
```

Expected: all tests PASS, build succeeds. Start dev server under Bun, curl `http://localhost:4200/` and `http://localhost:4200/lessons/01-angular-basics`; both HTTP 200 with app shell HTML. Stop server; confirm no leftover process/listener.

- [ ] **Step 6: Verify and commit Lesson 01**

Check `git status --short`; `AGENTS.md`/`.opencode/` untouched, no `backend/`, no stray temp files. Commit:

```bash
git add frontend/src/app/lesson-catalog.ts frontend/src/app/features/01-angular-basics frontend/src/app/features/00-home/home.spec.ts frontend/src/app/app.routes.spec.ts frontend/src/app/app.spec.ts README.md docs/ROADMAP.md
git commit -m "feat(lesson-01): add Angular basics lesson"
```

(Include only files actually changed.) Do not push until the whole-delivery review and final verification pass.

**Review gate:** fresh reviewer loads `requesting-code-review` and `ponytail-review`, checks Lesson 01 scope matches spec (no premature `computed`/`effect`/control flow/service/routing), tests, accessibility, docs accuracy/beginner clarity, and no dead links. Loop fixes until clean.

---

### Final delivery gate (after Task 2 review is clean)

- [ ] Run full verification from `frontend/`: non-watch tests, production build, dev-server smoke fetch of `/` and `/lessons/01-angular-basics`, stop server, confirm no leftover process. Confirm `git status` clean except expected commits, `AGENTS.md`/`.opencode/` unchanged, no `backend/`.
- [ ] Dispatch a fresh whole-delivery reviewer (`requesting-code-review` + `ponytail-review`) against the spec and both commits; fix any findings and re-verify.
- [ ] Only after reviewer approval: `git push origin main`; report commit hashes, verified command outputs, and any remaining risks/shortcuts.
