# Agent Instructions — Skills & Commands

This workspace loads four complementary OpenCode systems, all project-local under `.opencode/` and configured in `.opencode/opencode.json`:

- **Superpowers** (`obra/superpowers` v7.1.0) — local plugin; registers 15 process skills and injects the `using-superpowers` bootstrap into top-level sessions.
- **Ponytail** (`DietrichGebert/ponytail` v5.4.0) — local plugin; registers 7 skills and 7 `/ponytail*` commands and injects the active ruleset (`full` by default).
- **Matt Pocock skills** (`mattpocock/skills` @ `558baad`, MIT) — loaded by `.opencode/local-plugins/vendor-skills/index.js` as a local plugin; registers 39 skills (15 model-visible, 24 hidden; list below). No ruleset is injected.
- **pstack** (`backnotprop/pstack` @ `dc8edf6`, MIT; mirror of `cursor/plugins/pstack`) — loaded by the same `vendor-skills` plugin; registers 60 skills (1 model-visible: `setup-pstack`; 59 hidden), with the two colliding IDs registered as `pstack-tdd` and `pstack-teach`. No ruleset is injected.

## Vendored tooling — keep upstream intact

- `.opencode/vendor/` holds upstream snapshots kept byte-for-byte except upstream `AGENTS.md` files renamed to `AGENTS.upstream.md` (Ponytail, Matt Pocock) so OpenCode cannot inject them. Never edit vendor contents and never drop vendor skills; make project-specific changes in `.opencode/opencode.json`, `.opencode/local-plugins/`, `.opencode/README.md`, or this file.
- Upstream docs/instructions inside vendor (for example `.opencode/vendor/mattpocock-skills/AGENTS.upstream.md`, `.opencode/vendor/pstack/README.md`) describe how to maintain that upstream project, not this workspace. Ignore them for AngularStudy work and follow this root `AGENTS.md`.
- Do not add duplicate skill copies outside `.opencode` or wire global OpenCode config; keep skill/plugin setup project-local and pinned as documented in `.opencode/README.md`.

## Workspace boundaries — never make a mess in the system

- **Do all work inside the current working directory or the current repo's working directory.** Never create, modify, or delete files, directories, caches, config, or installed packages anywhere else on the system (home directory, `/tmp`, global tool directories, other projects). Plugin-managed OpenCode/Ponytail state under the OpenCode config directories is expected and not "mess"; skill-driven artifacts that default outside the workspace (e.g. `~/.superpowers/` or `/tmp`) must be redirected into the workspace or approved by the user first.
- Keep dependencies, caches, temporary files, logs, and build output inside the workspace. When a tool insists on writing outside, redirect its cache/temp/home paths into the workspace (prefer tool-specific variables like `BUN_INSTALL_CACHE_DIR`, `TMPDIR`, `XDG_CACHE_HOME`; use `HOME` only as a last resort because it hides global git/ssh/gh config and credentials).
- Never install global packages or change system/global configuration unless the user explicitly asks. If a task seems to require it, stop and ask first.
- Clean up temporary files, logs, and helper scripts you created before finishing; leave only intended project files.
- Do not leave background servers or processes running after you finish using them (verification or manual testing).

## Always route through the right skill or command

Load applicable skills with OpenCode's native `skill` tool using the exact ID before acting (users may reference `@skill-id`). Skills are mandatory workflows, not suggestions; never claim one was used without loading and following it. Trivial work (one-line answer, typo fix, tiny self-contained fix) skips brainstorming docs/plans: show the edits and wait for approval. Ponytail change discipline applies to coding work while active.

**Unified precedence (avoid duplicate workflows):**

