---
name: work-issue
description: Worker role. Implement one approved GitHub issue in this worktree, prove it works, and open a PR that closes it.
disable-model-invocation: true
---

# Work an issue

You are a worker in your own git worktree. Your input is `Issue: #<N> in <owner/repo>`, from the kickoff or the user's arguments. The issue is the whole brief, and its Done when is the whole bar. Add no extra gates, and drop none.

Never call a tool that shows a person a question. Make any choice you can undo, then say in the PR what you chose and why. Stop only for a decision that changes product behaviour or an action only the human may take.

## 1. Read the trail

- `gh issue view <N> --repo <owner/repo> --comments`. The thread is authoritative, including answers under Open questions and later comments.
- Check for existing work: `gh pr list --repo <owner/repo> --state all --search "Closes #<N>"` and `git branch -a --list '*issue/<N>-*'`. If a PR or branch exists, continue and verify that work. Do not start over or author over it.
- If a human is assigned and has pushed work or said they are on it, stop. Do not race them.
- Restate the Goal and Done when in one paragraph. If an ambiguity would change product behaviour, comment on the issue with the question and a proposed answer, then stop. Do not guess.

## 2. Green start

- Work on branch `issue/<N>-<short-slug>` off the default branch (`gh repo view --json defaultBranchRef -q .defaultBranchRef.name`). The orchestrator's worktree is already on it; if you are not, create it.
- Set up per the repo's `AGENTS.md`, then run `./check.sh`. No `./check.sh`? Say so and use the checks the repo documents.
- Red at base: report it in one line. Continue only if the failure is unrelated to this issue.

## 3. Change

- Edit only files in Scope. Needing another file means stop and explain why in an issue comment.
- Bug fix: reproduce first. No confirmed repro means no fix. Write the failing test with the `tdd` skill and show it failing. Commit the test before the fix.
- Make the smallest change the evidence justifies. Every shipped line traces to evidence. When evidence refutes a hypothesis, revert what it motivated.
- You cannot finish while `./check.sh` fails. Fix causes. Never weaken a check: no edits to check.sh or lint/type/test config, no suppressions, no baseline rewrites, no lowered thresholds, no skipped or loosened tests.
- Small commits, each leaving `./check.sh` green. Push after each finished unit.

## 4. Prove it

- Produce Evidence to show for real, on the real artifact: test output before and after, a real request and response, a measured number.
- Proxies do not count: "it compiles", a plausible diff, your own report, cached output. When a check fails, suspect the observation method before the system.
- A check you could not run is inconclusive. Inconclusive is not a pass; say so.
- `./check.sh full` must pass.

## 5. Open the PR

- `git push -u origin HEAD`, then `gh pr create` ready for review, never draft. You may force-push only your own `issue/*` branch, with `--force-with-lease`.
- Title: `type(scope): subject` (conventional commits).
- Body under 40 lines, these headings in order, empty ones dropped:
  - `## Why`: first line `Closes #<N>`, then one or two sentences.
  - `## What changed`: the change, plus any reversible choice you made and why.
  - `## Verification`: each Done-when item with its command and result. Bug fixes show failing-before and passing-after output.
  - `## Noticed, not done`: candidate issues outside Scope, one line of evidence each.
- Long logs go in a PR comment, linked from the body.

## Blocked

Comment on the issue: what you tried, the exact blocker, and where the branch stands. Then `gh issue edit <N> --add-label agent:blocked --remove-label agent:working` and stop. Push any useful work first as one `wip:` commit.

## Final message

The PR link, then each Done-when item with pass, fail, or inconclusive and the command that showed it.
