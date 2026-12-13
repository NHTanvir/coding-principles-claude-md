# coding-principles-claude-md: a Karpathy-style CLAUDE.md and AGENTS.md for every coding agent

Karpathy's four coding principles as a safe, idempotent block for every agent file, plus a diff check that proves the agent stayed surgical.

```sh
npx github:NHTanvir/coding-principles-claude-md install --agent all --dry-run
npx github:NHTanvir/coding-principles-claude-md install --agent all
npx github:NHTanvir/coding-principles-claude-md check-diff --scope "src/**"
```

## What you get

- **The principles**: think before coding, simplicity first, surgical changes, goal-driven execution, and verify before you say done. Read them in [`src/principles.md`](src/principles.md) (about 350 words) or [`src/principles-lite.md`](src/principles-lite.md) (150 words or fewer).
- **One source, every agent**: the same text rendered into the file each agent reads.
- **Safe install**: a versioned, marked block. Install twice and nothing changes; update replaces the block; uninstall removes only the block.
- **A check**: `check-diff` flags whitespace-only hunks, comment-only hunks and files outside the scope you set.

| Agent | File | `--agent` |
| --- | --- | --- |
| Claude Code | `CLAUDE.md` | `claude` |
| Codex CLI, OpenCode and other AGENTS.md readers | `AGENTS.md` | `codex` |
| Gemini CLI | `GEMINI.md` | `gemini` |
| Cursor | `.cursor/rules/coding-principles.mdc` | `cursor` |
| GitHub Copilot | `.github/copilot-instructions.md` | `copilot` |

## Install

Requires Node 22 or newer. Nothing is published to npm; `npx github:` runs the CLI straight from this repository and it has no runtime dependencies.

```sh
# Preview, then write, for Claude Code only (the default agent)
npx github:NHTanvir/coding-principles-claude-md install --dry-run
npx github:NHTanvir/coding-principles-claude-md install

# Several agents, short version
npx github:NHTanvir/coding-principles-claude-md install --agent claude,codex,gemini --mode lite
```

The block looks like this, and text outside it is never touched:

```markdown
<!-- coding-principles:start v0.1.0 mode=full -->
## Coding principles
...
<!-- coding-principles:end -->
```

**Without Node.** Download a ready-made file from [`dist/`](dist/) (or [`dist/lite/`](dist/lite/)) into a project that does not have one yet:

```sh
curl -fsSL -o CLAUDE.md https://raw.githubusercontent.com/NHTanvir/coding-principles-claude-md/main/dist/CLAUDE.md
```

If the file already exists, use the CLI instead of appending with `>>`: appending twice gives you two copies.

**As a Claude Code plugin.** The repository is also a plugin marketplace with one skill, [`skills/coding-principles/SKILL.md`](skills/coding-principles/SKILL.md):

```text
/plugin marketplace add NHTanvir/coding-principles-claude-md
/plugin install coding-principles@coding-principles-claude-md
```

## Commands

| Command | What it does |
| --- | --- |
| `install` | Add the block, or replace an older one. Creates the file if missing. |
| `uninstall` | Remove the block and the blank line it added. Deletes the file if nothing else was in it. |
| `status` | Print `missing`, `current (full)` or `outdated (installed vX, current vY)` per file. |
| `check-diff` | Check the working tree diff for drive-by edits. |
| `build` | Regenerate `dist/` and `skills/` from `src/` (`--check` compares only). |

Options: `--agent claude|codex|gemini|cursor|copilot|all` (comma list allowed; default `claude` for install and uninstall, `all` for status), `--mode full|lite`, `--dry-run` (prints a unified diff, writes nothing), `--cwd <dir>` (default: the git root).

Exit codes: `0` ok, `1` findings (`check-diff`, `build --check`), `2` bad flags or an unreadable file.

## check-diff

```sh
npx github:NHTanvir/coding-principles-claude-md check-diff --scope "src/**" --scope "test/**"
```

It reads `git diff --unified=0` plus untracked files (or `--staged`, `--stdin`, `--diff <file>`) and prints `path:line rule message`:

```text
src/app.js:3 whitespace-only hunk changes only whitespace
src/app.js:12 comment-only hunk changes only comments
README.md:1 out-of-scope file is outside --scope src/**
```

| Rule | Fires when |
| --- | --- |
| `whitespace-only` | A hunk's removed and added lines are equal once all whitespace is ignored, including added blank lines. |
| `comment-only` | Every non-blank changed line in a hunk is a comment. Line-based, for js/ts, go, rs, py, rb, sh, css/scss and html. |
| `out-of-scope` | A changed or untracked file matches none of the `--scope` globs (`**` crosses folders, `*` does not; paths are relative to the git root). |

`--json` prints `{ "count": n, "findings": [...] }` for scripts and hooks.

**Claude Code hook.** [`examples/claude-hook.json`](examples/claude-hook.json) runs `check-diff` when Claude finishes a turn. Merge it into `.claude/settings.json`. With findings, it exits 2, so Claude Code passes the findings back to the agent to fix. Drop `|| exit 2` to make it advisory, and add `--scope` to fit your project.

Limits: comment detection is per line, so Python docstrings are not recognised, and an edited middle line of a block comment counts as a comment only when it starts with `*`. A finding is a signal, not a verdict.

## Comparison

This builds on [multica-ai/andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills), which turned Andrej Karpathy's notes into the four principles. The principles here are reworded from that work and credited in every generated file.

| | andrej-karpathy-skills | this project |
| --- | --- | --- |
| Agents | Claude Code, Cursor | Claude Code, AGENTS.md readers, Gemini CLI, Cursor, Copilot |
| Source | Hand-synced files | One source, CI checks drift |
| Install | `curl … >> CLAUDE.md` | Idempotent marked block, update, uninstall, dry run |
| Length | One version | Full and lite |
| Measurement | None | `check-diff` and an example hook |
| License | No `LICENSE` file (README says MIT) | MIT `LICENSE` file |

Use this project when you run more than one agent, already have an instruction file you must not clobber, or want to measure drive-by edits. Use the original when you want its single file for Claude Code or Cursor and nothing else. Details: [docs/vs-andrej-karpathy-skills.md](docs/vs-andrej-karpathy-skills.md).

Does it work? Not measured yet: [docs/evidence.md](docs/evidence.md) has the method and says "not yet run" until real runs exist.

## FAQ

- [How do I stop Claude Code from overengineering?](docs/faq/stop-claude-code-overengineering.md)
- [How do I stop an AI agent making unrelated changes?](docs/faq/stop-unrelated-changes.md)
- [CLAUDE.md vs AGENTS.md vs GEMINI.md: which file does each agent read?](docs/faq/claude-md-vs-agents-md-vs-gemini-md.md)
- [How do I update a CLAUDE.md without losing my own rules?](docs/faq/update-without-losing-rules.md)
- [Does the Karpathy CLAUDE.md work with Codex, Gemini or Copilot?](docs/faq/karpathy-claude-md-other-agents.md)

## Development

```sh
npm ci
npm test          # node --test, built-ins only
npm run lint:md   # markdownlint-cli2
npm run build     # regenerate dist/ and skills/ after editing src/
```

Edit `src/`, never `dist/` or `skills/` by hand; CI rebuilds and fails if they differ.

## License

[MIT](LICENSE)
