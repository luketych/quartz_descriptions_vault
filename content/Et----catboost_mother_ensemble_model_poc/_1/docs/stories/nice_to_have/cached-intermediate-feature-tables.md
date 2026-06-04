---
id: "cached-intermediate-feature-tables"
type: "story"
priority: "nice_to_have"
title: "Cached Intermediate Feature Tables"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../../phases/phase-2-python-modules.md"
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

# Cached Intermediate Feature Tables

## User story

As a developer, I want to cache feature tables for faster iteration, so that notebook reruns are faster while preserving cache validity.

## Acceptance criteria

- Feature cache key includes enabled features and params.
- Cache hit/miss is displayed.
- Force recompute bypasses feature cache.

## Related planning files

### Phases

- [phase-2-python-modules](../../phases/phase-2-python-modules.md)
- [phase-3-cli-cache-runner](../../phases/phase-3-cli-cache-runner.md)

### Milestones

- [m6-cache-aware-cli-runner](../../milestones/m6-cache-aware-cli-runner.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
