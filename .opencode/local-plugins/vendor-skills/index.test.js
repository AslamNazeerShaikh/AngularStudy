import { expect, test } from 'bun:test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import plugin from './index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const vendorRoot = path.resolve(__dirname, '../../vendor');

async function loadSkills() {
  const added = [];
  await plugin.setup({
    skill: {
      transform: async (edit) => edit({ add: (skill) => added.push(skill) }),
    },
  });
  return added;
}

function countSkillFiles(root) {
  let count = 0;
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const child = path.join(root, entry.name);
    if (fs.existsSync(path.join(child, 'SKILL.md'))) count += 1;
    else count += countSkillFiles(child);
  }
  return count;
}

test('registers every Matt Pocock and pstack skill with upstream visibility preserved', async () => {
  const skills = await loadSkills();
  const byId = new Map(skills.map((skill) => [skill.id, skill]));

  const mattRoot = path.join(vendorRoot, 'mattpocock-skills', 'skills');
  const pstackRoot = path.join(vendorRoot, 'pstack', 'skills');
  const expectedMatt = countSkillFiles(mattRoot);
  const expectedPstack = countSkillFiles(pstackRoot);

  expect(expectedMatt).toBe(39);
  expect(expectedPstack).toBe(60);
  expect(skills).toHaveLength(expectedMatt + expectedPstack);
  expect(byId.size).toBe(skills.length);

  const matt = skills.filter((skill) => skill.path.startsWith(mattRoot + path.sep));
  const pstack = skills.filter((skill) => skill.path.startsWith(pstackRoot + path.sep));
  expect(matt).toHaveLength(39);
  expect(matt.filter((skill) => skill.autoinvoke === false)).toHaveLength(24);
  expect(pstack).toHaveLength(60);
  expect(pstack.filter((skill) => skill.autoinvoke === false)).toHaveLength(59);

  expect(byId.get('code-review')?.path).toBe(
    path.join(mattRoot, 'engineering', 'code-review', 'SKILL.md'),
  );
  expect(byId.get('code-review')?.description).toContain('"review since X"');
  expect(byId.get('make-bot-ui')?.description).toContain('Grok Bot over a webhook');

  expect(byId.get('tdd')?.path).toBe(path.join(mattRoot, 'engineering', 'tdd', 'SKILL.md'));
  expect(byId.get('pstack-tdd')?.path).toBe(path.join(pstackRoot, 'tdd', 'SKILL.md'));
  expect(byId.get('teach')?.path).toBe(path.join(mattRoot, 'productivity', 'teach', 'SKILL.md'));
  expect(byId.get('pstack-teach')?.path).toBe(path.join(pstackRoot, 'teach', 'SKILL.md'));
  expect(byId.get('setup-pstack')?.autoinvoke).toBeUndefined();

  for (const skill of skills) {
    const source = fs.readFileSync(skill.path, 'utf8');
    expect(source).toContain(skill.content);
    expect(skill.name.length).toBeGreaterThan(0);
    expect(skill.description.length).toBeGreaterThan(0);
  }
});
