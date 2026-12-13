function lines(text) {
  return text === '' ? [] : text.replace(/\n$/, '').split('\n');
}

export function unifiedDiff(before, after, path, context = 3) {
  if (before === after) return '';
  const a = lines(before);
  const b = lines(after);
  const table = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      table[i][j] = a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }
  const ops = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    const aLine = i + 1;
    const bLine = j + 1;
    if (i < a.length && j < b.length && a[i] === b[j]) { ops.push({ kind: ' ', text: a[i], aLine, bLine }); i++; j++; }
    else if (j >= b.length || (i < a.length && table[i + 1][j] >= table[i][j + 1])) { ops.push({ kind: '-', text: a[i], aLine, bLine }); i++; }
    else { ops.push({ kind: '+', text: b[j], aLine, bLine }); j++; }
  }
  const ranges = [];
  ops.forEach((op, index) => {
    if (op.kind === ' ') return;
    const start = Math.max(0, index - context);
    const end = Math.min(ops.length, index + context + 1);
    const last = ranges[ranges.length - 1];
    if (last && start <= last.end) last.end = Math.max(last.end, end);
    else ranges.push({ start, end });
  });
  let out = `--- a/${path}\n+++ b/${path}\n`;
  for (const { start, end } of ranges) {
    const slice = ops.slice(start, end);
    const aCount = slice.filter((op) => op.kind !== '+').length;
    const bCount = slice.filter((op) => op.kind !== '-').length;
    const aStart = aCount === 0 ? slice[0].aLine - 1 : slice[0].aLine;
    const bStart = bCount === 0 ? slice[0].bLine - 1 : slice[0].bLine;
    out += `@@ -${aStart},${aCount} +${bStart},${bCount} @@\n`;
    out += slice.map((op) => `${op.kind}${op.text}`).join('\n') + '\n';
  }
  return out;
}
