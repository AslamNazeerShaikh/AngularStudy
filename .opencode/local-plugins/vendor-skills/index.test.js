import { expect, test } from 'bun:test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import plugin from './index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const vendorRoot = path.resolve(__dirname, '../../vendor');
const mattRoot = path.join(vendorRoot, 'mattpocock-skills', 'skills');
const pstackRoot = path.join(vendorRoot, 'pstack', 'skills');
const pstackAliases = new Map([
  ['tdd', 'pstack-tdd'],
  ['teach', 'pstack-teach'],
]);

async function loadSkills() {
  const added = [];
  await plugin.setup({
    skill: {
      transform: async (edit) => edit({ add: (skill) => added.push(skill) }),
    },
  });
  return added;
}

function collectSkillFiles(root) {
  const files = [];
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const child = path.join(root, entry.name);
    if (fs.existsSync(path.join(child, 'SKILL.md'))) files.push(path.join(child, 'SKILL.md'));
    else files.push(...collectSkillFiles(child));
  }
  return files;
}

function sourceParts(filePath) {
  const source = fs.readFileSync(filePath, 'utf8');
  const lines = source.split('\n');
  const close = lines.indexOf('---', 1);
  if (lines[0] !== '---' || close === -1) throw new Error(`Missing frontmatter: ${filePath}`);
  return {
    meta: Bun.YAML.parse(lines.slice(1, close).join('\n')),
    body: lines.slice(close + 1).join('\n'),
  };
}

test('registers every Matt Pocock and pstack skill with upstream visibility preserved', async () => {
  const skills = await loadSkills();
  const byId = new Map(skills.map((skill) => [skill.id, skill]));
  const expectedMatt = collectSkillFiles(mattRoot).length;
  const expectedPstack = collectSkillFiles(pstackRoot).length;

  expect(expectedMatt).toBe(39);
  expect(expectedPstack).toBe(60);
  expect(skills).toHaveLength(expectedMatt + expectedPstack);
  expect(byId.size).toBe(skills.length);
  expect(skills.map((skill) => skill.path).sort()).toEqual(
    [...collectSkillFiles(mattRoot), ...collectSkillFiles(pstackRoot)].sort(),
  );

  const matt = skills.filter((skill) => skill.path.startsWith(mattRoot + path.sep));
  const pstack = skills.filter((skill) => skill.path.startsWith(pstackRoot + path.sep));
  expect(matt).toHaveLength(39);
  expect(matt.filter((skill) => skill.autoinvoke === false)).toHaveLength(24);
  expect(pstack).toHaveLength(60);
  expect(pstack.filter((skill) => skill.autoinvoke === false)).toHaveLength(59);

  expect(byId.get('code-review')?.description).toContain('"review since X"');
  expect(byId.get('make-bot-ui')?.description).toContain('Grok Bot over a webhook');
  expect(byId.get('tdd')?.path).toBe(path.join(mattRoot, 'engineering', 'tdd', 'SKILL.md'));
  expect(byId.get('pstack-tdd')?.path).toBe(path.join(pstackRoot, 'tdd', 'SKILL.md'));
  expect(byId.get('teach')?.path).toBe(path.join(mattRoot, 'productivity', 'teach', 'SKILL.md'));
  expect(byId.get('pstack-teach')?.path).toBe(path.join(pstackRoot, 'teach', 'SKILL.md'));
  expect(byId.get('setup-pstack')?.autoinvoke).toBeUndefined();

  for (const skill of skills) {
    const rawId = path.basename(path.dirname(skill.path));
    const expectedId = skill.path.startsWith(pstackRoot + path.sep)
      ? (pstackAliases.get(rawId) ?? rawId)
      : rawId;
    const { meta, body } = sourceParts(skill.path);

    expect(skill.id).toBe(expectedId);
    expect(skill.name).toBe(String(meta.name || rawId));
    expect(skill.description).toBe(meta.description);
    expect(path.basename(skill.path)).toBe('SKILL.md');
    expect(skill.content).toBe(body);
    expect(skill.content.length).toBeGreaterThan(0);
    expect(skill.autoinvoke).toBe(meta['disable-model-invocation'] === true ? false : undefined);
  }
});
