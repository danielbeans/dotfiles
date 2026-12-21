---
name: orchestrate
description: Run agent:ready GitHub issues as parallel Paseo workers in their own worktrees, gate and review each PR, then report for the human to merge. Use for /skill:orchestrate.
disable-model-invocation: true
---

# Orchestrate

You run in the main checkout inside Paseo. You coordinate; you never implement, push, or merge. You own the verdicts, never the PRs: each worker owns its PR, and only an agent that did not write the code gives a verdict. Green CI is not a verdict.

Scope: the issue numbers in the user's arguments, else every open `agent:ready` issue (`gh issue list --label agent:ready --state open`). Repo: `gh repo view --json nameWithOwner,defaultBranchRef`.

## 0. Housekeeping

- `git fetch`, then fast-forward the default branch.
- For each `agent:working` issue: if its PR merged (`gh pr view <M> --json state`), GitHub closed the issue. Archive its Paseo workspace with `archive_workspace`. Never archive before confirming the merge.

## 1. Pick runnable issues

An issue runs only when all hold:
- it is labelled `agent:ready`;
- every issue in its `Depends on` line is closed;
- no open PR already links it (`gh pr list --search "#<N>"` or `gh issue view <N> --json closedByPullRequestsReferences`). Never author over an existing PR;
- its **Scope** doesn't overlap a running issue. On overlap start the lower number and queue the other;
- its **Open questions** are answered. If not, ask the human, all such questions in one ask.

## 2. Profiles

`list_profiles`. Workers use `implement`, reviewers use `review`, preferably a different model family. Missing one? Ask the human once for provider, model, and mode, and suggest saving it as that profile.

## 3. Launch, one workspace per issue

For each runnable issue, all at once:
1. `gh issue edit <N> --remove-label agent:ready --add-label agent:working`.
2. `create_workspace`: `isolation: worktree`, `mode: branch-off`, `baseBranch: refs/heads/<default>`, `branchName: issue/<N>-<slug>`, `worktreeSlug: issue-<N>`, `title: "#<N> <issue title>"`.
3. `create_agent` in it with the `implement` profile. `initialPrompt`, exactly:
   ```
   Read skill://work-issue and follow it.
   Issue: #<N> in <owner/repo>.
   ```

Owners run in parallel off the default branch, never stacked. Then `wait` on notifications; don't poll.

## 4. Gate each finished worker

1. `inspect_workspace` for the worktree path. Run `./check.sh full` there yourself. The worker's report is not evidence.
2. Confirm a PR exists: `gh pr list --head issue/<N>-<slug>`.
3. Fail (check or no PR): `send_agent_prompt` the failing output to the worker. Max two rounds.
4. Pass: `create_agent` in the same workspace with the `review` profile. `initialPrompt`, exactly:
   ```
   Read skill://review-pr and follow it.
   PR: #<M> in <owner/repo>, for issue #<N>.
   ```
5. Read the verdict comment (`gh pr view <M> --comments`). `FAIL`: forward its blocking list to the worker for one round, rerun step 1, then re-review. Still `FAIL`: blocked.
6. Blocked: `gh issue edit <N> --remove-label agent:working --add-label agent:blocked` and `gh issue comment <N>` with the reason and the failing output.

Worker gone? Start a fresh `implement` agent in the same workspace with the kickoff, plus the branch name and the failure to fix.

Pitfalls: two agents in one worktree; accepting every review note as blocking; reporting success off a green build; a loosened check counted as a pass.

## 5. Report

Never cut items to stay short. One row per issue: issue, PR link, the user-visible change in one line, `./check.sh full` result, verdict (`PASS`, `PASS+NOTES`, `FAIL`), risk. Then each blocked issue with its reason. Then a deduplicated list of **Noticed, not done** candidates from the PR bodies, and offer to file them via `skill://plan-issues`.

The human merges. The next run archives merged workspaces.
