# Lesson 02: Template Control Flow

## 1. What you will learn / why it matters

In this lesson you will build a small practice task list where each task has a status: `todo`, `doing`, or `done`. Along the way you will learn:

- How to render a list from an array with `@for` and a stable `track` value.
- How to show or hide content from a condition with `@if` and `@else`.
- How to pick one label from several cases with `@switch`.
- How to change classes and styles from data with native class and style bindings.
- How one signal can drive the list, the status labels, the completion message, and a progress bar at the same time.

The template starts with all three statuses visible at once: one task is done, one is in progress, and one is still todo. Clicking Advance moves a task through its statuses, and everything on the page updates from the same data.

## 2. Running the lesson

Run these commands from the `frontend/` folder:

```bash
bun install                                 # install dependencies from bun.lock
bun start                                   # dev server at http://localhost:4200/
bun run test -- --watch=false               # unit tests once
```

Open **http://localhost:4200/lessons/02-template-control-flow** in your browser. You can also reach it by clicking **Template Control Flow** in the top navigation or the lesson card on the Home page.

This lesson has no backend requirements.

## 3. Step-by-step code tour

Start at the catalog, then follow the route to the lesson.

- `frontend/src/app/lesson-catalog.ts`: the single list of delivered lessons. The Lesson 02 entry holds `id`, `title`, `summary`, and a lazy `loadComponent` function that imports `TemplateControlFlow` only when the route is visited.
- `frontend/src/app/app.routes.ts`: maps `''` to Home and builds one route per catalog entry, so Lesson 02 is served at `lessons/02-template-control-flow` with the title `Template Control Flow · Angular Study`. Unknown URLs still redirect back to Home.
- `frontend/src/app/features/02-template-control-flow/template-control-flow.ts`: the lesson class. It declares the `TaskStatus` union type, the `PracticeTask` interface, a `tasks` signal with three initial tasks, a `progress()` method, an `allDone()` method, and an `advance(taskId)` method that cycles one task to its next status.
- `frontend/src/app/features/02-template-control-flow/template-control-flow.html`: the template. It shows the `Lesson 02` badge, the `Template Control Flow` heading, a visible progress percentage with a decorative bar, a completion message from `@if` or a helper line from `@else`, and one row per task from `@for`. Inside each row, `@switch` picks the status label, class bindings style that label, and a native Advance button calls `advance(task.id)`.
- `frontend/src/app/features/02-template-control-flow/template-control-flow.css`: intentionally empty. All styling uses Tailwind utility classes in the template, including the full class names written in the class bindings.
- `frontend/src/app/features/02-template-control-flow/template-control-flow.spec.ts`: tests that render the component, click Advance buttons by their accessible name, and check the visible labels and progress text.
- `frontend/src/app/app.routes.spec.ts`: a router test that navigates to `/lessons/02-template-control-flow` and checks the lesson heading, a task title, and the initial progress.

## 4. JS/TS notes

Everything new in TypeScript or JavaScript for this lesson:

