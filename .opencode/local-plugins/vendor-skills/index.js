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

function parseFrontmatter(frontmatter) {
  try {
    const parsed = Bun.YAML.parse(frontmatter);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (err) {
    console.error('[vendor-skills] frontmatter parse failed:', err);
    return {};
  }
}

function parseSkill(filePath, idMap) {
  const text = fs.readFileSync(filePath, 'utf8');
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---[^\S\r\n]*\r?\n?([\s\S]*)$/);
  if (!match) return null;

  const fields = parseFrontmatter(match[1]);
  const rawId = path.basename(path.dirname(filePath));
  const id = idMap[rawId] || rawId;
  const name = typeof fields.name === 'string' && fields.name.trim() ? fields.name : rawId;
  const description = typeof fields.description === 'string' ? fields.description : undefined;
  const hidden = fields['disable-model-invocation'] === true;

  return {
    id,
    name,
    ...(description ? { description } : {}),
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
