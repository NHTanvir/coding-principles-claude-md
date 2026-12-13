import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../lib/render.mjs';
import { checkDiff, globToRegExp, inScope, parseDiff } from '../lib/diffcheck.mjs';

const BIN = join(ROOT, 'bin', 'coding-principles.mjs');
const fixture = (name) => join(ROOT, 'test', 'fixtures', 'diffs', name);
const load = (name) => readFileSync(fixture(name), 'utf8');
const rules = (findings) => findings.map((f) => `${f.path}:${f.line} ${f.rule}`);

test('flags whitespace-only hunks, including added blank lines', () => {
  assert.deepEqual(rules(checkDiff(load('whitespace.diff'))), ['src/app.js:3 whitespace-only', 'src/app.js:10 whitespace-only']);
});

test('flags comment-only hunks in js, py and go', () => {
  assert.deepEqual(rules(checkDiff(load('comment-js.diff'))), ['src/app.js:12 comment-only']);
  assert.deepEqual(rules(checkDiff(load('comment-py.diff'))), ['tools/report.py:4 comment-only']);
  assert.deepEqual(rules(checkDiff(load('comment-go.diff'))), ['cmd/server/main.go:8 comment-only']);
});

test('leaves real code changes alone', () => {
  assert.deepEqual(checkDiff(load('code.diff')), []);
});

test('flags files outside --scope', () => {
  assert.deepEqual(rules(checkDiff(load('scope.diff'), { scope: ['src/**'] })), ['README.md:1 out-of-scope']);
  assert.deepEqual(checkDiff(load('scope.diff')), []);
  assert.deepEqual(rules(checkDiff('', { scope: ['src/**'], extraPaths: ['notes.txt'] })), ['notes.txt:1 out-of-scope']);
});

test('parser counts hunk lines so content starting with +++ is not a header', () => {
  const diff = 'diff --git a/a.txt b/a.txt\n--- a/a.txt\n+++ b/a.txt\n@@ -1 +1 @@\n--- old\n+++ new\n';
  const [file] = parseDiff(diff);
  assert.equal(file.path, 'a.txt');
  assert.deepEqual(file.hunks[0].removed, ['-- old']);
  assert.deepEqual(file.hunks[0].added, ['++ new']);
});

test('glob matching follows ** and * rules', () => {
  assert.ok(globToRegExp('src/**').test('src/a/b.js'));
  assert.ok(globToRegExp('**/*.test.mjs').test('test/x.test.mjs'));
  assert.ok(globToRegExp('**/*.test.mjs').test('x.test.mjs'));
  assert.ok(!globToRegExp('src/*.js').test('src/a/b.js'));
  assert.ok(inScope('lib\\x.mjs', ['./lib/**']));
});

test('cli prints findings, exits 1, and supports --json', () => {
  const plain = spawnSync(process.execPath, [BIN, 'check-diff', '--diff', fixture('scope.diff'), '--scope', 'src/**'], { encoding: 'utf8' });
  assert.equal(plain.status, 1);
  assert.equal(plain.stdout.trim(), 'README.md:1 out-of-scope file is outside --scope src/**');
  const json = spawnSync(process.execPath, [BIN, 'check-diff', '--json', '--stdin'], { input: load('comment-py.diff'), encoding: 'utf8' });
  assert.equal(json.status, 1);
  assert.equal(JSON.parse(json.stdout).findings[0].rule, 'comment-only');
  const clean = spawnSync(process.execPath, [BIN, 'check-diff', '--diff', fixture('code.diff')], { encoding: 'utf8' });
  assert.equal(clean.status, 0);
  assert.equal(clean.stdout, '');
});

test('cli exits 2 on an unreadable diff file', () => {
  const result = spawnSync(process.execPath, [BIN, 'check-diff', '--diff', fixture('missing.diff')], { encoding: 'utf8' });
  assert.equal(result.status, 2);
});
