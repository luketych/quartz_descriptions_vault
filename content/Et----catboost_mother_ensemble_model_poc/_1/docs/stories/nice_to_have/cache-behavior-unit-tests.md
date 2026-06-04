---
id: "cache-behavior-unit-tests"
type: "story"
priority: "nice_to_have"
title: "Cache Behavior Unit Tests"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../../phases/phase-3-cli-cache-runner.md"
milestone_files:
  - "../../milestones/m6-cache-aware-cli-runner.md"
someday_maybe_files:
  []
source_docs:
  - "../../roadmap.md"
  - "../../priority_buckets.md"
  - "../../implementation_plan.md"
  - "../../architecture.md"
---

# Cache Behavior Unit Tests

## User story

As a developer, I want tests that prove cache invalidation is correct, so that stale artifacts do not silently contaminate results.

## Acceptance criteria

- Cache keys change when relevant inputs change.
- Force flags bypass cache.
- Unchanged inputs reuse cache.
- Backtest cache changes when threshold, costs, or follow-through rules change.

## Related planning files

### Phases

- [phase-3-cli-cache-runner](../../phases/phase-3-cli-cache-runner.md)

### Milestones

- [m6-cache-aware-cli-runner](../../milestones/m6-cache-aware-cli-runner.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
