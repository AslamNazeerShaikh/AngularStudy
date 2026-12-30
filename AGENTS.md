# Agent Instructions — Skills & Commands

This workspace is configured with three complementary OpenCode skill systems, vendored under `.opencode/vendor/` and loaded by `.opencode/opencode.json`:

- **Superpowers** (`obra/superpowers` v7.1.0) — software-development process skills (brainstorming → planning → TDD → debugging → review → verification → finishing). Loaded as a local plugin; its `using-superpowers` bootstrap is injected automatically into top-level sessions.
- **Ponytail** (`DietrichGebert/ponytail` v5.4.0) — "lazy senior dev" minimal-change ruleset, `/ponytail*` commands, and matching skills. Loaded as a local plugin; its ruleset is injected on context and compaction requests while an active mode is on (silent when `off`) and its commands/skills are registered by the plugin.
- **Matt Pocock skills** (`mattpocock/skills` @ `558baad`, MIT) — 39 engineering/productivity skills registered through OpenCode's native `skills` config path (15 model-invoked, 24 user-invoked). No ruleset is injected; model-invoked skills load when their description matches, user-invoked ones only when the user names them.

## Vendored tooling — keep upstream intact

- `.opencode/vendor/` holds upstream snapshots kept byte-for-byte except upstream `AGENTS.md` files renamed to `AGENTS.upstream.md` (Ponytail, Matt Pocock) so OpenCode cannot inject them. Never edit vendor contents; make project-specific changes in `.opencode/opencode.json`, `.opencode/README.md`, or this file.
- Upstream docs/instructions inside vendor (for example `.opencode/vendor/mattpocock-skills/AGENTS.upstream.md`) describe how to maintain that upstream project, not this workspace. Ignore them for AngularStudy work and follow this root `AGENTS.md`.
- Do not add duplicate skill copies outside vendor or wire global OpenCode config; keep skill/plugin setup project-local and pinned as documented in `.opencode/README.md`.

## Workspace boundaries — never make a mess in the system

- **Do all work inside the current working directory or the current repo's working directory.** Never create, modify, or delete files, directories, caches, config, or installed packages anywhere else on the system (home directory, `/tmp`, global tool directories, other projects). Plugin-managed OpenCode/Ponytail state under the OpenCode config directories is expected and not "mess"; skill-driven artifacts that default outside the workspace (e.g. `~/.superpowers/` or `/tmp`) must be redirected into the workspace or approved by the user first.
- Keep dependencies, caches, temporary files, logs, and build output inside the workspace. When a tool insists on writing outside, redirect its cache/temp/home paths into the workspace (prefer tool-specific variables like `BUN_INSTALL_CACHE_DIR`, `TMPDIR`, `XDG_CACHE_HOME`; use `HOME` only as a last resort because it hides global git/ssh/gh config and credentials).
- Never install global packages or change system/global configuration unless the user explicitly asks. If a task seems to require it, stop and ask first.
- Clean up temporary files, logs, and helper scripts you created before finishing; leave only intended project files.
- Do not leave background servers or processes running after you finish using them (verification or manual testing).

## Always route through the right skill or command

Before acting on a request, check the tables below. When a skill applies, load it with OpenCode's native `skill` tool using the exact skill ID **before** doing the work (you can also reference it as `@skill-id` in a prompt). Skills are mandatory workflows, not optional suggestions. Never claim a skill was used unless you loaded it and followed it.

Do not force ceremony on trivial work: a one-line answer, typo fix, or tiny self-contained fix does not need a brainstorming document or an implementation plan. Superpowers explicitly allows small fixes to skip the design doc and plan — show the proposed edits and wait for approval. Ponytail's change discipline applies to coding work while Ponytail is active (the default).

