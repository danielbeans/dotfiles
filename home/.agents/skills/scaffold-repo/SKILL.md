---
name: scaffold-repo
description: Prepare a repository for the agent issue workflow: GitHub agent labels, check.sh gate contract, AGENTS.md, .omp/RULES.md, CI, and paseo.json.
disable-model-invocation: true
---

# Scaffold a repo

You are scaffolding the current repository for the agent issue workflow (plan-issues → orchestrate → work-issue / review-pr). The user's arguments, if any, are the repo path. Never overwrite existing conventions: read what is there, add only what is missing, and match the repo's stack.

## 1. Inspect

Read `AGENTS.md` (if present), `check.sh`, `.omp/RULES.md`, `paseo.json`, `.github/workflows/`, and the manifest (Makefile, pyproject.toml, package.json, etc.). Note the default branch (`gh repo view --json defaultBranchRef -q .defaultBranchRef.name`).

## 2. Agent labels

Create the four labels idempotently; `--force` updates color and description without touching issues:

```
gh label create agent:proposed --force --color FBCA04 --description "Planner-created, awaiting human review"
gh label create agent:ready    --force --color 0E8A16 --description "Human approved; orchestrator may start it"
gh label create agent:working  --force --color 1D76DB --description "Orchestrator started a worker"
gh label create agent:blocked  --force --color B60205 --description "Gave up; reason is in a comment"
```

## 3. Quality gate: `./check.sh`

The workflow treats `./check.sh` as a black box. Ensure it exists, is executable, and supports:

- `./check.sh` (`fast`): format, lint, types, fast tests. Budget under 25s. The omp stop hook runs it.
- `./check.sh full`: adds lockfile verification and the full test suite / coverage floor. CI runs this.

Every step runs even after a failure so one run shows every problem, and the exit code is non-zero if any step failed. Keep it stack-idiomatic and reuse existing make targets. Do not invent checks the repo can't run, and do not weaken existing ones.

## 4. Repo docs

- `AGENTS.md`: title, stack summary, Commands (`./check.sh`, `./check.sh full`, how to run the app, how to run a subset), Layout, Where to look (work items are GitHub issues labelled `agent:ready`; workflow skills live at ~/.agents/skills; `.omp/RULES.md` holds the hard rules; subagents get rules but not AGENTS.md).
- `.omp/RULES.md`: only the hard rules a change must never break (immutable migrations, generated files, dependency commands, never weaken checks, no secrets). Keep it short; each rule names the forbidden action and the required alternative.

## 5. Paseo and CI

- `paseo.json`: `worktree.setup` commands to make a fresh worktree runnable, `scripts.check` running `./check.sh full`, and the dev service script if the repo has a web surface.
- `.github/workflows/`: one check workflow running `./check.sh full` on push and PRs, pinned tool versions from the repo's toolchain file (e.g. `mise.toml`).

## 6. Verify and report

- Run `./check.sh full` after any script change; it must pass.
- `gh label list --json name --jq '.[].name'` contains the four agent labels.
- Report a short checklist of what was created, what already existed and was left alone, and anything skipped with the reason.
