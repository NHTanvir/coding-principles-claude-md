#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { findBlock, removeBlock, upsertBlock } from '../lib/markers.mjs';
import { ROOT, MODES, buildOutputs, frontmatter, loadConfig, packageVersion, renderBlock, renderNewFile } from '../lib/render.mjs';
import { checkDiff, formatFindings } from '../lib/diffcheck.mjs';
import { unifiedDiff } from '../lib/unidiff.mjs';

const HELP = `Usage: coding-principles <command> [options]

Commands:
  build                 Regenerate dist/ and skills/ from src/ (--check to only compare)
  install               Write or update the marked block in agent files
  uninstall             Remove the marked block, leaving your own text untouched
  status                Show missing / current / outdated per agent file
  check-diff            Flag whitespace-only, comment-only and out-of-scope changes

Options:
  --agent <list>        claude, codex, gemini, cursor, copilot or all (comma list allowed)
  --mode <full|lite>    Which principles text to install (default: full)
  --dry-run             Print a unified diff instead of writing
  --cwd <dir>           Project directory (default: git root, else current directory)
  --scope <glob>        check-diff: allowed paths, repeatable (e.g. "src/**")
  --staged              check-diff: check staged changes instead of unstaged
  --stdin               check-diff: read the diff from standard input
  --diff <file>         check-diff: read the diff from a file
  --json                check-diff: print JSON
  -h, --help            Show this help
  -v, --version         Show the version

Exit codes: 0 ok, 1 check found something (check-diff, build --check), 2 bad usage or unreadable file.`;

class UsageError extends Error {}

function git(args, cwd) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
}

function resolveCwd(value) {
  if (value) {
    const dir = resolve(value);
    if (!existsSync(dir) || !statSync(dir).isDirectory()) throw new UsageError(`--cwd is not a directory: ${value}`);
    return dir;
  }
  try {
    return git(['rev-parse', '--show-toplevel'], process.cwd()).trim();
  } catch {
    return process.cwd();
  }
}

function selectTargets(config, value, fallback) {
  const names = Object.keys(config.targets);
  const wanted = (value ?? fallback).split(',').map((name) => name.trim()).filter(Boolean);
  const picked = wanted.includes('all') ? names : wanted;
  for (const name of picked) {
    if (!names.includes(name)) throw new UsageError(`unknown agent "${name}" (use ${names.join(', ')} or all)`);
  }
  return picked.map((name) => ({ name, ...config.targets[name] }));
}

function readText(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch (error) {
    throw new UsageError(`cannot read ${path}: ${error.code ?? error.message}`);
  }
}

function writeText(path, text) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

function cmdBuild(values) {
  const stale = [];
  for (const output of buildOutputs()) {
    const path = join(ROOT, output.path);
    const current = existsSync(path) ? readFileSync(path, 'utf8') : null;
    if (current === output.content) continue;
    stale.push(output.path);
    if (!values.check) writeText(path, output.content);
  }
  if (values.check) {
    if (stale.length) console.log(`out of date:\n${stale.join('\n')}`);
    else console.log('build output is up to date');
    return stale.length ? 1 : 0;
  }
  console.log(stale.length ? `wrote ${stale.length} file(s)` : 'nothing to write');
  return 0;
}

function cmdInstall(values) {
  const mode = values.mode ?? 'full';
  if (!MODES.includes(mode)) throw new UsageError(`unknown mode "${mode}" (use full or lite)`);
  const cwd = resolveCwd(values.cwd);
  const version = packageVersion();
  for (const target of selectTargets(loadConfig(), values.agent, 'claude')) {
    const path = join(cwd, target.path);
    const before = existsSync(path) ? readText(path) : null;
    const after = before === null ? renderNewFile(target, mode, version) : upsertBlock(before, renderBlock(mode, version));
    if (before === after) { console.log(`unchanged ${target.path}`); continue; }
    if (values['dry-run']) { process.stdout.write(unifiedDiff(before ?? '', after, target.path)); continue; }
    writeText(path, after);
    console.log(`${before === null ? 'created' : 'updated'} ${target.path}`);
  }
  return 0;
}

