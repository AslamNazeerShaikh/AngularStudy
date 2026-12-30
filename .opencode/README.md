# OpenCode setup for AngularStudy

Project-level OpenCode V2 configuration, vendored so it is self-contained and pinned.

## Layout

```
AngularStudy/
├── AGENTS.md                         # skill/command routing rules (loaded by OpenCode)
└── .opencode/                        # OpenCode project config directory (auto-discovered)
    ├── opencode.json                 # loads the three local plugins + enables todowrite
    ├── README.md                     # this file
    ├── local-plugins/
    │   └── mattpocock-skills/
    │       └── index.js              # registers vendor Matt skills via ctx.skill.transform; hides overlaps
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
        └── mattpocock-skills/        # mattpocock/skills main @ 558baad (upstream tree; only AGENTS.md renamed)
            ├── skills/               # 39 skills (9 model-visible, 30 hidden via plugin autoinvoke:false)
            └── AGENTS.upstream.md, docs/, scripts/, .agents/  # AGENTS.md renamed so it cannot be injected
```

## Loaded plugins

`.opencode/opencode.json`:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": [
    "./vendor/superpowers",
    "./vendor/ponytail/.opencode/plugins",
    "./local-plugins/mattpocock-skills"
  ],
  "experimental": {
    "todo": true
  }
}
```

- **Superpowers** — configured as the repository directory containing `index.js`, per upstream [`docs/README.opencode.md`](https://github.com/obra/superpowers/blob/v7.1.0/docs/README.opencode.md) ("For a local V2 installation, configure the repository directory containing `index.js`"). It registers all 15 skills and injects the `using-superpowers` bootstrap on `context`, `compaction`, and `generate` for top-level sessions only (child/subagent sessions skip it by design).
- **Ponytail** — configured as the checkout's `.opencode/plugins` directory, per upstream [`INSTALL.md`](https://github.com/DietrichGebert/ponytail/blob/v5.4.0/INSTALL.md) ("point it at the absolute path of the checkout's `.opencode/plugins` directory"). It registers the 7 `/ponytail*` commands and 7 skills, injects the ruleset on `context` and `compaction` requests while an active mode is on (silent when `off`), and persists the active level.
- **Matt Pocock skills** — `.opencode/local-plugins/mattpocock-skills/index.js` (project-owned plugin, outside vendor) reads the vendored `skills/` tree via `import.meta.url` and registers all 39 skills through `ctx.skill.transform` (per [OpenCode plugins](https://opencode.ai/docs/plugins) and [skills](https://opencode.ai/docs/skills) docs). This keeps the vendor tree intact, makes loading independent of the working directory, and avoids the old `skills` config path that disappeared when launched below repo root. Upstream hidden skills (24 with `disable-model-invocation: true`) stay hidden; the plugin also sets `autoinvoke: false` for 6 overlapping/non-OpenCode skills (`code-review`, `diagnosing-bugs`, `git-guardrails-claude-code`, `grilling`, `tdd`, `writing-for-agents`) so Superpowers/Ponytail own those flows. Hidden skills remain registered and load by exact ID/`@skill-id`; where upstream skill bodies mention `/skill-name`, use `@skill-name` in OpenCode. `@setup-matt-pocock-skills` is optional and writes project docs (`docs/agents/*`) plus an `## Agent skills` block in the root `AGENTS.md`; it may also create tracker labels or add a git remote, so run it only when you want that setup. The vendored tree matches upstream except `AGENTS.md` is renamed to `AGENTS.upstream.md` (same as Ponytail) so OpenCode's nested instruction discovery cannot inject it and waste tokens when an agent reads files inside the vendor folder. Do not run upstream helper scripts such as `scripts/link-skills.sh`; they write to `~/.claude/skills` and `~/.agents/skills` outside this workspace.
- All plugin paths resolve from the config file (`.opencode/`), so all three plugins load from `.opencode/` regardless of whether OpenCode starts at the repo root or a subdirectory (verified from root and `frontend/`).

## Pinned versions

| Package | Release | Commit |
| --- | --- | --- |
| `obra/superpowers` | `v7.1.0` | `522986dabe61efd8bee711a6ffe30df679cf6195` |
| `DietrichGebert/ponytail` | `v5.4.0` | `4b36f09c2754e7663f93afe1ee8b79b684e59356` |
| `mattpocock/skills` | `main` (78 commits after tag `v1.3.2`) | `558baad362af1352fb24c7998d758ba15ed8d581` |

Vendored files:

- Superpowers: `index.js`, `package.json`, `LICENSE`, `.opencode/plugins/superpowers.js`, `skills/`.
- Ponytail: `.opencode/plugins/`, `.opencode/command/`, `hooks/` (upstream hooks directory; OpenCode's plugin uses only `hooks/ponytail-instructions.js` and `hooks/ponytail-config.js`, the rest is for other harnesses), `skills/`, `package.json`, `LICENSE`, `README.md`, `AGENTS.upstream.md` (upstream compact ruleset reference; renamed from upstream `AGENTS.md` so OpenCode's nested `AGENTS.md` discovery cannot inject it regardless of mode).
- Matt Pocock skills: the full upstream working tree at commit `558baad` (39 skills under `skills/`, plus `docs/`, `scripts/`, `.agents/`, plugin manifests, and LICENSE/MIT). Only upstream `AGENTS.md` is renamed to `AGENTS.upstream.md` so OpenCode cannot inject it.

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
curl -s -u "opencode:$PW" http://127.0.0.1:4099/api/skill
curl -s -u "opencode:$PW" http://127.0.0.1:4099/api/command
kill "$VERIFY_PID"; rm -f .opencode/.verify.log
```

Expected (verified with OpenCode v2.7.0, from repo root and `frontend/`): plugins `superpowers`, `ponytail`, and `mattpocock-skills` active; 64 skills = 34 model-visible (15 Superpowers + 7 Ponytail + 9 Matt + 3 OpenCode built-ins) + 30 hidden Matt skills (`autoinvoke: false`); 11 commands (7 Ponytail + 4 built-ins: `automation`, `goal`, `init`, `review`). Configured Ponytail commands: `ponytail`, `ponytail-audit`, `ponytail-debt`, `ponytail-gain`, `ponytail-help`, `ponytail-review`, `ponytail-task-to-pr`.

After changing plugins/config, reload the running OpenCode server with `/restart` in the TUI or `opencode service restart`; otherwise the existing server keeps its loaded plugin set. Fresh verification servers already pick up the new config.

## Updating

1. Clone the new tag (or commit for Matt Pocock skills) of the upstream repo into a temporary directory.
2. Replace the matching vendored files under `.opencode/vendor/` (keep the `AGENTS.md` → `AGENTS.upstream.md` rename for both Ponytail and Matt Pocock skills). Do not modify the vendored content; adapter changes belong in `.opencode/local-plugins/mattpocock-skills/index.js`.
3. Update the version/commit table above.
4. Re-run the verification commands, then reload with `/restart` or `opencode service restart`.

Ponytail mode state is stored by the plugin at `${XDG_CONFIG_HOME:-~/.config}/opencode/.ponytail-active` when `/ponytail` commands are used. Default mode can be set with `PONYTAIL_DEFAULT_MODE` (`lite`, `full`, `ultra`, `off`) or `${XDG_CONFIG_HOME:-~/.config}/ponytail/config.json` (Windows: `%APPDATA%\ponytail\config.json`) (`{"defaultMode":"full"}`).
