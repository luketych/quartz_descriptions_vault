---
id: "deterministic-sample-data"
type: "story"
priority: "essential"
title: "Deterministic Sample Data"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../../phases/phase-0-data-contract-and-sample-data.md"
milestone_files:
  - "../../milestones/m1-sample-data-and-config-validate.md"
someday_maybe_files:
  []
source_docs:
  - "../../roadmap.md"
  - "../../priority_buckets.md"
  - "../../implementation_plan.md"
  - "../../architecture.md"
---

# Deterministic Sample Data

## User story

As a developer, I want to generate or load sample analyst events, intraday prices, and market regime data, so that the demo can run without external data access.

## Acceptance criteria

- Sample CSVs follow documented schemas.
- Timestamps parse consistently.
- Duplicate keys are detected or handled.
- Generated data is reproducible from a seed.

## Related planning files

### Phases

- [phase-0-data-contract-and-sample-data](../../phases/phase-0-data-contract-and-sample-data.md)

### Milestones

- [m1-sample-data-and-config-validate](../../milestones/m1-sample-data-and-config-validate.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
