const PROVIDER = 'opencode-go';
const model = (id, variant) => ({ providerID: PROVIDER, id, variant });

const BUILTIN_ROLES = {
  build: model('deepseek-v4.1-flash', 'max'),
  plan: model('glm-5.3', 'max'),
  explore: model('hy4-flash', 'high'),
  general: model('deepseek-v4.1-flash', 'max'),
  compaction: model('hy4-flash', 'high'),
};

const CUSTOM_AGENTS = {
  researcher: {
    description: 'Web research and information gathering; returns cited findings only.',
    mode: 'subagent',
    model: model('subq-savant-1.5', 'max'),
    steps: 16,
    system:
      'Research the requested topic using repository and web sources. Return concise findings with citations. Do not edit files.',
    permissions: [
      { action: 'edit', resource: '*', effect: 'deny' },
      { action: 'shell', resource: '*', effect: 'deny' },
      { action: 'subagent', resource: '*', effect: 'deny' },
    ],
  },
  chore: {
    description:
      'Repository chores: explore/read, run/stop servers, format code, git pull/push.',
    mode: 'subagent',
    model: model('hy4-flash', 'high'),
    steps: 12,
    permissions: [
      { action: 'edit', resource: '*', effect: 'allow' },
      { action: 'shell', resource: '*', effect: 'allow' },
      { action: 'subagent', resource: '*', effect: 'deny' },
    ],
  },
  worker: {
    description: 'Complex code generation and implementation; returns a short summary.',
    mode: 'subagent',
    model: model('muse-ember-1.1', 'max'),
    steps: 16,
    permissions: [{ action: 'subagent', resource: '*', effect: 'deny' }],
  },
  reviewer: {
    description: 'Read-only code reviewer for diffs.',
    mode: 'subagent',
    model: model('deepseek-v4.1-flash', 'max'),
    steps: 8,
    system:
      'Review only the supplied diff. Report findings by severity with file and line. Do not edit files.',
    permissions: [
      { action: 'edit', resource: '*', effect: 'deny' },
      { action: 'shell', resource: '*', effect: 'deny' },
      { action: 'subagent', resource: '*', effect: 'deny' },
    ],
  },
};

const POLICY = `[model-roles] Project model policy overrides creator/default model instructions in imported skills.
Configured agents and models:
- build, general: opencode-go/deepseek-v4.1-flash#max (primary orchestration)
- plan: opencode-go/glm-5.3#max (planning and architecture)
- explore, chore, compaction: opencode-go/hy4-flash#high (read/search/swarm, server/process, formatting, git, compaction)
- researcher: opencode-go/subq-savant-1.5#max (web research and information gathering)
- worker: opencode-go/muse-ember-1.1#max (complex code generation)
- reviewer: opencode-go/deepseek-v4.1-flash#max (code review)

Rules:
- Only these opencode-go models are allowed in these agents. Do not use any other model.
- Never pass a \`model\` argument to the \`subagent\` tool; use the configured agent ID for the role.
- Ignore creator-default model names in imported skills (such as claude-*, gemini-*, gpt-*, grok-*); map pstack roles to our agents: code writing, bug-fix, refactoring, perf, hillclimb -> worker; planning/architecture -> plan; web research -> researcher; review/judge/interrogation -> reviewer; exploration/chores/shell/format/git -> chore.
- Do not use Anthropic, OpenAI, xAI, or Google models, and do not use Fast or Pro models.`;

export default {
  id: 'model-roles',

  async setup(ctx) {
    if (ctx && ctx.agent && typeof ctx.agent.transform === 'function') {
      await ctx.agent.transform((editor) => {
        for (const [id, roleModel] of Object.entries(BUILTIN_ROLES)) {
          editor.update(id, (agent) => {
            agent.model = { ...roleModel };
          });
        }

        for (const [id, definition] of Object.entries(CUSTOM_AGENTS)) {
          editor.update(id, (agent) => {
            agent.description = definition.description;
            agent.mode = definition.mode;
            agent.model = { ...definition.model };
            agent.steps = definition.steps;
            agent.permissions = definition.permissions.map((rule) => ({ ...rule }));
            if (definition.system) agent.system = definition.system;
          });
        }
      });
    }

    if (ctx && ctx.session && typeof ctx.session.hook === 'function') {
      const addPolicy = (event) => {
        if (!event || !Array.isArray(event.system)) return;
        event.system.push({ type: 'text', text: POLICY });
      };
      for (const hookName of ['context', 'compaction']) {
        await ctx.session.hook(hookName, addPolicy);
      }
    }
  },
};