- **Union type (`type TaskStatus = 'todo' | 'doing' | 'done'`)**: a union type lists the only string values a variable may hold. A status of `'paused'` would be a compile error until you add it to the union. The vertical bar `|` reads as "or".
- **Interface (`interface PracticeTask`)**: an interface names the shape of an object. Each task has a readonly `id` string, a readonly `title` string, and a readonly `status` whose type is the `TaskStatus` union. `readonly` means existing fields cannot be reassigned, so updates must create replacement objects instead of mutating tasks in place.
- **Typed signal array (`signal<PracticeTask[]>`)**: the angle brackets state that the signal holds an array of `PracticeTask` objects. The initial array contains one `done`, one `doing`, and one `todo` task so every `@switch` branch is visible on first load.
- **Array `filter`**: `current.filter((task) => task.status === 'done')` returns a new array containing only the done tasks. In `progress()`, its `.length` is the done count. The percent is `Math.round((doneCount / current.length) * 100)`, so one of three tasks shows `33%` and two of three show `67%`. A guard returns `0` first when the array is empty, which avoids dividing by zero.
- **Array `every`**: `this.tasks().every((task) => task.status === 'done')` returns `true` only when every task matches, and it also returns `true` for an empty array. `allDone()` checks `this.tasks().length > 0` first so an empty list is not treated as complete. Together with that guard, the result is the condition behind the completion message in `@if`.
- **Array `map` and spread updates**: `advance(taskId)` uses `.map(...)` to build a new array of the same length. Tasks that do not match are returned unchanged. The matching task is replaced with `{ ...task, status: nextStatus }`: spread copies every field of the old task into a new object, then `status: nextStatus` overrides the status field. The new array reference is stored with `this.tasks.set(...)`, which is how the signal publishes the change.
- **Choosing the next status**: a nested ternary picks the next value: `todo` becomes `doing`, `doing` becomes `done`, and anything else (which can only be `done`, because of the union type) becomes `todo`. Annotating the result as `const nextStatus: TaskStatus` keeps TypeScript honest about the allowed values.
- **Arrow function parameters are inferred**: in `(task) => task.status === 'done'`, TypeScript already knows `task` is a `PracticeTask` from the array type, so no parameter annotation is needed.
- **String concatenation in the template**: `[attr.aria-label]="'Advance task: ' + task.title"` joins fixed text and the task title with `+`, so each Advance button has a distinct accessible name while the visible button text stays short.
- **Template strings and optional chaining (in the spec only)**: the spec helpers build error messages with template strings such as `` `Advance button not found: ${taskTitle}` ``. They also use optional chaining, for example `candidate.getAttribute('aria-label')?.includes(taskTitle)` and `textContent?.trim()`: the `?.` returns `undefined` instead of throwing when the value is `null`, which keeps the finder code short.
- **Method signatures**: `progress(): number` and `allDone(): boolean` announce what they return, and `advance(taskId: string): void` names its parameter type and returns nothing.

## 5. Angular concepts introduced

- **`@for` with `track`**: `@for (task of tasks(); track task.id)` repeats its block once per task and creates a small `task` variable for each row. `track task.id` tells Angular which task each row belongs to by its stable, unique `id`, so Angular can update the right row when a status changes instead of guessing from position. This lesson starts from Lesson 01's signal: `tasks()` is called in the template exactly like `count()` was.
- **`@switch`, `@case`**: `@switch (task.status)` compares the status code against each `@case ('todo')`, `@case ('doing')`, and `@case ('done')`, and renders only the matching label. Notice the difference between the code (`'doing'`) and the display text (`In progress`): switch cases match the code, while people read the label.
- **`@if` and `@else`**: `@if (allDone())` shows the completion message only when every task is done. Otherwise the `@else` block shows the short helper line. Because `allDone()` reads the `tasks` signal during rendering, Angular rechecks the condition whenever a task status changes.
- **Class binding**: `[class.bg-emerald-100]="task.status === 'done'"` adds one class when its expression is `true` and removes it when the expression becomes `false`. The template uses one pair of bindings per status for the label background and text color, so the pill color follows the data. There is no `NgClass` and no hand written CSS.
- **Style binding**: `[style.width.%]="progress()"` sets the inner progress bar width and appends the percent unit for you. The percentage text above the bar carries the meaning for everyone, so the bar wrapper is decorative with `aria-hidden="true"`, which also hides its inner fill element from assistive technology instead of adding a second, competing announcement. The progress text paragraph is a polite live region (`aria-live="polite"` with `aria-atomic="true"`), so a screen reader announces the new percentage after an Advance click. Each status label is also a polite live region (`aria-live="polite"`), so a task that moves from Todo to In progress is announced even when the percentage stays the same.
- **Attribute binding for the accessible name**: `[attr.aria-label]="'Advance task: ' + task.title"` computes the `aria-label` attribute per row. Screen reader users hear which task a button advances, while sighted users still see the short `Advance` label.
- **Event binding with an argument**: `(click)="advance(task.id)"` passes the row's stable `id` to the class method, the same pattern as Lesson 01's `(click)` buttons with a parameter added.
- **Lazy route loading**: the catalog `loadComponent` imports `TemplateControlFlow` when the route is visited, and `app.routes.ts` turns the catalog entry into the `lessons/02-template-control-flow` path. The shell navigation and Home card pick the lesson up from the catalog with no extra edits.

