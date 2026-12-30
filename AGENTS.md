# Agent Instructions — Skills & Commands

This workspace is configured with two complementary OpenCode skill systems, vendored under `.opencode/vendor/` and loaded by `.opencode/opencode.json`:

- **Superpowers** (`obra/superpowers` v7.1.0) — software-development process skills (brainstorming → planning → TDD → debugging → review → verification → finishing). Its `using-superpowers` bootstrap is injected automatically into top-level sessions.
- **Ponytail** (`DietrichGebert/ponytail` v5.4.0) — "lazy senior dev" minimal-change ruleset, `/ponytail*` commands, and matching skills. Its ruleset is injected on context and compaction requests while an active mode is on (silent when `off`) and its commands/skills are registered by the plugin.

## Workspace boundaries — never make a mess in the system

- **Do all work inside the current working directory or the current repo's working directory.** Never create, modify, or delete files, directories, caches, config, or installed packages anywhere else on the system (home directory, `/tmp`, global tool directories, other projects). Plugin-managed OpenCode/Ponytail state under the OpenCode config directories is expected and not "mess"; skill-driven artifacts that default outside the workspace (e.g. `~/.superpowers/` or `/tmp`) must be redirected into the workspace or approved by the user first.
- Keep dependencies, caches, temporary files, logs, and build output inside the workspace. When a tool insists on writing outside, redirect its cache/temp/home paths into the workspace (prefer tool-specific variables like `BUN_INSTALL_CACHE_DIR`, `TMPDIR`, `XDG_CACHE_HOME`; use `HOME` only as a last resort because it hides global git/ssh/gh config and credentials).
- Never install global packages or change system/global configuration unless the user explicitly asks. If a task seems to require it, stop and ask first.
- Clean up temporary files, logs, and helper scripts you created before finishing; leave only intended project files.
- Do not leave background servers or processes running after you finish using them (verification or manual testing).

## Always route through the right skill or command

Before acting on a request, check the tables below. When a skill applies, load it with OpenCode's native `skill` tool using the exact skill ID **before** doing the work (you can also reference it as `@skill-id` in a prompt). Skills are mandatory workflows, not optional suggestions. Never claim a skill was used unless you loaded it and followed it.

Do not force ceremony on trivial work: a one-line answer, typo fix, or tiny self-contained fix does not need a brainstorming document or an implementation plan. Superpowers explicitly allows small fixes to skip the design doc and plan — show the proposed edits and wait for approval. Ponytail's change discipline applies to coding work while Ponytail is active (the default).

### Subagents — apply skills to every task and subtask

Every subagent is responsible for applying this routing discipline to its own work, not just the main session:

- Before acting, check the available skills and load every skill that applies to the assigned task **and to each distinct subtask or action** it performs, using the `skill` tool with the exact ID.
- Use the most appropriate available skills for each task and subtask to get the best outcome at the lowest effort and highest accuracy. Do not load irrelevant skills, and do not skip an applicable one.
- Skill choices do not carry over from the parent session: the parent should name relevant skill IDs in the dispatch, and the subagent must still load them itself.
- All registered skills are available to subagents via the `skill` tool, but subagents do not receive the `using-superpowers` bootstrap (top-level sessions only; subagents skip it by design — do not load `using-superpowers` yourself).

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

## How the two systems combine

1. **Superpowers = process.** For non-trivial work: brainstorm intent (`brainstorming`) → write an implementation plan (`writing-plans`) → set up an isolated workspace (`using-git-worktrees`; it asks consent) → implement task-by-task (`subagent-driven-development` or `executing-plans`) with `test-driven-development` → review (`requesting-code-review`, plus the `ponytail-review` skill; users can run `/ponytail-review`) → verify with evidence (`verification-before-completion`) → integrate (`finishing-a-development-branch`). For any bug or test failure, start with `systematic-debugging`.
2. **Ponytail = change discipline.** While implementing, take the first rung that fully works: does it need to exist → already in the codebase → standard library/platform → installed dependency → one line → minimum working code. No unrequested abstractions, wrappers, options, config, boilerplate, or dependencies. Deletion beats addition. Keep the codebase's existing structure and conventions.
3. **Never cut:** trust-boundary validation, error handling that prevents data loss, security, accessibility, real-hardware calibration, anything the user asked for, or the small test or assert-based self-check Ponytail requires for non-trivial logic (branch, loop, parser, money, security, new script/app). TDD tests are required, not bloat.
4. **Deliberate shortcuts** get one comment: `shortcut: <the limit>, <when to upgrade>`. `/ponytail-debt` harvests these later.
5. **Reply discipline (Ponytail):** end coding-task replies with one or two lines stating what was skipped or not checked, and any risk the user should know.
6. **Read-only Ponytail reports** (`/ponytail-review`, `/ponytail-audit`, `/ponytail-debt`, `/ponytail-gain`, `/ponytail-help`) never change code or the Ponytail mode. Offer fixes after reporting; apply them only when the user agrees or they are part of the agreed plan.
7. **No redundant loading:** the `using-superpowers` bootstrap (top-level sessions only; subagents skip it by design) and the active Ponytail ruleset (when not `off`) are injected automatically; do not reload `using-superpowers` with the `skill` tool. Skill IDs are bare names (no `superpowers:` prefix).

## Commit messages

All commits MUST follow [Conventional Commits v1.0.0](https://www.conventionalcommits.org/en/v1.0.0/#specification):

- Format: `<type>[optional scope][!]: <description>` — for example `feat(lesson-02): add template control flow lesson`.
- Use `feat` for new features, `fix` for bug fixes, and other standard types (`docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`) as appropriate.
- Mark breaking changes with `!` before the colon and/or a `BREAKING CHANGE:` footer; put a blank line before the body and another before the footer section.

## OpenCode V2 tool mapping

- Load a skill → `skill` tool with the exact ID (for example `{"id": "brainstorming"}`).
- Delegate a subagent → `subagent` tool with `agent: "general"` (or `"explore"` for read-only codebase searches); pass `sessionID` to continue the same child session.
- Track multi-step work → `todowrite` (enabled via `experimental.todo: true`).
- Read/write/edit/delete files → `read`, `write`, `edit`, `patch` (`patchText` when available; `patch` is model-dependent — when unavailable, use `write` for create/overwrite and `edit` for targeted changes); `shell` for commands and deletion.
- Code Mode → `execute` runs Code Mode JavaScript with `tools.*` (use `search` to discover tool signatures).
- Search → `grep`, `glob`; fetch a URL → `webfetch`; search the web → `websearch`.
