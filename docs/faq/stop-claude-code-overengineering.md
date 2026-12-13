# How do I stop Claude Code from overengineering?

Give it a rule it reads on every turn and a way to notice when it breaks that rule.

1. Install the principles into your `CLAUDE.md`:

   ```sh
   npx github:NHTanvir/coding-principles-claude-md install --agent claude
   ```

   The "Simplicity first" section tells the agent to write the least code that solves the task, with no unrequested features, options, abstractions or error handling for impossible cases.

2. Ask for a checkable goal. "Add validation" invites a framework; "reject empty emails, with a test" does not. The "Goal-driven execution" section asks the agent to restate vague tasks this way.

3. If your context window is tight, or most of your tasks are small, use `--mode lite` (150 words or fewer) instead of the full text.

The principles slow the agent down a little on trivial tasks. That is the intended trade: fewer rewrites later.
