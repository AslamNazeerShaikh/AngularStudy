# Lesson 01: Angular Basics

## 1. What you will learn / why it matters

In this lesson you will see the smallest useful Angular feature: a counter that adds one or resets to zero. Along the way you will learn:

- How an Angular app starts in the browser.
- What a standalone component is and how its TypeScript class and HTML template work together.
- How interpolation `{{ }}` displays data and event binding `(click)` responds to the user.
- How a `signal` holds state and how `.set(...)` updates it.

Every later lesson builds on these ideas. Once you can read this component, you can read any component in the course.

## 2. Running the lesson

Run these commands from the `frontend/` folder:

```bash
bun install                                 # install dependencies from bun.lock
bun start                                   # dev server at http://localhost:4200/
bun run test -- --watch=false               # unit tests once
```

Open **http://localhost:4200/lessons/01-angular-basics** in your browser. You can also reach it by clicking **Angular Basics** in the top navigation or the lesson card on the Home page.

This lesson has no backend requirements.

## 3. Step-by-step code tour

Start at the files that boot the app, then follow the route to the lesson.

- `frontend/src/main.ts` — the entry point. `bootstrapApplication(App, appConfig)` starts the root component and shows an error if startup fails.
- `frontend/src/app/app.config.ts` — app-wide setup. It provides global error listeners and the router with the app's `routes`.
- `frontend/src/app/app.ts` and `app.html` — the shell. It renders the header, the `Lessons` navigation, a skip link, and a `<router-outlet />` where the current page appears. The navigation links come from `LESSON_CATALOG`.
- `frontend/src/app/lesson-catalog.ts` — the single list of delivered lessons. The Lesson 01 entry holds `id`, `title`, `summary`, and a lazy `loadComponent` function that imports `AngularBasics` only when the route is visited.
- `frontend/src/app/app.routes.ts` — maps `''` to Home, builds one route per catalog entry (`lessons/01-angular-basics`), and redirects unknown URLs back to Home.
- `frontend/src/app/features/01-angular-basics/angular-basics.ts` — the lesson class. It declares `count = signal(0)` and two methods, `increment()` and `reset()`, that update the signal.
- `frontend/src/app/features/01-angular-basics/angular-basics.html` — the template. It shows the `Lesson 01` badge, the `Angular Basics` heading, the counter inside an `aria-live="polite"` region, and two native buttons wired with `(click)`.
- `frontend/src/app/features/01-angular-basics/angular-basics.css` — intentionally empty. All styling uses Tailwind utility classes in the template.
- `frontend/src/app/features/01-angular-basics/angular-basics.spec.ts` — tests that render the component and click its buttons.

## 4. JS/TS notes

Everything new in TypeScript or JavaScript for this lesson:

- **Signals (`signal(0)`)** — `signal(0)` creates a writable signal whose value starts at `0`. TypeScript infers its type from the initial value, so you do not need to write `signal<number>(0)`. Read the current value by calling it: `this.count()`. Change it with `.set(...)`: `.set(this.count() + 1)` reads the current value and stores the next one, while `.set(0)` resets it.
- **`protected readonly`** — `protected` means the property is visible to the component's template and subclasses, but not to unrelated code that uses the component. `readonly` means the reference cannot be replaced (`this.count = ...` is a compile error); the signal's value still changes through `.set(...)`.
- **Method return types** — `increment(): void` and `reset(): void` declare that these methods perform an action and return nothing. Explicit `void` makes the intent clear and lets TypeScript catch accidental return values.
- **Template vs. class** — the `.ts` class holds state (`count`) and behavior (`increment`, `reset`). The `.html` template describes what the user sees and which methods to call. Angular compiles the template with strict type checking, so a typo such as `countt()` fails the build.
- **Template strings (template literals)** — backtick strings with `${...}` placeholders appear in the surrounding code. In `app.routes.ts`, `` `lessons/${lesson.id}` `` builds the path and `` `${lesson.title} · Angular Study` `` builds the page title. In `angular-basics.spec.ts`, `` `Button not found: ${label}` `` builds an error message. They let you embed values in text without `+` concatenation.

## 5. Angular concepts introduced

- **Bootstrapping via `main.ts` and `app.config.ts`** — `bootstrapApplication(App, appConfig)` mounts the root standalone component. `App` is configured in `app.config.ts`, which supplies app-wide providers such as `provideRouter(routes)` and the global error listeners. There is no `NgModule`.
- **Standalone component** — `@Component` describes the selector (`app-angular-basics`), the template file (`templateUrl`), and the style file (`styleUrl`). Standalone is the default in modern Angular, so `standalone: true` is omitted.
- **Interpolation `{{ }}`** — `{{ count() }}` evaluates an expression and renders it as text. When the signal changes, Angular updates the rendered value automatically.
- **Event binding `(click)`** — `(click)="increment()"` listens for a DOM click event on a native `<button>` and runs the class method. `type="button"` keeps a non-submit button from acting as a submit button if it is ever placed inside a form.
- **Lazy route loading** — the catalog's `loadComponent` imports `AngularBasics` when the user visits `/lessons/01-angular-basics`. The router itself is covered in Lesson 06; here it is just the path that opens this page.

## 6. Try it yourself exercises