## 6. Try it yourself exercises

1. **Add a fourth task**: add one more `PracticeTask` object to the initial array in `template-control-flow.ts`. Update the first spec test for the new row count and the new initial progress (one done task out of four is `25%`, two out of four is `50%`), then run the tests.
2. **Style done titles**: add `[class.line-through]="task.status === 'done'"` to the title paragraph in the `@for` row. In the first spec test, assert that the done task's title element has the `line-through` class. Run `bun run build` from `frontend/` and confirm the production CSS bundle under `frontend/dist/` contains the `.line-through` rule.
3. **Show a done count**: add a `doneCount(): number` method that uses `filter` (you can have `progress()` call it too, so the filter logic exists once). Display text such as `1 of 3 done` near the progress percentage, and update the spec to expect the initial count.
4. **Add a Move back button**: write a `moveBack(taskId: string): void` method next to `advance` that cycles the other way (`done` to `doing`, `doing` to `todo`, `todo` to `done`) using the same `map` and spread pattern. Add a native `type="button"` button labelled `Back` with an `aria-label` that includes the task title, styled like the Advance button. Add a test that clicks Back on the done task and expects `In progress` and `0%` progress.

## 7. How this lesson is tested

The tests use Vitest through the Angular unit-test builder. Run them from `frontend/` with `bun run test -- --watch=false`.

- **`template-control-flow.spec.ts`**: `TestBed` imports the standalone `TemplateControlFlow` component and interacts with it through the DOM, never by calling component methods directly. Four tests check the observable behavior:
  - The heading contains `Template Control Flow`, there are three task rows with their titles, the status labels are `Done`, `In progress`, and `Todo`, the progress text shows `33%`, the progress bar element has a style width of `33%` and sits inside an `aria-hidden="true"` wrapper, the progress text and status labels are polite live regions, the `@else` helper line is visible, and the status labels carry their class binding classes: `bg-emerald-100` on the done label, `bg-amber-100` on the in progress label, and `bg-slate-200` on the todo label.
  - Clicking the Advance button for the in progress task (found by its `aria-label`, which includes the task title) changes that row to `Done`, the progress text to `67%`, and the progress bar element style width to `67%`.
  - Clicking Advance on a done task cycles it back to `Todo`.
  - Advancing the remaining tasks until all are done shows the `@if` completion message, hides the helper line, and shows `100%` progress.
- **`app.routes.spec.ts`**: uses `RouterTestingHarness` to navigate to `/lessons/02-template-control-flow` and checks the lesson heading, the task title `Try @if, @for, and @switch`, and the initial `33%` progress text.
- **`home.spec.ts` and `app.spec.ts`**: these already derive their lesson link counts from `LESSON_CATALOG.length`, so Lesson 02 appears in the Home cards and navigation with no test edits there. Their Lesson 01 specific assertions are unchanged.

## 8. Design notes

- **Single responsibility**: `TemplateControlFlow` owns only its task list and the status transitions. The catalog owns lesson metadata, and the router owns URL mapping.
- **One source of truth**: progress, the completion message, the labels, and the bar width are all derived from the same `tasks` signal at render time. There is no separate stored progress value that could drift out of sync with the tasks, and no `computed` or `effect` yet (Lesson 03 covers those).
- **DRY**: the Lesson 02 metadata exists once in `lesson-catalog.ts`. The navigation, Home card, and route all derive from it. The `filter` logic for counting done tasks lives in one method.
- **YAGNI**: the lesson uses only what it needs: one signal, three small methods, native buttons, and Tailwind utilities. No service is added because no other part of the app shares this state, and the component `.css` file stays empty.
- **Immutable updates**: `advance` never edits a task object. It builds a new array and a new object for the changed task with spread, while the `readonly` fields keep accidental mutation a compile error. This is the habit that makes signal updates predictable as lists grow.
- **Accessibility by default**: status meaning is carried by visible text labels, not color alone. The progress bar wrapper is decorative (`aria-hidden="true"`), which also hides its inner fill element, because the percentage text already says the same thing. That progress text is a polite live region (`aria-live="polite"` with `aria-atomic="true"`), so screen readers hear the updated percentage after an Advance click. Each status label is also a polite live region, so a change that does not move the percentage is still announced. Buttons are native elements with visible `focus-visible` outlines, and each `aria-label` includes its task title so the three identical looking Advance buttons are distinguishable.
- **Open for extension**: delivering this lesson meant adding its folder and one catalog entry. The shell, Home page, and route setup needed no edits, which is the catalog pattern working as intended.

