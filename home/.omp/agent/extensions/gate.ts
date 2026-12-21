// Stop gate: the main agent cannot finish a turn that leaves code changes while `./check.sh fast` fails.
//
// - User-level (~/.omp/agent/extensions, tracked in dotfiles): repos without an executable ./check.sh are ignored.
// - Changes that touch only Markdown (docs, skills, notes) skip the check.
// - After MAX_BLOCKS consecutive refusals the agent may stop, handing the failure back to you.
// - omp waits ~30s for stop handlers, so ./check.sh fast must stay well under CHECK_TIMEOUT_MS;
//   a timeout counts as a failure.
// - session_stop never fires for omp task subagents. Run parallel workers as separate Paseo agents,
//   and treat `./check.sh full` in CI as the real barrier.
import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";

const MAX_BLOCKS = 4;
const CHECK_TIMEOUT_MS = 25_000;
const LOG_TAIL_CHARS = 4_000;

export default function gate(pi: ExtensionAPI) {
	let blocks = 0;

	pi.on("session_stop", async event => {
		if (!event.stop_hook_active) blocks = 0;

		const status = await pi.exec("git", ["status", "--porcelain", "--untracked-files=all"]);
		if (status.code !== 0) return; // not a git repo
		const changed = status.stdout
			.split("\n")
			.filter(Boolean)
			.map(line => line.slice(3));
		if (changed.every(path => path.endsWith(".md"))) return;

		const probe = await pi.exec("test", ["-x", "./check.sh"]);
		if (probe.code !== 0) return;

		const run = await pi.exec("./check.sh", ["fast"], { timeout: CHECK_TIMEOUT_MS });
		if (run.code === 0 && !run.killed) {
			blocks = 0;
			return;
		}
		if (++blocks > MAX_BLOCKS) return;

		const log = `${run.stdout}${run.stderr}`.slice(-LOG_TAIL_CHARS);
		const why = run.killed ? `timed out after ${CHECK_TIMEOUT_MS / 1000}s` : `exited ${run.code}`;
		return {
			decision: "block",
			reason: [
				`./check.sh fast ${why} (refusal ${blocks}/${MAX_BLOCKS}). You cannot finish until it passes.`,
				"Fix the cause in the code. Do not weaken the check: no new noqa / type: ignore,",
				"no `basedpyright --writebaseline`, no skipped or deleted tests, no edits to ./check.sh.",
				"If the failure is outside your task, stop and say so instead of working around it.",
				"",
				log,
			].join("\n"),
		};
	});
}
