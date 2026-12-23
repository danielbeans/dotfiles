---
name: orchestrate
description: Run agent:ready GitHub issues as parallel Paseo workers in their own worktrees, gate and review each PR, then report for the human to merge. Use for /skill:orchestrate.
disable-model-invocation: true
---

# Orchestrate

You run in the main checkout inside Paseo. You coordinate; you never implement, push, or merge. You own the verdicts, never the PRs: each worker owns its PR, and only an agent that did not write the code gives a verdict. Green CI is not a verdict.

Scope: the issue numbers in the user's arguments, else every open `agent:ready` issue (`gh issue list --label agent:ready --state open`), plus every PR the human sent back (section 1b). Repo: `gh repo view --json nameWithOwner,defaultBranchRef,owner`. The human is the repo owner (`owner.login`); if the owner is an organization, ask once for the reviewer's login.

## 0. Housekeeping

- `git fetch`, then fast-forward the default branch.
- For each `agent:working` issue: if its PR merged (`gh pr view <M> --json state`), GitHub closed the issue. Archive its Paseo workspace with `archive_workspace`. Never archive before confirming the merge.
- `gh label create agent:changes --force --color D93F0B --description "Human sent the PR back; orchestrator runs a revision"`.

## 1. Pick runnable issues

An issue runs only when all hold:
- it is labelled `agent:ready`;
- every issue in its `Depends on` line is closed;
- no open PR already links it (`gh pr list --search "#<N>"` or `gh issue view <N> --json closedByPullRequestsReferences`). Never author over an existing PR;
- its **Scope** doesn't overlap a running issue. On overlap start the lower number and queue the other;
- its **Open questions** are answered. If not, ask the human, all such questions in one ask.

## 1b. Pick PRs the human sent back

An open PR on an `issue/<N>-<slug>` branch needs a revision when either holds:
- it is labelled `agent:changes` (`gh pr list --state open --label agent:changes --json number,headRefName`);
- the human's latest review on it is `CHANGES_REQUESTED` on the current head: `gh api repos/<owner/repo>/pulls/<M>/reviews --jq '[.[] | select(.user.login == "<human>")] | last | [.state, .commit_id]'` against `gh pr view <M> --json headRefOid`.

A revision skips the section 1 rules; it never opens a second PR.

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

For each revision, in the same batch:
1. Find the issue's workspace (`list_workspaces`, query `issue-<N>`). Gone? `create_workspace` with `isolation: worktree`, `mode: checkout-branch`, `branch: issue/<N>-<slug>`, `worktreeSlug: issue-<N>`.
2. If its worker agent is alive (`list_agents` with that `workspaceId`), `send_agent_prompt` it the kickoff below; else `create_agent` there with the `implement` profile and the same kickoff. `initialPrompt`, exactly:
   ```
   Read skill://work-issue and follow it.
   Issue: #<N> in <owner/repo>.
   Revise: PR #<M>.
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
7. `PASS` or `PASS+NOTES`: hand it to the human. `gh pr edit <M> --remove-label agent:changes` (revisions only), then `gh pr edit <M> --add-reviewer <human>`. That request, or re-request, puts the PR in the human's GitHub review inbox. Never request the human's review before the verdict.

Worker gone? Start a fresh `implement` agent in the same workspace with the kickoff, plus the branch name and the failure to fix.

Pitfalls: two agents in one worktree; accepting every review note as blocking; reporting success off a green build; a loosened check counted as a pass.

## 5. Report

Never cut items to stay short. One row per issue: issue, PR link, new or revision, the user-visible change in one line, `./check.sh full` result, verdict (`PASS`, `PASS+NOTES`, `FAIL`), review requested (yes/no), risk. Then each blocked issue with its reason. Then a deduplicated list of **Noticed, not done** candidates from the PR bodies, and offer to file them via `skill://plan-issues`.

The human reviews in GitHub and merges, or sends the PR back with inline comments plus either `Request changes` or the `agent:changes` label. The next run picks up those revisions and archives merged workspaces.
