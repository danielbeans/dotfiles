# Agent skills

- `~/.agents/skills/<name>/SKILL.md`: user-level skills, tracked in dotfiles, work in any repo (read by Oh My Pi, Codex, Pi).
- `~/.omp/agent/RULES.md`: user-wide hard rules, in every omp session and subagent.
- `~/.omp/agent/extensions/gate.ts`: stop gate; a main session can't finish while `./check.sh` fails.

## Workflow

1. `/skill:plan-issues <goal>` files GitHub issues labelled `agent:proposed`.
2. You edit each issue, answer its open questions, and relabel it `agent:ready`.
3. `/skill:orchestrate` (in Paseo) starts one worker per issue in its own worktree; each opens a PR.
4. An independent reviewer posts `Agent review: PASS | PASS+NOTES | FAIL` on the PR. On a pass, the orchestrator requests your review, so the PR lands in your GitHub inbox (Review requested). Agents act as `danielbeans-bot` (see `~/.config/git/agent.gitconfig`), so GitHub lets them request you.
5. You merge, or send it back: leave inline comments and submit the review as **Request changes**. Plain comments without that don't send it back.
6. The next `/skill:orchestrate` run sends your feedback to the issue's worker. It fixes each comment or replies with a reason, then gets re-gated and re-reviewed, and the orchestrator re-requests your review.

## Repo contract

- `./check.sh` is the fast gate (under 25s); `./check.sh full` is everything CI runs. Agents treat it as a black box.
- Repo-specific rules go in the repo's `AGENTS.md` and `.omp/RULES.md`; they win over the user-wide rules.

## Skills

Invoke with `/skill:<name> args`.

| Skill | What it does |
|---|---|
| plan-issues | Turn a rough goal into `agent:proposed` issues, then stop |
| orchestrate | Run `agent:ready` issues as parallel workers, get each PR reviewed, report |
| work-issue | Worker role: implement one issue, prove it, open a PR |
| review-pr | Reviewer role: verify a PR independently and post a verdict |
| correct | Turn a repeated correction into structure or a check, as a PR |
| tdd | Failing test first for a bug fix (also loads on its own) |
| sharpen | Rewrite a prompt to ask for a deeper version of the task |
| scaffold-repo | Set up a repo for the agent workflow: agent labels, check.sh contract, AGENTS.md, .omp/RULES.md, CI, paseo.json |

## Adding a skill

From the wild: `git clone --depth 1 <repo> /tmp/x && cp -r /tmp/x/<path> ~/.agents/skills/`. Check its `SKILL.md` has `name` and `description` in the frontmatter, then add a row below. mise's history watcher syncs it (or run `mise dot save && mise dot sync`).

Repo-specific: put it in `<repo>/.agents/skills/<name>/` or `<repo>/.omp/skills/<name>/`.

### Imported

| Skill | Source URL | Date |
|---|---|---|

Several skills adapt ideas and text from pstack by Lauren Tan (MIT), https://github.com/cursor/plugins/tree/main/pstack
