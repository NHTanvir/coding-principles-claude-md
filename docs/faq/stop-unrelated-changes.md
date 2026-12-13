# How do I stop an AI agent making unrelated changes?

Two parts: tell it, then check it.

**Tell it.** The "Surgical changes" section says: touch only what the task needs, do not reformat or rename nearby code, match the existing style, and mention unrelated problems instead of fixing them.

**Check it.** Run `check-diff` on the agent's working tree:

```sh
npx github:NHTanvir/coding-principles-claude-md check-diff --scope "src/**"
```

It reads `git diff --unified=0` (plus untracked files) and prints one line per finding:

```text
src/app.js:3 whitespace-only hunk changes only whitespace
src/app.js:12 comment-only hunk changes only comments
README.md:1 out-of-scope file is outside --scope src/**
```

Exit code 1 means it found something. Use `--json` for scripts, `--staged` for the index, or `--stdin` / `--diff <file>` to check any diff.

**Automate it.** `examples/claude-hook.json` is a Claude Code Stop hook. Merge it into `.claude/settings.json`; when the agent finishes with findings, the hook exits 2 and Claude Code shows the findings to the agent so it can undo them. Remove `|| exit 2` from the command to make the hook advisory only.

A finding is a signal, not a verdict. A comment-only hunk is fine when the task was "document this function".
