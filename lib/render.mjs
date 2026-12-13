import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { wrapBlock } from './markers.mjs';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const MODES = ['full', 'lite'];

export function loadConfig() {
  return JSON.parse(readFileSync(join(ROOT, 'src', 'targets.json'), 'utf8'));
}

export function packageVersion() {
  return JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;
}

export function principles(mode) {
  const file = mode === 'lite' ? 'principles-lite.md' : 'principles.md';
  return readFileSync(join(ROOT, 'src', file), 'utf8').replace(/\r\n/g, '\n').trim();
}

export function frontmatter(fields) {
  if (!fields) return '';
  const lines = Object.entries(fields).map(([key, value]) =>
    `${key}: ${typeof value === 'string' ? JSON.stringify(value) : value}`);
  return `---\n${lines.join('\n')}\n---\n`;
}

export function renderBlock(mode, version) {
  return wrapBlock(principles(mode), version, mode);
}

export function renderNewFile(target, mode, version) {
  const head = frontmatter(target.frontmatter);
  return `${head ? `${head}\n` : ''}${renderBlock(mode, version)}\n`;
}

export function renderSkill(config) {
  return `${frontmatter(config.skill.frontmatter)}\n${principles('full')}\n`;
}

export function buildOutputs(config = loadConfig(), version = packageVersion()) {
  const outputs = [];
  for (const target of Object.values(config.targets)) {
    outputs.push({ path: `dist/${target.path}`, content: renderNewFile(target, 'full', version) });
    outputs.push({ path: `dist/lite/${target.path}`, content: renderNewFile(target, 'lite', version) });
  }
  outputs.push({ path: config.skill.path, content: renderSkill(config) });
  return outputs;
}
