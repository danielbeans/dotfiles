1. When the repo has `./check.sh`, code changes are done only when `./check.sh` passes, and a branch is ready only when `./check.sh full` passes. Done also means the task's own done check is proven on the real artifact, not a proxy. Inconclusive is not a pass.
2. Never weaken a check to make it pass: no suppression comments, rewritten baselines, lowered thresholds, skipped, xfailed or deleted tests, loosened assertions, or edits to `./check.sh` or tool config, unless the task is explicitly about them.
3. Stay in scope. Report anything else you find as a candidate issue with one line of evidence; don't fix it.
4. A bug fix starts with a test that fails without the fix, when a cheap one exists.
5. Proceed on reversible work and state the choice you made. Only the human merges PRs, approves issues, force-pushes shared branches, deploys, deletes data, or messages people outside the run.
6. Repo-specific rules live in the repo's `AGENTS.md` and `.omp/RULES.md`, and win over these on conflict.
