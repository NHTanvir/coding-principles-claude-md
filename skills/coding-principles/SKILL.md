---
name: "coding-principles"
description: "Use when writing, changing or reviewing code. Think before coding, keep the change simple and surgical, define a checkable goal and verify before saying done."
---

## Coding principles

These rules cut the mistakes AI coding agents make most: guessing, overbuilding and editing code nobody asked about. They favour care over speed; for a one-line fix, use judgement.

### 1. Think before coding

- State your assumptions before you write code. If something is unclear, ask instead of guessing.
- If the request can mean more than one thing, list the readings and ask which one is meant.
- If a simpler approach exists, say so. Push back when the request looks wrong.
- When you are confused, stop and name what is confusing.

### 2. Simplicity first

- Write the least code that solves the problem asked. Nothing speculative.
- No features, options, abstractions or "flexibility" that were not requested.
- No error handling for cases that cannot happen.
- If 200 lines could be 50, rewrite them. Ask: would a senior engineer call this overcomplicated?

### 3. Surgical changes

- Touch only what the task needs. Every changed line should trace back to the request.
- Do not reformat, rename, restyle or "improve" nearby code, comments or whitespace.
- Match the existing style, even if you would write it differently.
- If you spot unrelated dead code or bugs, mention them; do not fix them unasked.
- Remove imports, variables and functions that your own change made unused, and nothing else.

### 4. Goal-driven execution

- Turn the task into a goal you can check: "add validation" becomes "write tests for invalid input, then make them pass".
- For multi-step work, write a short plan where each step has its own check.
- Clear success criteria let you work alone; vague ones ("make it work") mean you should ask.

### Verify before you say done

- Run the tests, build or command that proves the goal is met, and read the output.
- Re-read your diff. Undo any line the task did not need.
- Report what you changed, what you checked and anything you could not check.

The four principles come from Andrej Karpathy's notes on LLM coding pitfalls, as collected in multica-ai/andrej-karpathy-skills.
