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

function parseBlockScalar(lines, start, indicator) {
  const folded = indicator.startsWith('>');
  const explicitIndent = indicator.match(/[1-9]/);
  const chomp = indicator.includes('-') ? 'strip' : indicator.includes('+') ? 'keep' : 'clip';
  const raw = [];
  let index = start;

  while (index < lines.length) {
    const line = lines[index];
    if (line.trim() === '') {
      raw.push('');
      index++;
      continue;
    }
    if (!/^\s/.test(line)) break;
    raw.push(line);
    index++;
  }

  const indents = raw.filter((line) => line.trim()).map((line) => line.match(/^\s*/)[0].length);
  const indent = explicitIndent ? Number(explicitIndent[0]) : Math.min(...indents);
  const content = raw.map((line) => (line.trim() === '' ? '' : line.slice(indent)));

  let value = '';
  if (folded) {
    for (const line of content) {
      if (line === '') {
        value += '\n';
      } else {
        if (value && !value.endsWith('\n')) value += ' ';
        value += line;
      }
    }
  } else {
    value = content.join('\n');
  }

  if (chomp === 'strip') value = value.replace(/\n+$/, '');
  else if (chomp === 'clip') value = value.replace(/\n+$/, '') + '\n';

  return { value, nextIndex: index };
}

function parseFrontmatter(frontmatter) {
  const fields = {};
  const lines = frontmatter.split(/\r?\n/);

  for (let index = 0; index < lines.length; index++) {
    const match = lines[index].match(/^([A-Za-z0-9_/-]+):\s*(.*)$/);
    if (!match) continue;

    const key = match[1];
    let value = match[2].trim();
    if (/^[>|](?:[1-9](?:[+-])?|[+-](?:[1-9])?)?$/.test(value)) {
      const parsed = parseBlockScalar(lines, index + 1, value);
      value = parsed.value;
      index = parsed.nextIndex - 1;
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
