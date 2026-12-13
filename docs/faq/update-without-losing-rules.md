# How do I update a CLAUDE.md without losing my own rules?

The installer only ever touches its own marked block:

```markdown
<!-- coding-principles:start v0.1.0 mode=full -->
## Coding principles
...
<!-- coding-principles:end -->
```

- **Install** appends the block if it is missing, or replaces it if it is there. Running it twice changes nothing.
- **Update** is the same command. A newer release replaces the old block in place; text above and below stays byte for byte.
- **Uninstall** removes the block and the blank line it added. If the file held nothing else, it is deleted.
- **Status** shows `missing`, `current` or `outdated (installed vX, current vY)` per file.

Preview any change first:

```sh
npx github:NHTanvir/coding-principles-claude-md install --agent all --dry-run
```

`--dry-run` prints a unified diff and writes nothing.

Do not edit inside the block; the next update overwrites it. Put your own rules outside the markers.
