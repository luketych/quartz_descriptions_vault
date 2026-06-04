---
id: "time-safe-target-label-windows"
type: "story"
priority: "essential"
title: "Time-Safe Target and Label Windows"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../../phases/phase-0-data-contract-and-sample-data.md"
  - "../../phases/phase-2-python-modules.md"
milestone_files:
  - "../../milestones/m2-time-safe-dataset-and-target-builder.md"
someday_maybe_files:
  []
source_docs:
  - "../../roadmap.md"
  - "../../priority_buckets.md"
  - "../../implementation_plan.md"
  - "../../architecture.md"
---

# Time-Safe Target and Label Windows

## User story

As a quant researcher, I want explicit prediction_time, label_start_time, and label_end_time for every row, so that I can prevent leakage and support purging, embargo, backtests, and future stacking.

## Acceptance criteria

- Every modeled row has required times.
- Target starts at the next tradable bar after prediction_time.
- Labels end by same-day close.
- Non-tradable or late events are skipped or marked deterministically.

## Related planning files

### Phases

- [phase-0-data-contract-and-sample-data](../../phases/phase-0-data-contract-and-sample-data.md)
- [phase-2-python-modules](../../phases/phase-2-python-modules.md)

### Milestones

- [m2-time-safe-dataset-and-target-builder](../../milestones/m2-time-safe-dataset-and-target-builder.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
