# OpenCode setup for AngularStudy

Project-level OpenCode V2 configuration, vendored so it is self-contained and pinned.

## Layout

```
AngularStudy/
├── AGENTS.md                         # skill/command routing rules (loaded by OpenCode)
└── .opencode/                        # OpenCode project config directory (auto-discovered)
    ├── opencode.json                 # loads the four local plugins + enables todowrite
    ├── README.md                     # this file
    ├── local-plugins/
    │   ├── vendor-skills/
    │   │   ├── index.js              # registers Matt + pstack skills via ctx.skill.transform
    │   │   └── index.test.js         # Bun self-test for loader, parser, visibility, collisions
    │   └── model-roles/
    │       ├── index.js              # assigns Go models to agents + injects routing policy
    │       └── index.test.js         # Bun self-test for model roles and policy hooks
    └── vendor/
        ├── superpowers/              # obra/superpowers v7.1.0
        │   ├── index.js              # local plugin directory entrypoint
        │   ├── .opencode/plugins/superpowers.js
        │   └── skills/               # 15 skills, registered via ctx.skill.transform
        ├── ponytail/                 # DietrichGebert/ponytail v5.4.0
        │   ├── .opencode/plugins/    # local plugin dir: index.js -> ponytail.mjs
        │   ├── .opencode/command/    # 7 slash commands
        │   ├── hooks/                # upstream hooks dir; OpenCode uses only ponytail-instructions.js + ponytail-config.js
        │   ├── skills/               # 7 skills
        │   └── AGENTS.upstream.md    # upstream compact ruleset reference (renamed from AGENTS.md)
        ├── mattpocock-skills/        # mattpocock/skills main @ 558baad (upstream tree; only AGENTS.md renamed)
        │   ├── skills/               # 39 skills (15 model-visible, 24 hidden upstream)
        │   └── AGENTS.upstream.md, docs/, scripts/, .agents/  # AGENTS.md renamed so it cannot be injected
        └── pstack/                   # backnotprop/pstack main @ dc8edf6 (unmodified upstream mirror)
            └── skills/               # 60 skills (1 model-visible: setup-pstack; 59 hidden upstream)
```

## Loaded plugins

