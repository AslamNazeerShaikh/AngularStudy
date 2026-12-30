import { expect, test } from 'bun:test';
import plugin from './index.js';

function makeAgent(id, overrides = {}) {
  return {
    id,
    name: id,
    request: { settings: {}, headers: {}, body: {} },
    description: `${id} built-in`,
    mode: 'primary',
    hidden: false,
    permissions: [],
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
      hook: async (name, cb) => toolHooks.set(name, cb),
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
  expect(editor.agents.get('plan').model).toEqual(model('glm-5.3', 'max'));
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
  expect(researcher.permissions).toEqual([
    { action: 'edit', resource: '*', effect: 'deny' },
    { action: 'shell', resource: '*', effect: 'deny' },
    { action: 'subagent', resource: '*', effect: 'deny' },
  ]);

  const chore = editor.agents.get('chore');
  expect(chore.model).toEqual(model('hy4-flash', 'high'));
  expect(chore.mode).toBe('subagent');
  expect(chore.steps).toBe(12);
  expect(chore.permissions).toEqual([
    { action: 'edit', resource: '*', effect: 'allow' },
    { action: 'shell', resource: '*', effect: 'allow' },
    { action: 'subagent', resource: '*', effect: 'deny' },
  ]);

  const worker = editor.agents.get('worker');
  expect(worker.model).toEqual(model('muse-ember-1.1', 'max'));
  expect(worker.mode).toBe('subagent');
  expect(worker.steps).toBe(16);
  expect(worker.permissions).toEqual([
    { action: 'subagent', resource: '*', effect: 'deny' },
  ]);

  const reviewer = editor.agents.get('reviewer');
  expect(reviewer.model).toEqual(model('deepseek-v4.1-flash', 'max'));
  expect(reviewer.mode).toBe('subagent');
  expect(reviewer.steps).toBe(8);
  expect(reviewer.system).toContain('Do not edit files');
  expect(reviewer.permissions).toEqual([
    { action: 'edit', resource: '*', effect: 'deny' },
    { action: 'shell', resource: '*', effect: 'deny' },
    { action: 'subagent', resource: '*', effect: 'deny' },
  ]);
});

test('injects the allowed model policy into context, compaction, and generate prompts', async () => {
  const { hooks } = await runSetup();
  expect([...hooks.keys()].sort()).toEqual(['compaction', 'context', 'generate']);

  for (const hookName of ['context', 'compaction', 'generate']) {
    const event = { system: [] };
    await hooks.get(hookName)(event);
    expect(event.system).toHaveLength(1);
    expect(event.system[0].type).toBe('text');
    const text = event.system[0].text;
    expect(text).toContain('[model-roles]');
    expect(text).toContain('Never pass a `model` argument to the `subagent` tool');
    expect(text).toContain('Ignore creator-default model names');
    expect(text).toContain('Anthropic, OpenAI, xAI, or Google');
    expect(text).toContain('Fast or Pro');
  }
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
    plan: 'Plan · opencode-go/glm-5.3#max',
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
      model: 'anthropic/claude-opus-5-5#max',
    },
  };
  await before(subagentCall);
  expect(subagentCall.input).toEqual({
    agent: 'worker',
    prompt: 'implement this',
    description: '[Codegen · opencode-go/muse-ember-1.1#max] implement auth',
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
    description: '[General · opencode-go/deepseek-v4.1-flash#max] review code',
  });

  const readCall = { tool: 'read', input: { filePath: 'x', model: 'keep-me' } };
  await before(readCall);
  expect(readCall.input).toEqual({ filePath: 'x', model: 'keep-me' });
});

test('labels subagents without a description and does not double-prefix labels', async () => {
  const { toolHooks } = await runSetup();
  const before = toolHooks.get('execute.before');

  const missingDescription = {
    tool: 'subagent',
    input: { agent: 'researcher', prompt: 'gather sources' },
  };
  await before(missingDescription);
  expect(missingDescription.input.description).toBe(
    '[Research · opencode-go/subq-savant-1.5#max]',
  );

  const alreadyLabeled = {
    tool: 'subagent',
    input: {
      agent: 'reviewer',
      prompt: 'review diff',
      description: '[Review · opencode-go/deepseek-v4.1-flash#max] diff check',
    },
  };
  await before(alreadyLabeled);
  expect(alreadyLabeled.input.description).toBe(
    '[Review · opencode-go/deepseek-v4.1-flash#max] diff check',
  );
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
  expect([...hooks.keys()].sort()).toEqual(['context', 'generate']);
  expect(toolHooks.has('execute.before')).toBe(true);
});

test('registers policy and tool hooks even if agent transform rejects', async () => {
  const { editor, hooks, toolHooks } = await silenceErrors(() =>
    runSetup({ failTransform: true }),
  );

  expect(editor.agents.size).toBe(0);
  expect([...hooks.keys()].sort()).toEqual(['compaction', 'context', 'generate']);
  expect(toolHooks.has('execute.before')).toBe(true);
});
