# Course Roadmap

Lessons are delivered one per session on `main`. Only delivered lessons appear in `frontend/src/app/lesson-catalog.ts` and in the app's navigation; planned lessons live only in this table and the root README.

Status values: `Planned`, `In progress`, `Done`.

| # | Folder | Topic | Status |
|---|--------|-------|--------|
| 00 | `00-home` | Course dashboard and navigation (root route, not a catalog lesson) | Done — [README](../frontend/src/app/features/00-home/README.md) |
| 01 | `01-angular-basics` | How Angular boots, components, templates, interpolation, events, first signal | Done — [README](../frontend/src/app/features/01-angular-basics/README.md) |
| 02 | `02-template-control-flow` | `@if`, `@for` with `track`, `@switch`, class/style bindings | Planned |
| 03 | `03-signals-in-depth` | `signal`, `computed`, `effect`, derived state patterns | Planned |
| 04 | `04-component-communication` | Signal `input`, `output`, `model`, content projection, lifecycle | Planned |
| 05 | `05-services-and-di` | `@Injectable`, `inject()`, providers, injection tokens, shared signal state | Planned |
| 06 | `06-routing` | Nested routes, params, query params, guards, lazy loading, titles | Planned |
| 07 | `07-reactive-forms` | Typed reactive forms, validation, accessible error display | Planned |
| 08 | `08-rxjs-essentials` | Observables, operators, async pipe, `toSignal` interop | Planned |
| 09 | `09-http-client-and-api` | First backend project + proxy, `HttpClient`, typed API service, interceptors, loading/error states | Planned |
| 10 | `10-search-and-pagination` | Server-side search, filter, sort, pagination, query params + URL state, debounce, stale-request cancellation | Planned |
| 11 | `11-files-and-streaming` | Upload progress + validation, authenticated download, blob handling, chunked/streaming responses and SSE, cancellation | Planned |
| 12 | `12-caching-and-storage` | HTTP cache headers/ETag, in-memory cache, `localStorage`, `sessionStorage`, cookies + HttpOnly session, IndexedDB, Cache API, expiry/versioning/security | Planned |
| 13 | `13-rendering-ssr-ssg` | CSR vs SSR vs SSG/prerender, hydration, transfer state; `ng add @angular/ssr`, backend fetch from server, Bun runtime check | Planned |
| 14 | `14-directives-and-pipes` | Custom attribute directive, pure/custom pipes | Planned |
| 15 | `15-testing` | Vitest + TestBed, HTTP testing, TDD workflow, backend endpoint tests with `dotnet test` | Planned |
| 16 | `16-tailwind-ui-a11y` | Responsive design, Tailwind v4 theming, accessible components | Planned |
| 17 | `17-performance-async-ux` | `@defer`, lazy loading, image optimization, zoneless change detection | Planned |
| 18 | `18-architecture-patterns` | SOLID/DRY/YAGNI in a feature, smart/presentational split, error handling | Planned |
| 19 | `19-pwa-offline` | Service worker caching, offline behavior, update handling | Planned |
| 20 | `20-capstone` | Small app combining the course | Planned |

Order and topics may be adjusted before a lesson starts. Each delivered lesson's README is linked from its row once the lesson is committed.
