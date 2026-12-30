const PROVIDER = 'opencode-go';
const model = (id, variant) => ({ providerID: PROVIDER, id, variant });

const MODELS = {
  orchestrator: model('deepseek-v4.1-flash', 'max'),
  quick: model('hy4-flash', 'high'),
  research: model('subq-savant-1.5', 'max'),
  codegen: model('muse-ember-1.1', 'max'),
};

const BUILTIN_ROLES = {
  build: {
    action: 'Build',
    model: MODELS.orchestrator,
    note: 'primary orchestration',
  },
  plan: {
    action: 'Plan',
    model: MODELS.orchestrator,
    note: 'planning and architecture',
  },
  explore: {
    action: 'Explore',
    model: MODELS.quick,
    note: 'read/search/swarm',
  },
  general: {
    action: 'General',
    model: MODELS.orchestrator,
    note: 'primary orchestration',
  },
  compaction: { action: 'Compaction', model: MODELS.quick, note: 'compaction' },
};

const CUSTOM_AGENTS = {
  researcher: {
    action: 'Research',
    description: 'Web research and information gathering; returns cited findings only.',
    mode: 'subagent',
    model: MODELS.research,
    note: 'web research and information gathering',
    steps: 16,
    system:
      'Research the requested topic using repository and web sources. Return concise findings with citations. Do not edit files.',
    permissions: [
      { action: 'edit', resource: '*', effect: 'deny' },
      { action: 'shell', resource: '*', effect: 'deny' },
      { action: 'subagent', resource: '*', effect: 'deny' },
      { action: 'opencode_api', resource: '*', effect: 'deny' },
    ],
  },
  chore: {
    action: 'Chores',
    description: 'Repository chores: explore/read, run/stop servers, format code, git pull/push.',
    mode: 'subagent',
    model: MODELS.quick,
    note: 'server/process, formatting, git, and other chores',
    steps: 12,
    system:
      'Handle only the requested repository chore. Do not spawn subagents. Report failed or unsafe commands instead of retrying blindly.',
    permissions: [
      { action: 'edit', resource: '*', effect: 'allow' },
      { action: 'shell', resource: '*', effect: 'allow' },
      { action: 'subagent', resource: '*', effect: 'deny' },
    ],
  },
  worker: {
    action: 'Codegen',
    description: 'Complex code generation and implementation; returns a short summary.',
    mode: 'subagent',
    model: MODELS.codegen,
    note: 'complex code generation',
    steps: 16,
    system:
      'Implement the requested code changes within the supplied scope. Run relevant tests when available. Return a concise summary of changes and verification.',
    permissions: [{ action: 'subagent', resource: '*', effect: 'deny' }],
  },
  reviewer: {
    action: 'Review',
    description: 'Read-only code reviewer for diffs.',
    mode: 'subagent',
    model: MODELS.orchestrator,
    note: 'code review',
    steps: 8,
    system:
      'Review only the supplied diff. Report findings by severity with file and line. Do not edit files.',
    permissions: [
      { action: 'edit', resource: '*', effect: 'deny' },
      { action: 'shell', resource: '*', effect: 'deny' },
      { action: 'subagent', resource: '*', effect: 'deny' },
      { action: 'opencode_api', resource: '*', effect: 'deny' },
    ],
  },
};

const ALL_ROLES = Object.assign(Object.create(null), BUILTIN_ROLES, CUSTOM_AGENTS);

function roleFor(id) {
  return typeof id === 'string' && Object.hasOwn(ALL_ROLES, id) ? ALL_ROLES[id] : undefined;
}

function modelLabel(model) {
  const variant = model.variant ? `#${model.variant}` : '';
  return `${PROVIDER}/${model.id}${variant}`;
}

function roleLabel(role) {
  return `${role.action} · ${modelLabel(role.model)}`;
}

