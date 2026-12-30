import { expect, test } from 'bun:test';
import plugin from './index.js';

const DEFAULT_RULES = [
  { action: '*', resource: '*', effect: 'allow' },
  { action: 'read', resource: '*.env', effect: 'ask' },
  { action: 'read', resource: '*.env.*', effect: 'ask' },
  { action: 'read', resource: '*.env.example', effect: 'allow' },
];

function makeAgent(id, overrides = {}) {
  return {
    id,
    name: id,
    request: { settings: {}, headers: {}, body: {} },
    description: `${id} built-in`,
    mode: 'primary',
    hidden: false,
    permissions: structuredClone(DEFAULT_RULES),
    ...overrides,
  };
}

function makeEditor(initialAgents = {}, failIds = new Set()) {
  const agents = new Map(
    Object.entries(initialAgents).map(([id, agent]) => [id, structuredClone(agent)]),
  );

  return {
    agents,
    get: (id) => agents.get(id),
    update(id, fn) {
      if (failIds.has(id)) throw new Error(`agent ${id} rejected`);
      const agent = agents.get(id) ?? makeAgent(id);
      fn(agent);
      agents.set(id, agent);
    },
  };
}

async function runSetup({
  initialAgents = {},
  failAgentIds = [],
  failTransform = false,
  failHooks = [],
  failToolHooks = [],
} = {}) {
  const editor = makeEditor(initialAgents, new Set(failAgentIds));
  const hooks = new Map();
  const toolHooks = new Map();
  await plugin.setup({
    agent: {
      transform: async (cb) => {
        if (failTransform) throw new Error('agent transform failed');
        cb(editor);
      },
    },
    session: {
      hook: async (name, cb) => {
        if (failHooks.includes(name)) throw new Error(`hook ${name} failed`);
        hooks.set(name, cb);
      },
    },
    tool: {
      hook: async (name, cb) => {
        if (failToolHooks.includes(name)) throw new Error(`tool hook ${name} failed`);
        toolHooks.set(name, cb);
      },
    },
  });
  return { editor, hooks, toolHooks };
}

async function silenceErrors(fn) {
  const original = console.error;
  console.error = () => {};
  try {
    return await fn();
  } finally {
    console.error = original;
  }
}

const model = (id, variant) => ({ providerID: 'opencode-go', id, variant });

test('assigns allowed models to built-in agents without overwriting their other fields', async () => {
  const { editor } = await runSetup({
    initialAgents: {
      build: makeAgent('build', {
        description: 'Build custom',
        permissions: [{ action: 'shell', resource: '*', effect: 'allow' }],
      }),
      plan: makeAgent('plan'),
      explore: makeAgent('explore', { mode: 'subagent' }),
      general: makeAgent('general', { mode: 'subagent' }),
      compaction: makeAgent('compaction', { hidden: true }),
    },
  });

  expect(editor.agents.get('build').model).toEqual(model('deepseek-v4.1-flash', 'max'));
  expect(editor.agents.get('build').description).toBe('Build custom');
  expect(editor.agents.get('build').permissions).toEqual([
    { action: 'shell', resource: '*', effect: 'allow' },
  ]);
  expect(editor.agents.get('plan').model).toEqual(model('deepseek-v4.1-flash', 'max'));
  expect(editor.agents.get('explore').model).toEqual(model('hy4-flash', 'high'));
  expect(editor.agents.get('explore').mode).toBe('subagent');
  expect(editor.agents.get('general').model).toEqual(model('deepseek-v4.1-flash', 'max'));
  expect(editor.agents.get('compaction').model).toEqual(model('hy4-flash', 'high'));
  expect(editor.agents.get('compaction').hidden).toBe(true);
});

test('registers custom research, chore, codegen, and review agents with allowed models', async () => {
  const { editor } = await runSetup();

  const researcher = editor.agents.get('researcher');
  expect(researcher.model).toEqual(model('subq-savant-1.5', 'max'));
  expect(researcher.mode).toBe('subagent');
  expect(researcher.steps).toBe(16);
  expect(researcher.description).toContain('research');
  expect(researcher.system).toContain('Do not edit files');
  expect(researcher.permissions).toEqual([
    ...DEFAULT_RULES,
    { action: 'edit', resource: '*', effect: 'deny' },
    { action: 'shell', resource: '*', effect: 'deny' },
    { action: 'subagent', resource: '*', effect: 'deny' },
    { action: 'opencode_api', resource: '*', effect: 'deny' },
  ]);

  const chore = editor.agents.get('chore');
  expect(chore.model).toEqual(model('hy4-flash', 'high'));
  expect(chore.mode).toBe('subagent');
  expect(chore.steps).toBe(12);
  expect(chore.system).toContain('Do not spawn subagents');
  expect(chore.permissions).toEqual([
    ...DEFAULT_RULES,
    { action: 'edit', resource: '*', effect: 'allow' },
    { action: 'shell', resource: '*', effect: 'allow' },
    { action: 'subagent', resource: '*', effect: 'deny' },
  ]);

  const worker = editor.agents.get('worker');
  expect(worker.model).toEqual(model('muse-ember-1.1', 'max'));
  expect(worker.mode).toBe('subagent');
  expect(worker.steps).toBe(16);
  expect(worker.system).toContain('Implement the requested code changes');
  expect(worker.permissions).toEqual([
    ...DEFAULT_RULES,
    { action: 'subagent', resource: '*', effect: 'deny' },
  ]);

  const reviewer = editor.agents.get('reviewer');
  expect(reviewer.model).toEqual(model('deepseek-v4.1-flash', 'max'));
  expect(reviewer.mode).toBe('subagent');
  expect(reviewer.steps).toBe(8);
  expect(reviewer.system).toContain('Do not edit files');
  expect(reviewer.permissions).toEqual([
    ...DEFAULT_RULES,
    { action: 'edit', resource: '*', effect: 'deny' },
    { action: 'shell', resource: '*', effect: 'deny' },
    { action: 'subagent', resource: '*', effect: 'deny' },
    { action: 'opencode_api', resource: '*', effect: 'deny' },
  ]);
});

