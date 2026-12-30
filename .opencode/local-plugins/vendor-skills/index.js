import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const vendorRoot = path.resolve(__dirname, '../../vendor');

const SOURCES = [
  { root: path.join(vendorRoot, 'mattpocock-skills', 'skills'), idMap: {} },
  {
    root: path.join(vendorRoot, 'pstack', 'skills'),
    idMap: { tdd: 'pstack-tdd', teach: 'pstack-teach' },
  },
];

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

function parseFrontmatter(frontmatter) {
  const fields = {};
  const lines = frontmatter.split(/\r?\n/);

  for (let index = 0; index < lines.length; index++) {
    const match = lines[index].match(/^([A-Za-z0-9_/-]+):\s*(.*)$/);
    if (!match) continue;

    const key = match[1];
    let value = match[2].trim();
    if (/^[>|][+-]?\d*$/.test(value)) {
      const folded = value.startsWith('>');
      const block = [];
      let next = index + 1;
      for (; next < lines.length; next++) {
        if (lines[next].trim() === '') {
          block.push('');
          continue;
        }
        if (!/^\s/.test(lines[next])) break;
        block.push(lines[next].trim());
      }
      while (block.length > 0 && block.at(-1) === '') block.pop();
      value = folded ? block.filter(Boolean).join(' ') : block.join('\n').trim();
      index = next - 1;
    }
    fields[key] = value;
  }

  return fields;
}

function parseSkill(filePath, idMap) {
  const text = fs.readFileSync(filePath, 'utf8');
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---[^\S\r\n]*\r?\n?([\s\S]*)$/);
  if (!match) return null;

  const fields = parseFrontmatter(match[1]);
  const rawId = path.basename(path.dirname(filePath));
  const id = idMap[rawId] || rawId;
  const hidden = fields['disable-model-invocation'] === 'true';

  return {
    id,
    name: unquote(fields.name || rawId),
    ...(fields.description ? { description: unquote(fields.description) } : {}),
    ...(hidden ? { autoinvoke: false } : {}),
    path: filePath,
    content: match[2],
  };
}

function collectSkillFiles(dir) {
  const files = [];
  if (!fs.existsSync(dir)) return files;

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
  id: 'vendor-skills',

  async setup(ctx) {
    if (!ctx || !ctx.skill || typeof ctx.skill.transform !== 'function') return;

    try {
      const skills = SOURCES.flatMap((source) =>
        collectSkillFiles(source.root)
          .map((file) => parseSkill(file, source.idMap))
          .filter(Boolean),
      );

      await ctx.skill.transform((editor) => {
        for (const skill of skills) {
          try {
            editor.add(skill);
          } catch (err) {
            console.error(`[vendor-skills] skill "${skill.id}" rejected by host, skipping:`, err);
          }
        }
      });
    } catch (err) {
      console.error('[vendor-skills] skill registration failed:', err);
    }
  },
};