`.opencode/opencode.json`:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": [
    "./vendor/superpowers",
    "./vendor/ponytail/.opencode/plugins",
    "./local-plugins/vendor-skills",
    "./local-plugins/model-roles"
  ],
  "experimental": {
    "todo": true
  }
}
```

- **Superpowers** — configured as the repository directory containing `index.js`, per upstream [`docs/README.opencode.md`](https://github.com/obra/superpowers/blob/v7.1.0/docs/README.opencode.md) ("For a local V2 installation, configure the repository directory containing `index.js`"). It registers all 15 skills and injects the `using-superpowers` bootstrap on `context`, `compaction`, and `generate` for top-level sessions only (child/subagent sessions skip it by design).
- **Ponytail** — configured as the checkout's `.opencode/plugins` directory, per upstream [`INSTALL.md`](https://github.com/DietrichGebert/ponytail/blob/v5.4.0/INSTALL.md) ("point it at the absolute path of the checkout's `.opencode/plugins` directory"). It registers the 7 `/ponytail*` commands and 7 skills, injects the ruleset on `context` and `compaction` requests while an active mode is on (silent when `off`), and persists the active level.
- **Matt Pocock skills and pstack** — `.opencode/local-plugins/vendor-skills/index.js` (project-owned plugin, outside vendor) reads both vendored `skills/` trees via `import.meta.url` and registers all skills through `ctx.skill.transform` (per [OpenCode plugins](https://opencode.ai/docs/plugins) and [skills](https://opencode.ai/docs/skills) docs). This keeps vendor trees intact, makes loading independent of the working directory, and avoids the old `skills` config path that disappeared when launched below repo root. No skill is hidden or disabled by our plugin: only upstream `disable-model-invocation: true` flags are honored (24 Matt hidden; 59 pstack hidden; `setup-pstack` stays visible). All registered skills remain loadable by exact ID/`@skill-id`; where vendor skill bodies mention `/skill-name`, use `@skill-name` in OpenCode. Two pstack names collide with Matt IDs, so the plugin registers them as `pstack-tdd` and `pstack-teach` while Matt keeps `tdd` and `teach`; every vendor skill remains registered. `setup-pstack` writes `~/.agents/pstack-models.md` outside this workspace — ask before running it; pstack works with defaults if the file is absent. `@setup-matt-pocock-skills` is optional and writes project docs (`docs/agents/*`) plus an `## Agent skills` block in the root `AGENTS.md`; it may also create tracker labels or add a git remote, so run it only when you want that setup. Matt's vendored tree matches upstream except `AGENTS.md` is renamed to `AGENTS.upstream.md` (same as Ponytail) so OpenCode's nested instruction discovery cannot inject it and waste tokens when an agent reads files inside the vendor folder; pstack's tree is byte-for-byte unmodified (it has no `AGENTS.md`). Do not run upstream helper scripts such as Matt's `scripts/link-skills.sh`; they write outside this workspace.
- All plugin paths resolve from the config file (`.opencode/`), so all four plugins load from `.opencode/` regardless of whether OpenCode starts at the repo root or a subdirectory (verified from root and `frontend/`).
- **Model roles** — `.opencode/local-plugins/model-roles/index.js` owns the OpenCode Go model chooser from plugin code instead of an `agents` block in `opencode.json`. Through `ctx.agent.transform` it assigns `build`/`plan`/`general`/`reviewer` → `opencode-go/deepseek-v4.1-flash#max` (`plan` uses DeepSeek because the live OpenCode v2.7.0 catalog does not expose `glm-5.3`), `explore`/`chore`/`compaction` → `opencode-go/hy4-flash#high`, `researcher` → `opencode-go/subq-savant-1.5#max`, and `worker` → `opencode-go/muse-ember-1.1#max`; it also defines the read-only `researcher`/`reviewer` and shell-capable `chore`/`worker` subagents, appending their permission rules to the host defaults so `.env` approval rules survive. Agent display names carry the action plus `provider/model#variant` (for example `Review · opencode-go/deepseek-v4.1-flash#max`). `subagent`/`task` invocation descriptions are prefixed with just `[provider/model#variant]` before execution so the model/effort is visible without repeating the agent action that OpenCode already prints (for example `General: [opencode-go/deepseek-v4.1-flash#max] review`); depending on the client, a parent tool-call card may still render the original pre-hook input, while the child invocation/start metadata gets the labeled description. Through `ctx.session.hook('context' | 'compaction' | 'generate')` it injects a policy telling agents to ignore creator-default model slugs in vendor skills, use only the configured Go roles, never pass a `model` argument to `subagent`, and route pstack roles through the configured agents; `ctx.tool.hook('execute.before')` strips `model` arguments from `subagent`/`task` calls and adds the description label; `ctx.session.hook('experimental.model.resolve')` pins managed agents to their configured role model within `opencode-go` and throws if another provider is selected, so explicitly switch back to an allowed Go model. The model catalog itself is not filtered, so other agents/providers remain unaffected for unmanaged agents. Vendor files stay untouched.

## Pinned versions

| Package                   | Release                                                     | Commit                                     |
| ------------------------- | ----------------------------------------------------------- | ------------------------------------------ |
| `obra/superpowers`        | `v7.1.0`                                                    | `522986dabe61efd8bee711a6ffe30df679cf6195` |
| `DietrichGebert/ponytail` | `v5.4.0`                                                    | `4b36f09c2754e7663f93afe1ee8b79b684e59356` |
| `mattpocock/skills`       | `main` (78 commits after tag `v1.3.2`)                      | `558baad362af1352fb24c7998d758ba15ed8d581` |
| `backnotprop/pstack`      | `main` (no release tags; mirror of `cursor/plugins/pstack`) | `dc8edf6e5e0dcff3bfd5ab6e4390916df0ad0c44` |

Vendored files:

- Superpowers: `index.js`, `package.json`, `LICENSE`, `.opencode/plugins/superpowers.js`, `skills/`.
- Ponytail: `.opencode/plugins/`, `.opencode/command/`, `hooks/` (upstream hooks directory; OpenCode's plugin uses only `hooks/ponytail-instructions.js` and `hooks/ponytail-config.js`, the rest is for other harnesses), `skills/`, `package.json`, `LICENSE`, `README.md`, `AGENTS.upstream.md` (upstream compact ruleset reference; renamed from upstream `AGENTS.md` so OpenCode's nested `AGENTS.md` discovery cannot inject it regardless of mode).
- Matt Pocock skills: the full upstream working tree at commit `558baad` (39 skills under `skills/`, plus `docs/`, `scripts/`, `.agents/`, plugin manifests, and LICENSE/MIT). Only upstream `AGENTS.md` is renamed to `AGENTS.upstream.md` so OpenCode cannot inject it.
- pstack: the full upstream working tree at commit `dc8edf6` (60 skills under `skills/`, plus `agents/`, `automations/`, `docs/`, manifests, and LICENSE/MIT), kept byte-for-byte unmodified.

## Verify loaded config

The `opencode api` CLI targets the server's default location (not the project), so verify with a private server started from this workspace:

```bash
cd "$(git rev-parse --show-toplevel)"
opencode serve --port 4099 --hostname 127.0.0.1 > .opencode/.verify.log 2>&1 &
VERIFY_PID=$!
until grep -q 'server password' .opencode/.verify.log 2>/dev/null; do sleep 0.2; done
PW=$(awk '/server password/{print $3}' .opencode/.verify.log)
until curl -s -u "opencode:$PW" http://127.0.0.1:4099/api/plugin | grep -q '"id":"ponytail"'; do sleep 0.2; done
curl -s -u "opencode:$PW" http://127.0.0.1:4099/api/plugin
curl -s -u "opencode:$PW" http://127.0.0.1:4099/api/agent
curl -s -u "opencode:$PW" http://127.0.0.1:4099/api/skill
curl -s -u "opencode:$PW" http://127.0.0.1:4099/api/command
kill "$VERIFY_PID"; rm -f .opencode/.verify.log
```

Plugin self-tests (Bun built-in, no extra dependencies):

```bash
bun test ./.opencode/local-plugins/vendor-skills/index.test.js
bun test ./.opencode/local-plugins/model-roles/index.test.js
```

Expected (verified with OpenCode v2.7.0, from repo root and `frontend/`): plugins `superpowers`, `ponytail`, `vendor-skills`, and `model-roles` active; 124 skills = 41 model-visible (15 Superpowers + 7 Ponytail + 15 Matt + 1 pstack + 3 OpenCode built-ins) + 83 hidden upstream (24 Matt + 59 pstack, `autoinvoke: false`); 11 commands (7 Ponytail + 4 built-ins: `automation`, `goal`, `init`, `review`). `/api/agent` includes `build`, `plan`, `explore`, `general`, `compaction`, `researcher`, `chore`, `worker`, and `reviewer` with the assigned Go models and action/model/variant names (for example `Review · opencode-go/deepseek-v4.1-flash#max`). pstack collision IDs: `pstack-tdd`, `pstack-teach`. Configured Ponytail commands: `ponytail`, `ponytail-audit`, `ponytail-debt`, `ponytail-gain`, `ponytail-help`, `ponytail-review`, `ponytail-task-to-pr`.

After changing plugins/config, reload the running OpenCode server with `/restart` in the TUI or `opencode service restart`; otherwise the existing server keeps its loaded plugin set. Fresh verification servers already pick up the new config.

## Updating

1. Clone the new tag (or commit for Matt Pocock skills / pstack) of the upstream repo into a temporary directory.
2. Replace the matching vendored files under `.opencode/vendor/` (keep the `AGENTS.md` → `AGENTS.upstream.md` rename for Ponytail and Matt Pocock skills; pstack has no `AGENTS.md`). Do not modify vendored content; loader changes belong in `.opencode/local-plugins/vendor-skills/index.js` and its test.
3. Update the version/commit table above.
4. Run `bun test ./.opencode/local-plugins/vendor-skills/index.test.js` and `bun test ./.opencode/local-plugins/model-roles/index.test.js`, plus the verification commands, then reload with `/restart` or `opencode service restart`.

Ponytail mode state is stored by the plugin at `${XDG_CONFIG_HOME:-~/.config}/opencode/.ponytail-active` when `/ponytail` commands are used. Default mode can be set with `PONYTAIL_DEFAULT_MODE` (`lite`, `full`, `ultra`, `off`) or `${XDG_CONFIG_HOME:-~/.config}/ponytail/config.json` (Windows: `%APPDATA%\ponytail\config.json`) (`{"defaultMode":"full"}`).