test('injects the allowed model policy into context, compaction, and generate prompts', async () => {
  const { editor, hooks } = await runSetup();
  expect([...hooks.keys()].sort()).toEqual([
    'compaction',
    'context',
    'experimental.model.resolve',
    'generate',
  ]);

  for (const hookName of ['context', 'compaction', 'generate']) {
    const event = { system: [] };
    await hooks.get(hookName)(event);
    expect(event.system).toHaveLength(1);
    expect(event.system[0].type).toBe('text');
    const text = event.system[0].text;
    expect(text).toContain('[model-roles]');
    expect(text).toContain('Never pass a `model` argument to the `subagent` tool');
    expect(text).toContain('Ignore creator-default model names');
    expect(text).toContain('Use only the configured opencode-go roles above');
    expect(text).toContain('Do not use any other provider or unlisted model');
    expect(text).toContain('Fast or Pro');
    for (const [mapping, target] of [
      ['feature/refactoring/bug-fix/perf-issue/hillclimb -> worker', 'worker'],
      ['swarm workers -> worker', 'worker'],
      ['arena runners -> worker', 'worker'],
      ['planning/architecture -> plan', 'plan'],
      ['judgment and prose -> plan', 'plan'],
      ['web research -> researcher', 'researcher'],
      ['review/judge/interrogation -> reviewer', 'reviewer'],
      ['arena cross-judge pool -> reviewer', 'reviewer'],
      ['interrogate reviewers -> reviewer', 'reviewer'],
      ['exploration/chores/shell/format/git -> chore', 'chore'],
    ]) {
      expect(text).toContain(mapping);
      expect(editor.agents.get(target)).toBeDefined();
    }
  }
});

test('pins managed agents to their role model during model resolution', async () => {
  const { hooks } = await runSetup();
  const resolve = hooks.get('experimental.model.resolve');

  const workerEvent = {
    agent: 'worker',
    model: { providerID: 'opencode-go', id: 'hy4-flash', variant: 'high' },
  };
  await resolve(workerEvent);
  expect(workerEvent.model).toEqual(model('muse-ember-1.1', 'max'));

  const buildEvent = {
    agent: 'build',
    model: { providerID: 'opencode-go', id: 'hy4-flash', variant: 'high' },
  };
  await resolve(buildEvent);
  expect(buildEvent.model).toEqual(model('deepseek-v4.1-flash', 'max'));

  const otherAgent = {
    agent: 'title',
    model: { providerID: 'opencode-go', id: 'hy4-flash', variant: 'high' },
  };
  await resolve(otherAgent);
  expect(otherAgent.model).toEqual({
    providerID: 'opencode-go',
    id: 'hy4-flash',
    variant: 'high',
  });

  const inheritedAgent = {
    agent: 'toString',
    model: { providerID: 'opencode-go', id: 'hy4-flash', variant: 'high' },
  };
  await resolve(inheritedAgent);
  expect(inheritedAgent.model).toEqual({
    providerID: 'opencode-go',
    id: 'hy4-flash',
    variant: 'high',
  });
});

test('rejects cross-provider model resolution for managed agents', async () => {
  const { hooks } = await runSetup();
  const resolve = hooks.get('experimental.model.resolve');
  const workerEvent = {
    agent: 'worker',
    model: { providerID: 'forbidden', id: 'unlisted-model', variant: 'max' },
  };

  expect(() => resolve(workerEvent)).toThrow(/restricted to opencode-go/);
});

test('policy text stays in sync with every configured agent model', async () => {
  const { editor, hooks } = await runSetup();
  const event = { system: [] };
  await hooks.get('context')(event);
  const text = event.system[0].text;

  for (const id of [
    'build',
    'general',
    'plan',
    'explore',
    'compaction',
    'researcher',
    'chore',
    'worker',
    'reviewer',
  ]) {
    const { providerID, id: modelId, variant } = editor.agents.get(id).model;
    expect(text).toContain(`- ${id}: ${providerID}/${modelId}#${variant}`);
  }
});