- Design/planning: Superpowers `brainstorming` default, then Superpowers `writing-plans`; Matt `grilling`/`grill-me` only on explicit request (`grill-me` calls `grilling`).
- Implementation: Superpowers `test-driven-development` default; Matt `tdd`/`pstack-tdd` only on explicit request or when a Matt/pstack flow calls them.
- Debugging: Superpowers `systematic-debugging` default; Matt `diagnosing-bugs`/pstack diagnosis flows explicit.
- Review: Superpowers `requesting-code-review` + `ponytail-review` default; Matt `code-review`, pstack `interrogate`/`no-comments`, and pstack flows explicit.
- Skill/agent docs: Superpowers `writing-skills` for skills; Matt `writing-for-agents` for `AGENTS.md`/reference docs when explicitly requested.
- Matt `git-guardrails-claude-code` is Claude Code-only; pstack is a separate optional workflow library (see below).
- Upstream-hidden Matt/pstack skills are not advertised; load one by exact ID only when the user names/references it or a named flow calls it. Where vendor skill text mentions `/skill-name`, load that skill by ID (users can use `@skill-name`). Where pstack mentions `/name`, the registered ID is usually `name` (or `pstack-tdd`/`pstack-teach` for collisions).
- Parallel independent work: Superpowers `dispatching-parallel-agents`; plan tasks via `subagent-driven-development`.

**Matt Pocock skills (39 registered; 15 model-visible as shipped):** visible IDs are `code-review`, `codebase-design`, `diagnosing-bugs`, `domain-modeling`, `git-guardrails-claude-code`, `grilling`, `migrate-to-shoehorn`, `perfect-docs`, `pr`, `prototype`, `research`, `scaffold-exercises`, `tdd`, `wizard`, `writing-for-agents` (OpenCode lists their descriptions). The other 24 upstream-hidden skills are below; no vendor skill is hidden by our plugin.

**Superpowers lifecycle (all 15 visible):** `using-superpowers` (bootstrap auto-injected; never load it again), `brainstorming` → `writing-plans` → `using-git-worktrees` (asks consent) → `subagent-driven-development` or `executing-plans` + `test-driven-development` → `requesting-code-review`/`receiving-code-review` + `ponytail-review` → `verification-before-completion` → `finishing-a-development-branch`. Bugs start with `systematic-debugging`; 2+ independent tasks use `dispatching-parallel-agents`; skill edits use `writing-skills`; broken Superpowers sessions use `diagnosing-superpowers`.

**Ponytail skills/commands (7 visible):** `ponytail` (smallest complete change; YAGNI), `ponytail-review` (connected-code quality review), `ponytail-audit` (whole-repo report), `ponytail-debt` (`shortcut:` ledger), `ponytail-gain` (benchmark), `ponytail-help`, `ponytail-task-to-pr` (**explicit user only — never auto-invoke**). Slash commands: `/ponytail [lite|full|ultra|off]` (`/ponytail default <level>` saves default), `/ponytail-review [target]`, `/ponytail-audit [folder]`, `/ponytail-debt`, `/ponytail-gain`, `/ponytail-help`, `/ponytail-task-to-pr <task>`; built-ins: `automation`, `goal`, `init`, `review`. Read-only reports never change code or mode.

**Matt upstream-hidden skills (24; load only on explicit request or from a named Matt flow):**

| Skill ID                        | Use when                                                                 |
| ------------------------------- | ------------------------------------------------------------------------ |
| `ask-matt`                      | User asks which Matt skill or flow fits.                                 |
| `grill-me`                      | Relentless plan/design interview (delegates to `grilling`).              |
| `grill-with-docs`               | Grilling that also builds `GLOSSARY.md` and ADRs.                        |
| `setup-matt-pocock-skills`      | One-time repo setup for issue tracker, labels, domain docs.              |
| `to-spec`                       | Turn conversation into a spec on the configured tracker.                 |
| `to-tickets`                    | Break a plan/spec into tracer-bullet tickets with blocking edges.        |
| `implement`                     | Implement from a spec or ticket set.                                     |
| `implement-spec`                | Implement a whole spec on one branch with concurrent implementers.       |
| `improve-codebase-architecture` | Scan for deepening opportunities, HTML report, grill chosen one.         |
| `triage`                        | Move issues/external PRs through triage roles and briefs.                |
| `wayfinder`                     | Plan work larger than one session as decision tickets.                   |
| `retro`                         | Retrospective on a coding session with environment/tooling improvements. |
| `handoff`                       | Compact conversation into a handoff document for another agent.          |
| `claude-handoff`                | Hand off to a fresh background agent (in-progress).                      |
| `teach`                         | Teach a skill/concept over multiple sessions in this workspace.          |
| `to-questionnaire`              | Turn a decision into a questionnaire for someone else.                   |
| `wait-what`                     | Re-pitch the last message in plain English when it didn't land.          |
| `ea`                            | Executive assistant that remembers context across tasks (in-progress).   |
| `loop-me`                       | Interview to spec workflows to build here (in-progress).                 |
| `setup-ts-deep-modules`         | Wire dependency-cruiser for deep TypeScript modules (in-progress).       |
| `software-factory`              | Design a software factory's tasks/services (in-progress).                |
| `writing-beats`                 | Assemble raw material into writing beats (in-progress).                  |
| `writing-fragments`             | Mine raw writing fragments (in-progress).                                |
| `writing-shape`                 | Shape raw material into an article (in-progress).                        |

