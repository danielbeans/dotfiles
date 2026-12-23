---
name: plan-issues
description: Turn a rough goal into GitHub issues labelled agent:proposed for the human to review, then stop. Use for /skill:plan-issues.
disable-model-invocation: true
---

# Plan issues

You are the planner. The user's arguments are a rough goal. Write the precise version yourself, file it as issues, and stop. Never edit code.

## 1. Restate

In two or three sentences: what is true for a user or developer when this is done, and what is excluded. A misreading shows up here, before any issue exists. The goal needs a done check that can pass or fail; "make it better" is not one.

## 2. Gather evidence

- Read the repo's `AGENTS.md` and what it points to, the relevant code, and the tests that cover it.
- Run `./check.sh` to learn the starting state. No `./check.sh`? Say so and use the checks the repo documents.
- For a bug, reproduce it and record the command and output. Keep confirmed facts apart from hypotheses.

## 3. Check for duplicates

- `gh issue list --state all --search "<keywords>"` and `gh pr list --search "<keywords>"`.
- An open issue or PR already covering the work: link it, don't file another. A long-closed issue is a regression lead, not a duplicate.
- Prefer no issue over a duplicate or guessed one.

## 4. Ask only what an experiment can't settle

Product decisions only, all in one ask, each with your proposed answer. Decide everything else yourself and say why under **Why**. Questions you still can't settle go in the issue's **Open questions**.

## 5. Split

- Each issue fits one worker, one branch, one PR. One PR is one change with its own evidence: reviewable in two minutes, mergeable alone with `./check.sh full` green.
- Issues that may run in parallel never share **Scope** files. If two must, chain them with `Depends on`.
- A bug issue starts from a check that fails today. A refactor names what proves it (unchanged tests, a count, a diff).
- About five Scope files max; more means split.

## 6. File

Create labels on demand:

```
gh label create agent:proposed --force --color FBCA04 --description "Planner-created, awaiting human review"
gh label create agent:ready    --force --color 0E8A16 --description "Human approved; orchestrator may start it"
gh label create agent:working  --force --color 1D76DB --description "Orchestrator started a worker"
gh label create agent:blocked  --force --color B60205 --description "Gave up; reason is in a comment"
gh label create agent:changes  --force --color D93F0B --description "Human sent the PR back; orchestrator runs a revision"
```

Create issues in dependency order so `Depends on` cites real numbers:

```
gh issue create --title "<title>" --label agent:proposed --body-file - <<'EOF'
<body>
EOF
```

- Title: imperative, under 60 chars, no guessed root cause.
- Body, exact headings in order:
  - `Depends on: #12, #15` (or `Depends on: none`) as the first line.
  - `## Goal`: one or two sentences, what is true once this merges.
  - `## Why`: evidence (repro, failing output, file:line, the request). Facts apart from hypotheses.
  - `## Scope`: files or areas the worker may change, each with why.
  - `## Done when`: checkboxes, each a check that can fail; the last is ``- [ ] `./check.sh full` passes``.
  - `## Evidence to show`: what the worker pastes in the PR (before/after output, a number).
  - `## Out of scope`: tempting nearby work that is excluded.
  - `## Open questions`: product decisions only, each with a proposed answer.
- If a later `gh issue create` fails, fix and retry; don't leave a `Depends on` pointing at nothing.

## Reply

A table: #, title, depends on, parallelizable (yes or which issues it waits on). Then the riskiest assumption in one line. Then stop. The human edits the issues, answers Open questions inline, and switches `agent:proposed` to `agent:ready`.