test('names every agent with action, model, and effort', async () => {
  const { editor } = await runSetup();
  const expected = {
    build: 'Build · opencode-go/deepseek-v4.1-flash#max',
    general: 'General · opencode-go/deepseek-v4.1-flash#max',
    plan: 'Plan · opencode-go/deepseek-v4.1-flash#max',
    explore: 'Explore · opencode-go/hy4-flash#high',
    compaction: 'Compaction · opencode-go/hy4-flash#high',
    researcher: 'Research · opencode-go/subq-savant-1.5#max',
    chore: 'Chores · opencode-go/hy4-flash#high',
    worker: 'Codegen · opencode-go/muse-ember-1.1#max',
    reviewer: 'Review · opencode-go/deepseek-v4.1-flash#max',
  };
  for (const [id, name] of Object.entries(expected)) {
    expect(editor.agents.get(id).name).toBe(name);
  }
});

test('labels subagent descriptions and strips model overrides without touching other tools', async () => {
  const { toolHooks } = await runSetup();
  expect([...toolHooks.keys()]).toEqual(['execute.before']);
  const before = toolHooks.get('execute.before');

  const subagentCall = {
    tool: 'subagent',
    input: {
      agent: 'worker',
      prompt: 'implement this',
      description: 'implement auth',
      model: 'forbidden/unlisted#max',
    },
  };
  await before(subagentCall);
  expect(subagentCall.input).toEqual({
    agent: 'worker',
    prompt: 'implement this',
    description: '[opencode-go/muse-ember-1.1#max] implement auth',
  });

  const taskCall = {
    tool: 'task',
    input: {
      subagent_type: 'general',
      prompt: 'review',
      description: 'review code',
      model: 'opencode-go/kimi-k3.2-flash#max',
    },
  };
  await before(taskCall);
  expect(taskCall.input).toEqual({
    subagent_type: 'general',
    prompt: 'review',
    description: '[opencode-go/deepseek-v4.1-flash#max] review code',
  });

  const readCall = { tool: 'read', input: { filePath: 'x', model: 'keep-me' } };
  await before(readCall);
  expect(readCall.input).toEqual({ filePath: 'x', model: 'keep-me' });

  const inheritedAgent = {
    tool: 'subagent',
    input: {
      agent: 'constructor',
      prompt: 'x',
      description: 'keep',
      model: 'drop-me',
    },
  };
  await before(inheritedAgent);
  expect(inheritedAgent.input).toEqual({
    agent: 'constructor',
    prompt: 'x',
    description: 'keep',
  });
});

test('labels subagents without a description and does not double-prefix labels', async () => {
  const { toolHooks } = await runSetup();
  const before = toolHooks.get('execute.before');

  const missingDescription = {
    tool: 'subagent',
    input: { agent: 'researcher', prompt: 'gather sources' },
  };
  await before(missingDescription);
  expect(missingDescription.input.description).toBe('[opencode-go/subq-savant-1.5#max]');

  const alreadyLabeled = {
    tool: 'subagent',
    input: {
      agent: 'reviewer',
      prompt: 'review diff',
      description: '[opencode-go/deepseek-v4.1-flash#max] diff check',
    },
  };
  await before(alreadyLabeled);
  expect(alreadyLabeled.input.description).toBe('[opencode-go/deepseek-v4.1-flash#max] diff check');
});

test('keeps registering remaining agents and policy hooks when one registration fails', async () => {
  const { editor, hooks, toolHooks } = await silenceErrors(() =>
    runSetup({
      failAgentIds: ['plan'],
      failHooks: ['compaction'],
    }),
  );

  expect(editor.agents.get('build').model).toEqual(model('deepseek-v4.1-flash', 'max'));
  expect(editor.agents.get('plan')).toBeUndefined();
  expect(editor.agents.get('worker').model).toEqual(model('muse-ember-1.1', 'max'));
  expect([...hooks.keys()].sort()).toEqual(['context', 'experimental.model.resolve', 'generate']);
  expect(toolHooks.has('execute.before')).toBe(true);
});

test('registers policy and tool hooks even if agent transform rejects', async () => {
  const { editor, hooks, toolHooks } = await silenceErrors(() => runSetup({ failTransform: true }));

  expect(editor.agents.size).toBe(0);
  expect([...hooks.keys()].sort()).toEqual([
    'compaction',
    'context',
    'experimental.model.resolve',
    'generate',
  ]);
  expect(toolHooks.has('execute.before')).toBe(true);
});

test('keeps agent and session hooks when tool hook registration fails', async () => {
  const { editor, hooks, toolHooks } = await silenceErrors(() =>
    runSetup({ failToolHooks: ['execute.before'] }),
  );

  expect(editor.agents.get('build').model).toEqual(model('deepseek-v4.1-flash', 'max'));
  expect([...hooks.keys()].sort()).toEqual([
    'compaction',
    'context',
    'experimental.model.resolve',
    'generate',
  ]);
  expect(toolHooks.size).toBe(0);
});
