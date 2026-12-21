---
name: tdd
description: Use when the user asks for TDD, a failing test, or a regression test, or when a bug has an obvious cheap local test target. Skip when the test path is unclear, expensive, integration-heavy, or not requested.
---

# TDD bug fix

When a bug has a clear, cheap test path, make the broken behavior executable before changing production code: a focused regression test that fails before the fix and passes after it.

## Workflow

1. **Understand the bug.** Intended behavior, current behavior, affected path, smallest observable reproduction.
2. **Choose the narrowest executable check.** Prefer the closest test already used for that code path. If no practical test path is obvious, don't build one from scratch.
3. **Write the failing test first.** The smallest test that would have caught the bug. Encode intended behavior, not the current implementation.
4. **Run it before fixing.** Confirm it fails for the intended reason. If it passes or fails for another reason, fix the test or reproduction first.
5. **Fix the bug.** The smallest production change that satisfies the intended behavior.
6. **Rerun the test.** Confirm it passes.

A good test fails when the behavior breaks and keeps passing when only the internals change. Drive the code through its public interface and derive the expected value from the requirement.

## If a failing test is impractical

Use the closest executable check instead: a targeted script, a reproduction command, browser automation, or a focused integration check.

Prefer no new test over a bad test. A bad test mostly tests mocks, encodes implementation details, depends on timing or global state, needs expensive infrastructure for a small fix, or would be deleted right after proving the fix.

## Guardrails

- Don't change tests to match a wrong implementation.
- Don't weaken existing assertions unless the expected behavior genuinely changed and the reason is clear.
- Keep the test focused on the bug; no broad fixture churn.
- If the bug is flaky, make the test deterministic and say what signal it locks down.

## Report

- The failing-before test or check, and the failure it produced.
- The passing-after run and any nearby validation.
- If failing-before evidence couldn't be shown, say why and name the closest check used instead.
