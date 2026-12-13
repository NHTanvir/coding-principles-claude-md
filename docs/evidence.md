# Evidence

Status: **not yet run.** No measured results exist yet. This page describes the method; numbers will be added only after real runs.

## Method

1. Pick three public sample tasks, each in its own small repository, each with a clear goal and a test.
2. Run the same agent on each task twice from a clean checkout: once with no instruction file, once with `install --agent <agent>`.
3. After each run, record from the working tree:
   - `coding-principles check-diff --scope "<files the task needs>" --json` finding counts per rule;
   - changed lines (`git diff --stat`);
   - whether the task's test passes.
4. Publish the raw `--json` output and diffs next to the table, so anyone can recheck the numbers.

`check-diff` is mechanical. It counts whitespace-only hunks, comment-only hunks and files outside the scope; it does not judge whether a change was good.

## Results

Not yet run.
