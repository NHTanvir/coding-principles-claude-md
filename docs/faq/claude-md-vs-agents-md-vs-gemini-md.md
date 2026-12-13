# CLAUDE.md vs AGENTS.md vs GEMINI.md: which file does each agent read?

Each coding agent looks for its own instruction file in the project root:

| Agent | File | `--agent` |
| --- | --- | --- |
| Claude Code | `CLAUDE.md` | `claude` |
| Codex CLI, OpenCode and other AGENTS.md readers | `AGENTS.md` | `codex` |
| Gemini CLI | `GEMINI.md` | `gemini` |
| Cursor | `.cursor/rules/coding-principles.mdc` | `cursor` |
| GitHub Copilot | `.github/copilot-instructions.md` | `copilot` |

The content is the same in all of them. Only the path changes, and Cursor's file gets frontmatter (`alwaysApply: true`) so the rule is always on.

Agent tools change which files they read. Check your tool's documentation if a file seems to be ignored; many newer tools also read `AGENTS.md`.

Install for every agent at once:

```sh
npx github:NHTanvir/coding-principles-claude-md install --agent all
```

Or only some: `--agent claude,codex`.
