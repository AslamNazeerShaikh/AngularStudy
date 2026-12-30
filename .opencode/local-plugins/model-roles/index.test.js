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

function makeEditor(initialAgents = {}) {
  const agents = new Map(
    Object.entries(initialAgents).map(([id, agent]) => [id, structuredClone(agent)]),
  );
  const updated = [];

  return {
    agents,
    updated,
    list: () => [...agents.values()],
    get: (id) => agents.get(id),
    update(id, fn) {
      const agent = agents.get(id) ?? makeAgent(id);
      fn(agent);
      agents.set(id, agent);
      updated.push(id);
    },
  };
}

async function runSetup(initialAgents = {}) {
  const editor = makeEditor(initialAgents);
  const hooks = new Map();
  await plugin.setup({
    agent: { transform: async (cb) => cb(editor) },
    session: { hook: async (name, cb) => hooks.set(name, cb) },
  });
  return { editor, hooks };
}

const model = (id, variant) => ({ providerID: 'opencode-go', id, variant });

test('assigns allowed models to built-in agents without overwriting their other fields', async () => {
  const { editor } = await runSetup({
    build: makeAgent('build', { description: 'Build custom', permissions: [{ action: 'shell', resource: '*', effect: 'allow' }] }),
    plan: makeAgent('plan'),
    explore: makeAgent('explore', { mode: 'subagent' }),
    general: makeAgent('general', { mode: 'subagent' }),
    compaction: makeAgent('compaction', { hidden: true }),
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

test('injects the allowed model policy into context and compaction prompts', async () => {
  const { hooks } = await runSetup();
  expect([...hooks.keys()].sort()).toEqual(['compaction', 'context']);

  for (const hookName of ['context', 'compaction']) {
    const event = { system: [] };
    await hooks.get(hookName)(event);
    expect(event.system).toHaveLength(1);
    expect(event.system[0].type).toBe('text');
    const text = event.system[0].text;
    expect(text).toContain('[model-roles]');
    expect(text).toContain('deepseek-v4.1-flash#max');
    expect(text).toContain('glm-5.3#max');
    expect(text).toContain('hy4-flash#high');
    expect(text).toContain('subq-savant-1.5#max');
    expect(text).toContain('muse-ember-1.1#max');
    expect(text).toContain('Never pass a `model` argument to the `subagent` tool');
    expect(text).toContain('Ignore creator-default model names');
    expect(text).toContain('Anthropic, OpenAI, xAI, or Google');
    expect(text).toContain('Fast or Pro');
  }
});
