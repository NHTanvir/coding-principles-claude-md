const START_RE = /<!-- coding-principles:start v(\S+) mode=(\w+) -->/;
export const END_MARKER = '<!-- coding-principles:end -->';

export function startMarker(version, mode) {
  return `<!-- coding-principles:start v${version} mode=${mode} -->`;
}

export function wrapBlock(body, version, mode) {
  return `${startMarker(version, mode)}\n${body.trimEnd()}\n${END_MARKER}`;
}

export function findBlock(text) {
  const match = START_RE.exec(text);
  if (!match) return null;
  const endIndex = text.indexOf(END_MARKER, match.index);
  if (endIndex === -1) return null;
  return { start: match.index, end: endIndex + END_MARKER.length, version: match[1], mode: match[2] };
}

export function upsertBlock(text, block) {
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const fitted = block.replace(/\r?\n/g, eol);
  const found = findBlock(text);
  if (found) return text.slice(0, found.start) + fitted + text.slice(found.end);
  if (text === '') return `${fitted}${eol}`;
  const base = text.endsWith('\n') ? text : `${text}${eol}`;
  return `${base}${eol}${fitted}${eol}`;
}

export function removeBlock(text) {
  const found = findBlock(text);
  if (!found) return text;
  let before = text.slice(0, found.start);
  let after = text.slice(found.end).replace(/^\r?\n/, '');
  if (after === '' && /\r?\n\r?\n$/.test(before)) before = before.replace(/\r?\n$/, '');
  return before + after;
}