**Precedence and overlap:** Superpowers provides the default end-to-end process; Ponytail provides change discipline on every coding task; Matt Pocock skills are additional workflows. When the user explicitly asks for a Matt skill or the task matches its trigger, use it. Do not run overlapping duplicates in one task unless the user asks: prefer Superpowers `brainstorming` over `grilling`/`grill-me` for the default design flow, Superpowers `test-driven-development` over Matt `tdd`, Superpowers `systematic-debugging` over Matt `diagnosing-bugs`, Superpowers `requesting-code-review` + `ponytail-review` over Matt `code-review`, Superpowers `writing-skills` for skill authoring, and Matt `writing-for-agents` for `AGENTS.md`/reference docs. See the Matt section for invocation rules.

### Subagents — context, skills, and parallel work

Every subagent starts with fresh context and is responsible for its own routing discipline. The parent owns the brief, validation, and integration.

- **Pass enough context:** state the goal, why it matters/acceptance criteria, exact scope (files, routes, commands), decisions already made, relevant constraints and known failures, and what is out of scope. Point to workspace artifacts (plan/spec paths, file paths, git SHAs) instead of pasting the whole conversation.
- **Name the skills:** skill choices do not carry over from the parent session. List the exact skill IDs the subagent must load (for example `ponytail-review`, `verification-before-completion`, `codebase-design`) and tell it to load any others its task needs; the subagent must still load them with the `skill` tool and may never claim a skill it did not load.
- **Define the output:** say what to return (findings ranked by severity with `file:line`, changed files, commands run and their results, unresolved risks). For reviewers, require read-only behavior, no subagents of their own, and a clear verdict.
- **Parallel work:** split into disjoint tasks/files with no shared mutable state; give each subagent its own scope and output contract; the parent integrates. For 2+ independent tasks use `dispatching-parallel-agents`; for plan tasks use `subagent-driven-development`. Do not have parallel agents edit overlapping files or run overlapping long-lived processes.
- **Continue, don't respawn:** pass the returned `sessionID` when following up with the same subagent so it keeps its context; start a new subagent only for a genuinely new task.
- **Handoffs and shared state:** record plans, decisions, and evidence in workspace files rather than only in chat. When the user asks for a handoff, use `handoff` (or in-progress `claude-handoff`); both save to the OS temp directory by default, so redirect the output into the workspace or get approval per Workspace boundaries. Keep artifacts inside the workspace and clean temporary ones up.
- **All registered skills are available to subagents via the `skill` tool**, including user-invoked ones when the parent/user explicitly requests them by ID. Subagents do not receive the `using-superpowers` bootstrap (top-level sessions only; subagents skip it by design — do not load `using-superpowers` yourself).

### Superpowers skills (load with the `skill` tool)

