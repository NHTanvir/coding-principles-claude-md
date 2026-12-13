# Does the Karpathy CLAUDE.md work with Codex, Gemini or Copilot?

The principles are plain Markdown, so any agent that reads an instruction file can follow them. The original repository ships files for Claude Code and Cursor only.

This project renders the same text into the file each agent reads: `AGENTS.md` for Codex CLI and other AGENTS.md readers, `GEMINI.md` for Gemini CLI, and `.github/copilot-instructions.md` for GitHub Copilot, plus `CLAUDE.md`, a Cursor rule and a Claude Code skill.

```sh
npx github:NHTanvir/coding-principles-claude-md install --agent codex,gemini,copilot
```

All outputs come from one source, `src/principles.md`, and CI fails if any generated file drifts from it.

How well each agent follows the rules has not been measured yet. See [evidence](../evidence.md).