## 9. Common mistakes / anti-patterns avoided

- **Forgetting to call the signal**: `{{ tasks }}` or `@for (task of tasks; ...)` deals with the signal function, not the array. Use `tasks()` everywhere the value is needed.
- **Mutating a task object**: writing `task.status = 'done'` fails because `status` is `readonly`, and even without `readonly` the signal would not publish a change. Build a new array with `map`, replace the changed task with a spread copy, and store it with `signal.set`.
- **Tracking by position**: `track $index` ties a row to its slot instead of to its task. Tracking the stable `task.id` keeps each row attached to the right task when data changes or reorders.
- **Writing `@for` as plain text in a template**: literal text such as `@for` or `@if` inside an HTML template is parsed as the start of a control flow block and fails compilation. Reword the sentence, or use the `&#64;` HTML entity when you truly need a visible `@` character in template text. This bites in intro paragraphs that describe the syntax itself.
- **Building Tailwind class names dynamically**: a binding value assembled at runtime (for example by joining pieces of the status code into a class name) does not appear as a full class name in your source, so the Tailwind v4 scanner cannot generate its CSS and the style silently never applies. Write each bound class name in full in the template, as the status bindings do, and verify with a production build that the CSS bundle contains rules such as `.bg-amber-100`.
- **Case values that do not match the codes**: `@case ('Todo')` never matches the `'todo'` status code, so the label would render empty. Match the lowercase union values exactly, and keep the capitalized words for display text only.
- **Adding a status without a case**: if a new value joins the `TaskStatus` union, `@switch` needs a matching `@case` for it. Without one, tasks in that status show no label at all.
- **Using legacy directives**: `*ngIf`, `*ngFor`, `NgClass`, and `NgStyle` are replaced here by built in control flow and native `class` and `style` bindings.
- **Color only meaning**: a colored pill or a bar width with no text would leave screen reader users and anyone who cannot distinguish the colors with no status information. Pair every visual change with visible text.

## 10. Recap

- `@for (task of tasks(); track task.id)` renders one row per task and keys each row by the stable task `id`.
- `@switch (task.status)` renders exactly one status label per task, matched on the lowercase status codes.
- `@if (allDone())` with `@else` swaps the completion message and the helper line as the signal changes.
- Class bindings write full Tailwind class names literally in the template, so Tailwind v4 generates their CSS; the style binding sets the progress bar width from the same derived percentage shown as text.
- `map` plus spread plus `signal.set` updates one task immutably, and `filter` and `every` derive the progress percentage and the all done condition from the same data.
- Tests prove the initial render in all three statuses, the `33%` to `67%` to `100%` progress path, the done to todo cycle, the completion message, and the lazy route.

## 11. Official docs links and next lesson

Official Angular docs:

- [Control flow](https://angular.dev/guide/templates/control-flow)
- [Class and style binding](https://angular.dev/guide/templates/class-and-style-binding)
- [Templates](https://angular.dev/guide/templates)

Related course docs:

- [Root README](../../../../../README.md)
- [Roadmap](../../../../../docs/ROADMAP.md)
- [Conventions](../../../../../docs/CONVENTIONS.md)
- [Lesson catalog](../../lesson-catalog.ts)

**Next lesson:** Lesson 03, Signals in Depth (`03-signals-in-depth`), covers `signal`, `computed`, `effect`, and derived state patterns. It is planned in the [roadmap](../../../../../docs/ROADMAP.md).
