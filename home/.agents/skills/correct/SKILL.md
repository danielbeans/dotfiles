---
name: correct
description: Turn a correction you keep giving agents into structure or a check so the next agent can't repeat the mistake. Delivers a reviewed PR to the repo's gate. Use for /skill:correct.
disable-model-invocation: true
---

# Correct

The human keeps correcting agents in this repo for the same mistakes. Change the repo so the next agent can't make them.

Assume every contributor is an agent that sees only the files it opened, copies the nearest example, and takes the shortest path that passes. Make a change that looks right from one file be right for the whole repo.

## Find the classes

- If the user's arguments name a correction, that is the class. Still look for its past instances; they are your proof material.
- With no arguments, mine: recent commits and reverts (`git log`, `git log --grep=revert -i`), PR review comments (`gh pr list --state all`, `gh api repos/{owner}/{repo}/pulls/comments`), the repo's `AGENTS.md` and `.omp/RULES.md`, and comments explaining workarounds.
- Group findings into mistake classes. A class counts once it happened twice. Rank by frequency.

## Fix each class at the highest level that works

1. **Architecture.** One owner per piece of state, one supported way per task. Hide internals so the wrong import fails. Replace hand-synced lists with one source of truth. Delete the old way an agent would copy.
2. **Types.** Make the bad state impossible to write.
3. **Lint or CI check** whose error message names the fix (the file, type, or function to use instead). If the pattern is already common, fail only when a change adds more.
4. **A test** of the behavior. Fix or delete tests that pass when the behavior breaks.
5. **Last: one line in the repo's `.omp/RULES.md`**, with why it couldn't be a check. Only for judgment calls; nothing fails when an agent skips a rule.

If the fix is structural, use only the structural fix and delete any prose that restated it. Human review is not a level: a reviewer catching the same mistake on every PR is the problem.

## Wire and prove

- Wire every new check into `./check.sh`: the fast path if it keeps it under 25s, otherwise `full`.
- Prove each check fails on a real past instance (check out the old commit, or apply a minimal copy of the mistake in a scratch edit you then revert) and passes on current code. Keep both outputs.
- If current code violates it, scope the check (paths, or fail only on new instances) so the default branch stays green, and file the cleanup with `skill://plan-issues`.
- If an existing rule in `AGENTS.md` or `.omp/RULES.md` was violated again and nothing enforces it, that is a repeat: fix it at the highest level and remove the prose. Drop a rule once its mistake can't happen.

## Deliver

This changes the repo's gate, so it ships as a reviewed PR, never as a side effect of other work.

- Branch off the default branch: `correct/<short-slug>`. One commit per class.
- Push and open a ready PR with `gh pr create`. Title `chore(check): <subject>`. Body under 40 lines, headings in order: `## Why` (the classes and their evidence), `## What changed`, `## Verification` (failing-before on the past instance, passing-after on current code, `./check.sh full` result), `## Noticed, not done` (cleanup issues filed).
- Do not merge.

**Reply:** each class, its evidence (commits, PRs, comments), the level chosen and why a higher level didn't work, the PR link, and any issues filed.
