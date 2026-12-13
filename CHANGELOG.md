# Changelog

All notable changes to this project are written here.

## [Unreleased]

## [0.1.0]

### Added

- `src/principles.md` (full, about 350 words) and `src/principles-lite.md` (150 words or fewer): think before coding, simplicity first, surgical changes, goal-driven execution, and verify before done.
- Generated files for every agent in `dist/`: `CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, `.cursor/rules/coding-principles.mdc` and `.github/copilot-instructions.md`, in full and lite modes.
- `skills/coding-principles/SKILL.md` and a Claude Code plugin and marketplace manifest.
- CLI `coding-principles` with `build`, `install`, `uninstall`, `status` and `check-diff`.
- Versioned marked block, so install is idempotent, update replaces the old block and uninstall leaves your own text untouched.
- `check-diff` flags whitespace-only hunks, comment-only hunks and files outside `--scope`.
- Example Claude Code Stop hook that runs `check-diff`.
- CI on Node 22, 24 and 26 for Linux, Windows and macOS.
