import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, buildOutputs, loadConfig, principles, renderNewFile } from '../lib/render.mjs';

const PRINCIPLES = ['Think before coding', 'Simplicity first', 'Surgical changes', 'Goal-driven execution'];

test('build is deterministic and matches committed dist', () => {
  const first = buildOutputs();
  assert.deepEqual(buildOutputs(), first);
  for (const output of first) {
    const onDisk = readFileSync(join(ROOT, output.path), 'utf8');
    assert.equal(onDisk, output.content, `${output.path} is stale; run npm run build`);
  }
});

test('every target contains the four principles in both modes', () => {
  const config = loadConfig();
  for (const target of Object.values(config.targets)) {
    for (const mode of ['full', 'lite']) {
      const text = renderNewFile(target, mode, '0.1.0').toLowerCase();
      for (const name of PRINCIPLES) assert.ok(text.includes(name.toLowerCase()), `${target.path} (${mode}) lacks ${name}`);
    }
  }
});

test('lite text is under 150 words', () => {
  const words = principles('lite').split(/\s+/).filter(Boolean).length;
  assert.ok(words <= 150, `lite has ${words} words`);
});

test('full text stays near 350 words', () => {
  const words = principles('full').split(/\s+/).filter(Boolean).length;
  assert.ok(words <= 400, `full has ${words} words`);
});

test('skill and cursor outputs carry frontmatter', () => {
  const outputs = Object.fromEntries(buildOutputs().map((o) => [o.path, o.content]));
  assert.match(outputs['skills/coding-principles/SKILL.md'], /^---\nname: "coding-principles"\ndescription: "/);
  assert.match(outputs['dist/.cursor/rules/coding-principles.mdc'], /^---\ndescription: ".+"\nalwaysApply: true\n---\n/);
});