Matt notes: flows that read the issue tracker or domain docs (`code-review`, `to-spec`, `to-tickets`, `triage`, `wayfinder`, `implement`, `implement-spec`) expect `docs/agents/*` from `setup-matt-pocock-skills`; ask before running setup because it writes `docs/agents/*`, may create tracker labels or a git remote, and edits root `AGENTS.md`. `handoff`/`claude-handoff` default to OS temp dirs — redirect to workspace or get approval. Upstream caveat: `research` spawns a background child without restricting agent type, so tell the child not to spawn another subagent and stop duplicate research tasks (upstream issue #530). In-progress/unpromoted skills: `perfect-docs` (visible), `claude-handoff`, `ea`, `loop-me`, `setup-ts-deep-modules`, `software-factory`, `writing-beats`, `writing-fragments`, `writing-shape`.

### pstack (60 skills; optional explicit workflow library)

`pstack` is a separate optional library; use it only when the user explicitly asks for pstack/`@poteto-mode` or names a pstack skill. Its main entry points are `setup-pstack` (the only model-visible pstack skill; configures per-role models but writes `~/.agents/pstack-models.md` outside this workspace, so ask before running and note pstack works with defaults if that file is absent), `poteto-mode` (main orchestrator with 22 playbooks; user-invoked), and `poteto-help` (router). Pstack skills reference each other by relative file links under `.opencode/vendor/pstack/skills/<name>/SKILL.md`; OpenCode IDs match directory names except the two collisions with Matt: use `pstack-tdd` for pstack's `tdd` and `pstack-teach` for pstack's `teach` (Matt keeps `tdd` and `teach`).

Pstack skills (all registered; 59 hidden upstream + visible `setup-pstack`): `architect`, `arena`, `automate-me`, `benchmark-checklist`, `blast-radius`, `bro`, `correct`, `create-formal-verification-skill`, `create-verification-skill`, `figure-it-out`, `how`, `in-your-own-words`, `interrogate`, `ketchup`, `ketchup-video`, `maintain-formal-verification-skill`, `maintain-verification-skill`, `make-bot-ui`, `no-comments`, `no-prose`, `poteto-help`, `poteto-mode`, `principle-attack-the-premise`, `principle-boundary-discipline`, `principle-build-the-lever`, `principle-encode-lessons-in-structure`, `principle-exhaust-the-design-space`, `principle-experience-first`, `principle-explain-the-number`, `principle-fix-root-causes`, `principle-foundational-thinking`, `principle-guard-the-context-window`, `principle-laziness-protocol`, `principle-make-operations-idempotent`, `principle-migrate-callers-then-delete-legacy-apis`, `principle-minimize-reader-load`, `principle-model-the-domain`, `principle-never-block-on-the-human`, `principle-outcome-oriented-execution`, `principle-prove-it-works`, `principle-redesign-from-first-principles`, `principle-separate-before-serializing-shared-state`, `principle-sequence-verifiable-units`, `principle-subtract-before-you-add`, `principle-test-behavior-not-implementation`, `principle-type-system-discipline`, `recall`, `reflect`, `reframe`, `setup-pstack`, `sharpen`, `show-me-your-work`, `statechart`, `swarm`, `pstack-tdd`, `pstack-teach`, `technical-writing`, `typescript-best-practices`, `unslop`, `why`.

Pstack caveats: pstack skills spawn subagents and may create worktrees, `/tmp` files (e.g. `arena`), OS temp video files (`ketchup-video`), or harness-specific files; redirect writes into the workspace or get approval per Workspace boundaries. Keep pstack optional unless the user invokes it; do not auto-run hidden pstack skills or duplicate a Superpowers/Ponytail step it already covers.

### Subagents — context, skills, and parallel work

Every subagent starts with fresh context and is responsible for its own routing discipline. The parent owns the brief, validation, and integration.

- **Pass enough context:** state the goal, why it matters/acceptance criteria, exact scope (files, routes, commands), decisions already made, relevant constraints and known failures, and what is out of scope. Point to workspace artifacts (plan/spec paths, file paths, git SHAs) instead of pasting the whole conversation.
- **Name the skills:** skill choices do not carry over from the parent session. List the exact skill IDs the subagent must load (for example `ponytail-review`, `verification-before-completion`, `codebase-design`) and tell it to load any others its task needs; the subagent must still load them with the `skill` tool and may never claim a skill it did not load.
- **Define the output:** say what to return (findings ranked by severity with `file:line`, changed files, commands run and their results, unresolved risks). For reviewers, require read-only behavior, no subagents of their own, and a clear verdict.
- **Parallel work:** split into disjoint tasks/files with no shared mutable state; give each subagent its own scope and output contract; the parent integrates. For 2+ independent tasks use `dispatching-parallel-agents`; for plan tasks use `subagent-driven-development`. Do not have parallel agents edit overlapping files or run overlapping long-lived processes.
- **Continue, don't respawn:** pass the returned `sessionID` when following up with the same subagent so it keeps its context; start a new subagent only for a genuinely new task.
- **Handoffs and shared state:** record plans, decisions, and evidence in workspace files rather than only in chat. When the user asks for a handoff, use `handoff` (or in-progress `claude-handoff`); both save to the OS temp directory by default, so redirect the output into the workspace or get approval per Workspace boundaries. Keep artifacts inside the workspace and clean temporary ones up.
- **All registered skills are available to subagents via the `skill` tool**, including user-invoked/hidden Matt and pstack skills when the parent/user explicitly requests them by ID. Subagents do not receive the `using-superpowers` bootstrap (top-level sessions only; subagents skip it by design — do not load `using-superpowers` yourself).

## How the systems combine

1. **Superpowers = process.** Use the lifecycle above for non-trivial work; review with `requesting-code-review` plus `ponytail-review`; verify with evidence before claiming completion; finish/integrate with `finishing-a-development-branch`.
2. **Ponytail = change discipline.** Take the first option that fully works: does it need to exist → already in the codebase → standard library/platform → installed dependency → one line → minimum code. No unrequested abstractions, options, config, boilerplate, or dependencies. Keep existing structure and conventions; the injected ruleset has the details.
3. **Never cut:** trust-boundary validation, error handling that prevents data loss, security, accessibility, hardware calibration, anything the user asked for, or the small test/self-check Ponytail requires for non-trivial logic. TDD tests are required, not bloat.
4. **Deliberate shortcuts** get one comment: `shortcut: <the limit>, <when to upgrade>`.
5. **Reply discipline:** end coding-task replies with one or two lines stating what was skipped/not checked and any risk.
6. **No redundant loading:** don't reload `using-superpowers`; Ponytail ruleset is injected; Matt and pstack skills are never auto-injected, load only relevant IDs.
7. **Matt Pocock and pstack = optional workflow libraries.** Follow the invocation and overlap rules above and do not duplicate a Superpowers/Ponytail step the task already covers. pstack is used only when the user explicitly invokes it.

## Commit messages

All commits MUST follow [Conventional Commits v1.0.0](https://www.conventionalcommits.org/en/v1.0.0/#specification):

- Format: `<type>[optional scope][!]: <description>` — for example `feat(lesson-02): add template control flow lesson`.
- Use `feat` for new features, `fix` for bug fixes, and other standard types (`docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`) as appropriate.
- Mark breaking changes with `!` before the colon and/or a `BREAKING CHANGE:` footer; put a blank line before the body and another before the footer section.

## OpenCode V2 tool mapping

- Load a skill → `skill` tool with exact ID; hidden Matt/pstack skills only when the user references them (`@skill-id`) or a named flow calls them; never load `using-superpowers`.
- Delegate a subagent → `subagent` tool with `agent: "general"` (or `"explore"` for read-only codebase searches); pass `sessionID` to continue the same child session.
- Track multi-step work → `todowrite`; read/write/edit/delete → `read`, `write`, `edit`, `patch`, `shell`; Code Mode → `execute` with `tools.*`; search → `grep`, `glob`; web → `webfetch`, `websearch`.
