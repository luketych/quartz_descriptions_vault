---
id: "duckdb-sqlite-cache-backend"
type: "story"
priority: "nice_to_have"
title: "DuckDB or SQLite Cache Backend"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../../phases/phase-3-cli-cache-runner.md"
  - "../../phases/phase-4-config-sweeps-and-comparisons.md"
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

# DuckDB or SQLite Cache Backend

## User story

As a developer, I want a structured cache backend beyond files, so that larger experiments become easier to query and manage.

## Acceptance criteria

- File cache remains supported.
- Database cache stores deterministic keys and artifact references.
- Migration path is documented.

## Related planning files

### Phases

- [phase-3-cli-cache-runner](../../phases/phase-3-cli-cache-runner.md)
- [phase-4-config-sweeps-and-comparisons](../../phases/phase-4-config-sweeps-and-comparisons.md)

### Milestones

- [m6-cache-aware-cli-runner](../../milestones/m6-cache-aware-cli-runner.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