1. **Start at five** — Change `signal(0)` to `signal(5)` in `angular-basics.ts`, then update the first test in `angular-basics.spec.ts` to expect `'5'` initially. Run the tests.
2. **Add a subtraction button** — Add a `decrement(): void` method using `.set(this.count() - 1)` and a `Subtract one` button with `type="button"`. Add a test that clicks `Add one`, then `Subtract one`, and expects `'0'`.
3. **Add a parameter** — Write `incrementBy(amount: number): void` that sets `this.count()` to `this.count() + amount`. Add an `Add three` button that calls `incrementBy(3)`. Notice how TypeScript checks the argument type in the template.
4. **Change the catalog summary** — Edit the `summary` in `lesson-catalog.ts` and reload Home. The lesson card updates because both the card and navigation read from the catalog. Update the `home.spec.ts` summary assertion to match.

## 7. How this lesson is tested

The tests use Vitest through the Angular unit-test builder. Run them from `frontend/` with `bun run test -- --watch=false`.

- **`angular-basics.spec.ts`** — `TestBed` imports the standalone `AngularBasics` component, creates a fixture, and calls `fixture.detectChanges()` to render it. Three tests check the observable behavior:
  - The heading contains `Angular Basics` and `[data-testid="count"]` starts at `0`.
  - Clicking the button labelled `Add one` twice and rendering after each click shows `2`.
  - Clicking `Add one` and then `Reset` shows `0`.
    The `button()` helper finds a native button by its trimmed label, so the test exercises the same control a user sees.
- **`home.spec.ts`** — Checks that the Home page renders a link to `/lessons/01-angular-basics` whose text contains `Angular Basics` and its catalog summary, and that the number of lesson links equals `LESSON_CATALOG.length`.
- **`app.spec.ts`** — Checks that the `Lessons` navigation contains a link to `/lessons/01-angular-basics` labelled `Angular Basics`, and that the nav renders one link per catalog entry.
- **`app.routes.spec.ts`** — Uses `RouterTestingHarness` to navigate to `/lessons/01-angular-basics` and checks that the lesson heading and initial count `0` render. It also verifies the root route and the unknown-URL redirect to Home.

## 8. Design notes

- **Single responsibility** — `AngularBasics` owns only its counter state and the two ways to change it. The template displays that state, the catalog owns lesson metadata, and the router owns URL mapping.
- **DRY** — The Lesson 01 metadata exists once in `lesson-catalog.ts`. The navigation, Home card, and route all derive from it, so there are no duplicated links to drift out of sync.
- **Open for extension** — Delivering Lesson 02 means adding its folder and one catalog entry; the shell navigation and Home page need no edits.
- **YAGNI** — The lesson uses only what it needs: one `signal`, two small methods, native buttons, and Tailwind utilities. No service, `computed`, `effect`, custom directive, or NgModule is added before a lesson introduces it.
- **Encapsulation** — `protected readonly` keeps the signal out of the component's public API while still allowing the template to read it and the methods to update it.
- **Accessibility by default** — Native `<button>` elements are keyboard operable, carry visible `focus-visible` outlines, have clear text labels, and the changing count sits in an `aria-live="polite"` region so screen readers announce updates.

## 9. Common mistakes / anti-patterns avoided

- **Forgetting to call a signal** — `{{ count }}` renders the function, not its value. Use `{{ count() }}`.
- **Reassigning instead of `.set`** — `this.count = this.count() + 1` tries to replace the signal and fails because the property is `readonly`. Signals change through `.set(...)` (or `.update(...)`).
- **Adding `standalone: true` or an `NgModule`** — Standalone components are the default, so the extra flag and module boilerplate are unnecessary.
- **Using `*ngIf`/`NgClass` or other legacy APIs** — This lesson has no conditional or list rendering yet; when it does, the course uses built-in control flow and native `class` bindings.
- **Clickable `<div>` or missing `type="button"`** — A `<div>` is not keyboard accessible and has no button role. Native `<button type="button">` avoids both problems.
- **Removing focus outlines** — The buttons keep a visible `focus-visible:outline-*` ring instead of hiding focus.
- **Duplicating the lesson list** — Hard-coding the nav or Home card outside `LESSON_CATALOG` breaks DRY and risks dead links.

## 10. Recap

- `main.ts` bootstraps the root component with `app.config.ts`; no `NgModule` is required.
- A standalone component pairs a TypeScript class with an HTML template.
- Interpolation `{{ count() }}` displays a signal's value; `(click)` binds a button click to a method.
- `signal(0)` holds state, `.set(...)` updates it, and `protected readonly` keeps the API small.
- Tests prove the heading, initial count, repeated increment, reset, navigation links, and lazy route rendering.

## 11. Official docs links and next lesson

Official Angular docs:

- [Components](https://angular.dev/guide/components)
- [Templates](https://angular.dev/guide/templates)
- [Signals](https://angular.dev/guide/signals)

Related course docs:

- [Root README](../../../../../README.md)
- [Roadmap](../../../../../docs/ROADMAP.md)
- [Conventions](../../../../../docs/CONVENTIONS.md)
- [Lesson catalog](../../lesson-catalog.ts)

**Next lesson:** [Lesson 02: Template Control Flow](../02-template-control-flow/README.md) covers `@if`, `@for` with `track`, `@switch`, and class/style bindings, and is delivered at `/lessons/02-template-control-flow`.
