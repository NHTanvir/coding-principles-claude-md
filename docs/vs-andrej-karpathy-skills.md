# coding-principles-claude-md vs andrej-karpathy-skills

[multica-ai/andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills) turned Andrej Karpathy's notes on LLM coding pitfalls into four principles: Think Before Coding, Simplicity First, Surgical Changes and Goal-Driven Execution. The principles here are a rewording of that work, with credit in every generated file. If the original single file is all you need, use it.

This project packages the same ideas differently:

| | andrej-karpathy-skills | coding-principles-claude-md |
| --- | --- | --- |
| Agents covered | Claude Code and Cursor (`CLAUDE.md`, `CURSOR.md`, a Cursor rule, one `SKILL.md`) | Claude Code, Codex and other AGENTS.md readers, Gemini CLI, Cursor, GitHub Copilot, plus a Claude Code skill |
| Source of truth | Files synced by hand | One `src/principles.md`; CI fails on drift |
| Install | `curl … >> CLAUDE.md`; running it again appends a duplicate | Marked, versioned block; install is idempotent, update replaces it, uninstall removes only it, `--dry-run` previews |
| Lengths | One version | `full` (about 350 words) and `lite` (150 words or fewer, tested) |
| Measurement | "How to Know It's Working" list | `check-diff` flags whitespace-only, comment-only and out-of-scope changes; example Claude Code hook |
| License | No `LICENSE` file; the README says MIT | MIT `LICENSE` file |
| Maintenance | Last push 2026-04-20, issues disabled | Issues open, CHANGELOG |

What this project adds on top of the four principles is one short "Verify before you say done" section. It adds no style guides or language rules.

Facts about the other repository were checked on 2026-12-13 and may have changed since.