| Situation / task | Skill ID |
| --- | --- |
| Starting a conversation / deciding which skill to use | `using-superpowers` (auto-injected in top-level sessions; subagents skip it by design) |
| Any creative work — new feature, component, functionality, behavior change, or planning something new, in software or not — **before** writing code | `brainstorming` |
| Have an approved spec/requirements for a multi-step task, before touching code | `writing-plans` |
| Executing an approved plan that has independent tasks, using subagents | `subagent-driven-development` |
| Executing an approved plan inline in the current session (or no subagent tool available) | `executing-plans` |
| Feature work that needs isolation from the current workspace, or before executing a plan | `using-git-worktrees` |
| Implementing any feature or bug fix, before writing implementation code | `test-driven-development` |
| Any bug, test failure, or unexpected behavior, before proposing fixes | `systematic-debugging` |
| 2+ independent tasks that can run without shared state or ordering | `dispatching-parallel-agents` |
| Completing tasks/milestones or before merging — request review against requirements | `requesting-code-review` |
| Receiving code-review feedback, before implementing suggestions | `receiving-code-review` |
| About to claim work is complete/fixed/passing; before commit or PR | `verification-before-completion` |
| Implementation complete, tests pass — deciding how to integrate (merge/PR/cleanup) | `finishing-a-development-branch` |
| Creating, editing, or testing skills | `writing-skills` |
| A Superpowers session went wrong (skill didn't fire, repeated work, ignored plan, too slow/costly) or a bug report is needed | `diagnosing-superpowers` |

### Ponytail skills (bare IDs)

| Skill ID | Use when |
| --- | --- |
| `ponytail` | Any coding task: smallest complete change, YAGNI/reuse ladder, no unrequested abstractions or dependencies. Also when the user says "ponytail", "be lazy", "simplest solution", "yagni", or complains about over-engineering/bloat. The active mode's ruleset is injected on context and compaction requests; load the skill only for the full unfiltered text across all levels (usually unnecessary). |
| `ponytail-review` | Quality review of a change: bugs, security, real load, missing tests, slow paths, bloat. Reads the connected code, not just the diff. |
| `ponytail-audit` | Whole-repo quality audit, ranked, report only. |
| `ponytail-debt` | Harvest `shortcut:` comments into a debt ledger, report only. |
| `ponytail-gain` | Show Ponytail's benchmark impact scoreboard, report only. |
| `ponytail-help` | Quick reference for Ponytail levels, skills, and commands. |
| `ponytail-task-to-pr` | **Only when the user explicitly calls `/ponytail-task-to-pr`** — user-invoked only (prompt-level guard, not host-enforced in OpenCode V2): task → worktree/branch/code/tests/PR → up to 10 review rounds on GitHub. Never start on your own. |

### Matt Pocock skills (bare IDs, load with the `skill` tool)

All 39 live under `.opencode/vendor/mattpocock-skills/skills/` and register as native OpenCode skills. Invocation is split by upstream frontmatter: model-invoked skills are listed automatically and may be loaded when they fit; user-invoked skills set `disable-model-invocation: true` and are hidden from the model list — use them only when the user explicitly asks for them (for example `@grill-me` or `@setup-matt-pocock-skills`). Flows that read the issue tracker or domain docs (`code-review`, `to-spec`, `to-tickets`, `triage`, `wayfinder`, `implement`, `implement-spec`) expect the project config created by `setup-matt-pocock-skills` in `docs/agents/*`; ask before running setup because it writes `docs/agents/*`, may create tracker labels or a git remote, and edits root `AGENTS.md`.

**Model-invoked (may be selected automatically):**

| Skill ID | Use when |
| --- | --- |
| `code-review` | Review changes since a fixed point (commit, branch, tag, merge-base) on two axes: repo standards and the originating spec. |
| `codebase-design` | Design deep modules: interface/seam vocabulary, testability, AI-navigability, deepening opportunities. |
| `diagnosing-bugs` | Hard bug or performance regression needing a disciplined feedback-loop-first diagnosis. |
| `domain-modeling` | Sharpen project terminology and record decisions in `GLOSSARY.md` and `docs/adr/`. |
| `git-guardrails-claude-code` | Set up Claude Code hooks blocking dangerous git commands (push, reset --hard, clean, branch -D). |
| `grilling` | Relentless design-tree interview to stress-test a plan, decision, or idea; primitive behind the grill flows. |
| `migrate-to-shoehorn` | Replace `as` type assertions in tests with `@total-typescript/shoehorn` type-safe partials. |
| `perfect-docs` | Plan, write, restructure, or audit a library documentation site and keep examples true to source. |
| `pr` | Write a PR body with a minimal visual summary, before/after evidence, and merge-risk call. |
| `prototype` | Throwaway prototype to answer a state/logic or UI design question. |
| `research` | Research a question from high-trust primary sources and save a cited Markdown report in the repo. |
| `scaffold-exercises` | Create exercise directory structures with sections, problems, solutions, and explainers. |
| `tdd` | Test-driven development with a red-green-refactor loop for features, bugs, or integration tests. |
| `wizard` | Generate an interactive bash wizard for human-only setup steps (credentials, dashboards, migrations). |
| `writing-for-agents` | Create or edit agent-facing docs: skills, `AGENTS.md`/`CLAUDE.md`, reference docs. |

**User-invoked only (hidden; require explicit user request):**

| Skill ID | Use when |
| --- | --- |
| `ask-matt` | User asks which Matt skill or flow fits their situation. |
| `grill-me` | User wants a relentless interview to sharpen a plan or design (delegates to `grilling`). |
| `grill-with-docs` | Grilling session that also builds `GLOSSARY.md` and ADRs as decisions crystallize. |
| `setup-matt-pocock-skills` | One-time repo setup for issue tracker, triage labels, and domain doc layout. |
| `to-spec` | Turn the current conversation into a spec and publish it to the configured tracker. |
| `to-tickets` | Break a plan, spec, or conversation into tracer-bullet tickets with blocking edges. |
| `implement` | Implement a piece of work from a spec or ticket set. |
| `implement-spec` | Implement a whole spec on one branch with concurrent implementer subagents. |
| `improve-codebase-architecture` | Scan for deepening opportunities, produce an HTML report, then grill the chosen candidate. |
| `triage` | Move issues and external PRs through triage roles and write agent-ready briefs. |
| `wayfinder` | Plan work larger than one session as a shared map of decision tickets. |
| `retro` | Retrospective on a coding session with environment/tooling improvements. |
| `handoff` | Compact the current conversation into a handoff document for another agent. |
| `claude-handoff` | Hand off the current conversation to a fresh background agent. |
| `teach` | Teach the user a skill or concept over multiple sessions in this workspace. |
| `to-questionnaire` | Turn a decision into a Markdown questionnaire for someone else to fill in. |
| `wait-what` | Re-pitch the last message in plain English using project vocabulary when it didn't land. |
| `ea` | Executive assistant that remembers context across tasks. |
| `loop-me` | Interview the user to spec workflows they want to build in this workspace. |
| `setup-ts-deep-modules` | Wire dependency-cruiser so TypeScript packages are deep modules behind entry points. |
| `software-factory` | Design a software factory: its tasks and the services it plugs into. |
| `writing-beats` | Assemble raw writing material into a journey of beats. |
| `writing-fragments` | Mine raw writing fragments without imposing structure yet. |
| `writing-shape` | Shape raw writing material into an article, paragraph by paragraph. |

Upstream caveat: `research` spawns a background child agent without restricting agent type, so a child can recurse into another research run; tell the child not to spawn another subagent and stop duplicate research tasks (upstream issue #530).

In-progress (beta, unpromoted upstream) skills: model-invoked `perfect-docs`; user-invoked `claude-handoff`, `ea`, `loop-me`, `setup-ts-deep-modules`, `software-factory`, `writing-beats`, `writing-fragments`, `writing-shape`; prefer promoted skills unless the user asks for these.

### Commands (slash commands)

| Command | When / what it does |
| --- | --- |
| `/ponytail` or `/ponytail [lite\|full\|ultra\|off]` | Switch intensity level: `lite`, `full` (default), `ultra`, or `off`. Bare `/ponytail` re-enables at the default level if off; otherwise it keeps the current level (the level is visible in the injected ruleset). The default is configurable via `PONYTAIL_DEFAULT_MODE` or `${XDG_CONFIG_HOME:-~/.config}/ponytail/config.json` (Windows: `%APPDATA%\ponytail\config.json`); `/ponytail default <level>` saves a new default. |
| `/ponytail-review [target]` | Review current changes (`uncommitted`, `staged`, `branch`, a PR link, or named files) like the senior dev who gets paged when it breaks. Read-only report; changes no code. |
| `/ponytail-audit [folder]` | Audit the whole repo (or named folder), most important first. Read-only report. |
| `/ponytail-debt` | List every `shortcut:` (and legacy `ponytail:`) comment as a debt ledger. Read-only. |
| `/ponytail-gain` | Show the published benchmark scoreboard. One-shot, read-only. |
| `/ponytail-help` | Show the Ponytail quick reference. One-shot, read-only. |
| `/ponytail-task-to-pr <task>` | Turn a task (ticket/issue/text/PR link) into a reviewed GitHub PR: worktree, branch, tests, PR, and review rounds. **Call only when the user explicitly asks for this command; never auto-invoke.** |

## How the systems combine

1. **Superpowers = process.** For non-trivial work: brainstorm intent (`brainstorming`) → write an implementation plan (`writing-plans`) → set up an isolated workspace (`using-git-worktrees`; it asks consent) → implement task-by-task (`subagent-driven-development` or `executing-plans`) with `test-driven-development` → review (`requesting-code-review`, plus the `ponytail-review` skill; users can run `/ponytail-review`) → verify with evidence (`verification-before-completion`) → integrate (`finishing-a-development-branch`). For any bug or test failure, start with `systematic-debugging`.
2. **Ponytail = change discipline.** While implementing, take the first rung that fully works: does it need to exist → already in the codebase → standard library/platform → installed dependency → one line → minimum working code. No unrequested abstractions, wrappers, options, config, boilerplate, or dependencies. Deletion beats addition. Keep the codebase's existing structure and conventions.
3. **Never cut:** trust-boundary validation, error handling that prevents data loss, security, accessibility, real-hardware calibration, anything the user asked for, or the small test or assert-based self-check Ponytail requires for non-trivial logic (branch, loop, parser, money, security, new script/app). TDD tests are required, not bloat.
4. **Deliberate shortcuts** get one comment: `shortcut: <the limit>, <when to upgrade>`. `/ponytail-debt` harvests these later.
5. **Reply discipline (Ponytail):** end coding-task replies with one or two lines stating what was skipped or not checked, and any risk the user should know.
6. **Read-only Ponytail reports** (`/ponytail-review`, `/ponytail-audit`, `/ponytail-debt`, `/ponytail-gain`, `/ponytail-help`) never change code or the Ponytail mode. Offer fixes after reporting; apply them only when the user agrees or they are part of the agreed plan.
7. **No redundant loading:** the `using-superpowers` bootstrap (top-level sessions only; subagents skip it by design) and the active Ponytail ruleset (when not `off`) are injected automatically; do not reload `using-superpowers` with the `skill` tool. Skill IDs are bare names (no `superpowers:` prefix). Matt Pocock skills are never auto-injected; load only the relevant IDs when they fit.
8. **Matt Pocock = optional workflow library.** No ruleset is injected. Follow the invocation and overlap rules above, and do not duplicate a Superpowers/Ponytail step the task already covers.

## Commit messages

All commits MUST follow [Conventional Commits v1.0.0](https://www.conventionalcommits.org/en/v1.0.0/#specification):

- Format: `<type>[optional scope][!]: <description>` — for example `feat(lesson-02): add template control flow lesson`.
- Use `feat` for new features, `fix` for bug fixes, and other standard types (`docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`) as appropriate.
- Mark breaking changes with `!` before the colon and/or a `BREAKING CHANGE:` footer; put a blank line before the body and another before the footer section.

## OpenCode V2 tool mapping

- Load a skill → `skill` tool with the exact ID (for example `{"id": "brainstorming"}`). User-invoked Matt skills load only when the user references them (`@skill-id`); see the Matt section.
- Delegate a subagent → `subagent` tool with `agent: "general"` (or `"explore"` for read-only codebase searches); pass `sessionID` to continue the same child session.
- Track multi-step work → `todowrite` (enabled via `experimental.todo: true`).
- Read/write/edit/delete files → `read`, `write`, `edit`, `patch` (`patchText` when available; `patch` is model-dependent — when unavailable, use `write` for create/overwrite and `edit` for targeted changes); `shell` for commands and deletion.
- Code Mode → `execute` runs Code Mode JavaScript with `tools.*` (use `search` to discover tool signatures).
- Search → `grep`, `glob`; fetch a URL → `webfetch`; search the web → `websearch`.
