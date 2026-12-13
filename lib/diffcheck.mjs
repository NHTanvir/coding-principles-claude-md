import { isCommentLine, syntaxFor } from './comments.mjs';

const HUNK_RE = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/;

function cleanPath(raw) {
  let path = raw.trim();
  if (path.startsWith('"') && path.endsWith('"')) path = path.slice(1, -1);
  return path.replace(/^[ab]\//, '');
}

export function parseDiff(text) {
  const files = [];
  let file = null;
  let hunk = null;
  let oldLeft = 0;
  let newLeft = 0;
  for (const line of text.replace(/\r\n/g, '\n').split('\n')) {
    if (hunk && (oldLeft > 0 || newLeft > 0)) {
      if (line.startsWith('-')) { hunk.removed.push(line.slice(1)); oldLeft--; continue; }
      if (line.startsWith('+')) { hunk.added.push(line.slice(1)); newLeft--; continue; }
      if (line.startsWith(' ')) { oldLeft--; newLeft--; continue; }
      if (line.startsWith('\\')) continue;
    }
    if (line.startsWith('diff --git ')) {
      const match = / b\/(.+)$/.exec(line);
      file = { path: match ? cleanPath(match[1]) : '', hunks: [] };
      files.push(file);
      hunk = null;
    } else if (line.startsWith('--- ') && !hunk) {
      if (!file) { file = { path: '', hunks: [] }; files.push(file); }
      const path = line.slice(4);
      if (path !== '/dev/null') file.path = cleanPath(path);
    } else if (line.startsWith('+++ ') && file && !hunk) {
      const path = line.slice(4);
      if (path !== '/dev/null') file.path = cleanPath(path);
    } else if (HUNK_RE.test(line) && file) {
      const [, , oldCount, newStart, newCount] = HUNK_RE.exec(line);
      oldLeft = oldCount === undefined ? 1 : Number(oldCount);
      newLeft = newCount === undefined ? 1 : Number(newCount);
      hunk = { newStart: Math.max(1, Number(newStart)), removed: [], added: [] };
      file.hunks.push(hunk);
    }
  }
  return files.filter((entry) => entry.path);
}

export function globToRegExp(glob) {
  let source = '';
  for (let i = 0; i < glob.length; i++) {
    const char = glob[i];
    if (char === '*' && glob[i + 1] === '*') {
      i++;
      if (glob[i + 1] === '/') { i++; source += '(?:.*/)?'; } else source += '.*';
    } else if (char === '*') source += '[^/]*';
    else if (char === '?') source += '[^/]';
    else source += char.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${source}$`);
}

export function inScope(path, scope) {
  if (!scope || scope.length === 0) return true;
  const normal = path.replace(/\\/g, '/');
  return scope.some((glob) => globToRegExp(glob.replace(/\\/g, '/').replace(/^\.\//, '')).test(normal));
}

const squash = (lines) => lines.join('').replace(/\s+/g, '');

export function checkFiles(files, { scope = [], extraPaths = [] } = {}) {
  const findings = [];
  for (const path of extraPaths) files = [...files, { path, hunks: [] }];
  for (const file of files) {
    if (!inScope(file.path, scope)) {
      findings.push({
        path: file.path,
        line: file.hunks[0]?.newStart ?? 1,
        rule: 'out-of-scope',
        message: `file is outside --scope ${scope.join(', ')}`,
      });
      continue;
    }
    const syntax = syntaxFor(file.path);
    for (const hunk of file.hunks) {
      const changed = [...hunk.removed, ...hunk.added];
      if (changed.length === 0) continue;
      if (squash(hunk.removed) === squash(hunk.added)) {
        findings.push({ path: file.path, line: hunk.newStart, rule: 'whitespace-only', message: 'hunk changes only whitespace' });
        continue;
      }
      const meaningful = changed.filter((line) => line.trim());
      if (syntax && meaningful.every((line) => isCommentLine(line, syntax))) {
        findings.push({ path: file.path, line: hunk.newStart, rule: 'comment-only', message: 'hunk changes only comments' });
      }
    }
  }
  return findings;
}

export function checkDiff(text, options) {
  return checkFiles(parseDiff(text), options);
}

export function formatFindings(findings) {
  return findings.map((f) => `${f.path}:${f.line} ${f.rule} ${f.message}`).join('\n');
}
