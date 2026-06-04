---
id: "split-purge-embargo-diagnostics"
type: "story"
priority: "essential"
title: "Split, Purge, and Embargo Diagnostics"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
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

# Split, Purge, and Embargo Diagnostics

## User story

As a quant researcher, I want chronological splits with purge/embargo hooks and diagnostics, so that validation metrics are less contaminated by overlapping labels.

## Acceptance criteria

- Train/test dates are chronological.
- Overlapping label windows can be identified.
- Embargo removes rows within the configured buffer.
- Diagnostics report kept, purged, and embargoed counts.

## Related planning files

### Phases

- [phase-2-python-modules](../../phases/phase-2-python-modules.md)

### Milestones

- [m2-time-safe-dataset-and-target-builder](../../milestones/m2-time-safe-dataset-and-target-builder.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
