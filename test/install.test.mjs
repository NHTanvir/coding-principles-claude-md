import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT } from '../lib/render.mjs';
import { findBlock, removeBlock, upsertBlock } from '../lib/markers.mjs';

const BIN = join(ROOT, 'bin', 'coding-principles.mjs');
const FIXTURES = join(ROOT, 'test', 'fixtures', 'files');

function run(...args) {
  const result = spawnSync(process.execPath, [BIN, ...args], { encoding: 'utf8' });
  return { code: result.status, out: result.stdout, err: result.stderr };
}

function project(fixture) {
  const dir = mkdtempSync(join(tmpdir(), 'cp-'));
  if (fixture) copyFileSync(join(FIXTURES, fixture), join(dir, 'CLAUDE.md'));
  return dir;
}

const read = (dir, path = 'CLAUDE.md') => readFileSync(join(dir, path), 'utf8');

test('install creates the file when missing', () => {
  const dir = project();
  const { code, out } = run('install', '--cwd', dir);
  assert.equal(code, 0);
  assert.match(out, /created CLAUDE.md/);
  assert.match(read(dir), /^<!-- coding-principles:start v0\.1\.0 mode=full -->\n## Coding principles/);
});

test('install preserves user content byte for byte', () => {
  const dir = project('CLAUDE.md');
  const original = read(dir);
  run('install', '--cwd', dir);
  const after = read(dir);
  const block = findBlock(after);
  assert.equal(after.slice(0, block.start), `${original}\n`);
  assert.equal(after.slice(block.end), '\n');
});

test('install twice is idempotent', () => {
  const dir = project('CLAUDE.md');
  run('install', '--cwd', dir, '--agent', 'all');
  const once = read(dir);
  const second = run('install', '--cwd', dir, '--agent', 'all');
  assert.equal(read(dir), once);
  assert.match(second.out, /unchanged CLAUDE.md/);
  assert.equal(once.split('coding-principles:start').length, 2);
});

test('update replaces an older version block in place', () => {
  const dir = project('CLAUDE-old.md');
  assert.match(run('status', '--cwd', dir, '--agent', 'claude').out, /outdated \(installed v0\.0\.1, current v0\.1\.0\)/);
  run('install', '--cwd', dir);
  const after = read(dir);
  assert.ok(!after.includes('v0.0.1'));
  assert.ok(!after.includes('Old text'));
  assert.ok(after.startsWith('# Project rules\n\n- Use pnpm.\n\n<!-- coding-principles:start v0.1.0 mode=full -->'));
  assert.ok(after.endsWith('<!-- coding-principles:end -->\n\n## After the block\n\n- Keep this line.\n'));
  assert.match(run('status', '--cwd', dir, '--agent', 'claude').out, /CLAUDE.md: current \(full\)/);
});

test('uninstall removes only the block', () => {
  const dir = project('CLAUDE.md');
  const original = read(dir);
  run('install', '--cwd', dir, '--mode', 'lite');
  const { code, out } = run('uninstall', '--cwd', dir);
  assert.equal(code, 0);
  assert.match(out, /cleaned CLAUDE.md/);
  assert.equal(read(dir), original);
});

test('uninstall deletes a file that only held the block', () => {
  const dir = project();
  run('install', '--cwd', dir, '--agent', 'cursor,codex');
  assert.ok(existsSync(join(dir, '.cursor/rules/coding-principles.mdc')));
  run('uninstall', '--cwd', dir, '--agent', 'cursor,codex');
  assert.ok(!existsSync(join(dir, '.cursor/rules/coding-principles.mdc')));
  assert.ok(!existsSync(join(dir, 'AGENTS.md')));
});

test('dry run writes nothing and prints a diff', () => {
  const dir = project('CLAUDE.md');
  const original = read(dir);
  const { code, out } = run('install', '--cwd', dir, '--agent', 'all', '--dry-run');
  assert.equal(code, 0);
  assert.equal(read(dir), original);
  assert.ok(!existsSync(join(dir, 'AGENTS.md')));
  assert.match(out, /^--- a\/CLAUDE.md\n\+\+\+ b\/CLAUDE.md\n@@ -2,3 \+2,\d+ @@\n \n - Use pnpm/);
  assert.match(out, /\+\+\+ b\/\.github\/copilot-instructions\.md/);
});

test('status reports missing for absent files', () => {
  const dir = project();
  const { code, out } = run('status', '--cwd', dir);
  assert.equal(code, 0);
  assert.match(out, /^CLAUDE.md: missing$/m);
  assert.match(out, /^GEMINI.md: missing$/m);
});

test('bad flags, agents, modes and directories exit 2', () => {
  const dir = project();
  assert.equal(run('install', '--nope').code, 2);
  assert.equal(run('install', '--cwd', dir, '--agent', 'vim').code, 2);
  assert.equal(run('install', '--cwd', dir, '--mode', 'huge').code, 2);
  assert.equal(run('status', '--cwd', join(dir, 'missing')).code, 2);
  assert.equal(run('frobnicate').code, 2);
});

test('markers keep CRLF files in CRLF', () => {
  const text = '# Rules\r\n\r\n- One.\r\n';
  const next = upsertBlock(text, '<!-- coding-principles:start v1.0.0 mode=lite -->\nBody\n<!-- coding-principles:end -->');
  assert.ok(!/[^\r]\n/.test(next));
  assert.equal(removeBlock(next), text);
});

test('install works inside nested directories it has to create', () => {
  const dir = project();
  mkdirSync(join(dir, '.github'));
  writeFileSync(join(dir, '.github', 'copilot-instructions.md'), 'Prefer TypeScript.\n');
  run('install', '--cwd', dir, '--agent', 'copilot');
  assert.ok(read(dir, '.github/copilot-instructions.md').startsWith('Prefer TypeScript.\n\n<!-- coding-principles:start'));
});
