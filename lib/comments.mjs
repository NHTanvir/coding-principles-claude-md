const C_LIKE = { line: ['//'], block: ['/*', '*/'], star: true };
const HASH = { line: ['#'], block: [] };

export const COMMENT_SYNTAX = {
  js: C_LIKE, mjs: C_LIKE, cjs: C_LIKE, jsx: C_LIKE,
  ts: C_LIKE, mts: C_LIKE, cts: C_LIKE, tsx: C_LIKE,
  go: C_LIKE, rs: C_LIKE,
  py: HASH, sh: HASH, bash: HASH, zsh: HASH,
  rb: { line: ['#', '=begin', '=end'], block: [] },
  css: { line: [], block: ['/*', '*/'], star: true },
  scss: C_LIKE, less: C_LIKE,
  html: { line: [], block: ['<!--', '-->'] }, htm: { line: [], block: ['<!--', '-->'] },
};

export function syntaxFor(path) {
  const match = /\.([A-Za-z0-9]+)$/.exec(path);
  return match ? COMMENT_SYNTAX[match[1].toLowerCase()] ?? null : null;
}

export function isCommentLine(line, syntax) {
  const text = line.trim();
  if (!text || !syntax) return false;
  if (syntax.line.some((prefix) => text.startsWith(prefix))) return true;
  if (syntax.block.some((token) => text.startsWith(token) || text.endsWith(token))) return true;
  return Boolean(syntax.star) && (text === '*' || text.startsWith('* '));
}