const POLICY = [
  '[model-roles] Project model policy overrides creator/default model instructions in imported skills.',
  'Configured agents and models:',
  ...Object.entries(ALL_ROLES).map(
    ([id, role]) => `- ${id}: ${PROVIDER}/${role.model.id}#${role.model.variant} (${role.note})`,
  ),
  '',
  'Rules:',
  '- Only these opencode-go models are allowed in these agents. Do not use any other model.',
  '- Never pass a `model` argument to the `subagent` tool; use the configured agent ID for the role.',
  '- Ignore creator-default model names in imported skills. Use only the configured opencode-go roles above. Map pstack roles to our agents: feature/refactoring/bug-fix/perf-issue/hillclimb -> worker; swarm workers -> worker; arena runners -> worker; planning/architecture -> plan; judgment and prose -> plan; web research -> researcher; review/judge/interrogation -> reviewer; arena cross-judge pool -> reviewer; interrogate reviewers -> reviewer; exploration/chores/shell/format/git -> chore.',
  '- Do not use any other provider or unlisted model, and do not use Fast or Pro models.',
].join('\n');

function addPolicy(event) {
  if (!event || !Array.isArray(event.system)) return;
  event.system.push({ type: 'text', text: POLICY });
}

function pinRoleModel(event) {
  if (!event || !event.model) return;
  const role = roleFor(event.agent);
  if (!role) return;
  if (event.model.providerID !== PROVIDER) {
    throw new Error(
      `[model-roles] agent "${event.agent}" is restricted to ${PROVIDER}; selected ${event.model.providerID}/${event.model.id}`,
    );
  }
  event.model = { ...role.model };
}

function normalizeSubagentInput(event) {
  if (!event || (event.tool !== 'subagent' && event.tool !== 'task')) return;
  if (!event.input || typeof event.input !== 'object') return;

  const input = { ...event.input };
  let changed = false;

  if ('model' in input) {
    delete input.model;
    changed = true;
  }

  const agentId = event.tool === 'task' ? input.subagent_type : input.agent;
  const role = roleFor(agentId);
  if (role) {
    const prefix = `[${modelLabel(role.model)}]`;
    const description = typeof input.description === 'string' ? input.description.trim() : '';
    if (!description.startsWith(prefix)) {
      input.description = description ? `${prefix} ${description}` : prefix;
      changed = true;
    }
  }

  if (!changed) return;
  try {
    event.input = input;
  } catch {
    if ('model' in event.input) delete event.input.model;
    if ('description' in input) event.input.description = input.description;
  }
}

const SESSION_HOOKS = {
  context: addPolicy,
  compaction: addPolicy,
  generate: addPolicy,
  'experimental.model.resolve': pinRoleModel,
};

export default {
  id: 'model-roles',

  async setup(ctx) {
    if (ctx && ctx.agent && typeof ctx.agent.transform === 'function') {
      try {
        await ctx.agent.transform((editor) => {
          for (const [id, role] of Object.entries(BUILTIN_ROLES)) {
            try {
              editor.update(id, (agent) => {
                agent.name = roleLabel(role);
                agent.model = { ...role.model };
              });
            } catch (err) {
              console.error(`[model-roles] built-in agent "${id}" rejected, skipping:`, err);
            }
          }

          for (const [id, definition] of Object.entries(CUSTOM_AGENTS)) {
            try {
              editor.update(id, (agent) => {
                agent.name = roleLabel(definition);
                agent.description = definition.description;
                agent.mode = definition.mode;
                agent.model = { ...definition.model };
                agent.steps = definition.steps;
                agent.permissions.push(...definition.permissions.map((rule) => ({ ...rule })));
                if (definition.system) agent.system = definition.system;
              });
            } catch (err) {
              console.error(`[model-roles] custom agent "${id}" rejected, skipping:`, err);
            }
          }
        });
      } catch (err) {
        console.error(
          '[model-roles] agent transform failed, continuing without agent models:',
          err,
        );
      }
    }

    if (ctx && ctx.session && typeof ctx.session.hook === 'function') {
      for (const [hookName, handler] of Object.entries(SESSION_HOOKS)) {
        try {
          await ctx.session.hook(hookName, handler);
        } catch (err) {
          console.error(`[model-roles] session hook "${hookName}" failed:`, err);
        }
      }
    }

    if (ctx && ctx.tool && typeof ctx.tool.hook === 'function') {
      try {
        await ctx.tool.hook('execute.before', normalizeSubagentInput);
      } catch (err) {
        console.error('[model-roles] tool hook "execute.before" failed:', err);
      }
    }
  },
};
