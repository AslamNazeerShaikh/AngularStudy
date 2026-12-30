import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const skillsRoot = path.resolve(__dirname, '../../vendor/mattpocock-skills/skills');

// Keep these Matt skills registered for explicit loads, but hide them from the
// model's automatic skill list so Superpowers/Ponytail own the default flow.
const AUTOINVOKE_OFF = new Set([
  'code-review',
  'diagnosing-bugs',
  'git-guardrails-claude-code',
  'grilling',
  'tdd',
  'writing-for-agents',
]);

function unquote(value) {
  const trimmed = value.trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return trimmed.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  }
  if (trimmed.startsWith("'") && trimmed.endsWith("'")) {
    return trimmed.slice(1, -1).replace(/''/g, "'");
  }
  return trimmed;
}

function parseSkill(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---[^\S\r\n]*\r?\n?([\s\S]*)$/);
  if (!match) return null;

  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_/-]+):\s*(.*)$/);
    if (kv) fields[kv[1]] = kv[2].trim();
  }

  const id = path.basename(path.dirname(filePath));
  const hidden = fields['disable-model-invocation'] === 'true';
  return {
    id,
    name: unquote(fields.name || id),
    ...(fields.description ? { description: unquote(fields.description) } : {}),
    ...(hidden || AUTOINVOKE_OFF.has(id) ? { autoinvoke: false } : {}),
    path: filePath,
    content: match[2],
  };
}

function collectSkillFiles(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const child = path.join(dir, entry.name);
    const skillFile = path.join(child, 'SKILL.md');
    if (fs.existsSync(skillFile)) files.push(skillFile);
    else files.push(...collectSkillFiles(child));
  }
  return files.sort();
}

export default {
  id: 'mattpocock-skills',

  async setup(ctx) {
    if (!ctx || !ctx.skill || typeof ctx.skill.transform !== 'function') return;

    try {
      const skills = collectSkillFiles(skillsRoot).map(parseSkill).filter(Boolean);
      await ctx.skill.transform((editor) => {
        for (const skill of skills) {
          try {
            editor.add(skill);
          } catch (err) {
            console.error(`[mattpocock-skills] skill "${skill.id}" rejected by host, skipping:`, err);
          }
        }
      });
    } catch (err) {
      console.error('[mattpocock-skills] skill registration failed:', err);
    }
  },
};