function cmdUninstall(values) {
  const cwd = resolveCwd(values.cwd);
  for (const target of selectTargets(loadConfig(), values.agent, 'claude')) {
    const path = join(cwd, target.path);
    const before = existsSync(path) ? readText(path) : null;
    if (before === null || !findBlock(before)) { console.log(`not installed ${target.path}`); continue; }
    const after = removeBlock(before);
    const leftover = after.trim() === '' || after === frontmatter(target.frontmatter);
    if (values['dry-run']) { process.stdout.write(unifiedDiff(before, leftover ? '' : after, target.path)); continue; }
    if (leftover) { unlinkSync(path); console.log(`removed ${target.path}`); continue; }
    writeText(path, after);
    console.log(`cleaned ${target.path}`);
  }
  return 0;
}

function cmdStatus(values) {
  const cwd = resolveCwd(values.cwd);
  const version = packageVersion();
  for (const target of selectTargets(loadConfig(), values.agent, 'all')) {
    const path = join(cwd, target.path);
    const block = existsSync(path) ? findBlock(readText(path)) : null;
    let state = 'missing';
    if (block) state = block.version === version ? `current (${block.mode})` : `outdated (installed v${block.version}, current v${version})`;
    console.log(`${target.path}: ${state}`);
  }
  return 0;
}

function cmdCheckDiff(values) {
  let text;
  const extraPaths = [];
  if (values.diff) text = readText(resolve(values.diff));
  else if (values.stdin) text = readText(0);
  else {
    const cwd = resolveCwd(values.cwd);
    try {
      text = git(['diff', '--unified=0', '--no-color', '--no-ext-diff', ...(values.staged ? ['--staged'] : [])], cwd);
      if (!values.staged) extraPaths.push(...git(['ls-files', '--others', '--exclude-standard'], cwd).split('\n').filter(Boolean));
    } catch (error) {
      throw new UsageError(`git diff failed in ${cwd}: ${(error.stderr || error.message).toString().trim()}`);
    }
  }
  const findings = checkDiff(text, { scope: values.scope ?? [], extraPaths });
  if (values.json) console.log(JSON.stringify({ count: findings.length, findings }, null, 2));
  else if (findings.length) console.log(formatFindings(findings));
  return findings.length ? 1 : 0;
}

const COMMANDS = { build: cmdBuild, install: cmdInstall, uninstall: cmdUninstall, status: cmdStatus, 'check-diff': cmdCheckDiff };

function main(argv) {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        agent: { type: 'string' },
        mode: { type: 'string' },
        'dry-run': { type: 'boolean' },
        cwd: { type: 'string' },
        scope: { type: 'string', multiple: true },
        staged: { type: 'boolean' },
        stdin: { type: 'boolean' },
        diff: { type: 'string' },
        json: { type: 'boolean' },
        check: { type: 'boolean' },
        help: { type: 'boolean', short: 'h' },
        version: { type: 'boolean', short: 'v' },
      },
    });
  } catch (error) {
    console.error(`error: ${error.message}\n\n${HELP}`);
    return 2;
  }
  const { values, positionals } = parsed;
  if (values.version) { console.log(packageVersion()); return 0; }
  if (values.help || positionals.length === 0) { console.log(HELP); return values.help ? 0 : 2; }
  const command = COMMANDS[positionals[0]];
  if (!command || positionals.length > 1) { console.error(`error: unknown command "${positionals.join(' ')}"\n\n${HELP}`); return 2; }
  try {
    return command(values);
  } catch (error) {
    if (error instanceof UsageError) { console.error(`error: ${error.message}`); return 2; }
    throw error;
  }
}

process.exitCode = main(process.argv.slice(2));
