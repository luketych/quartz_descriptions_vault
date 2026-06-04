---
id: "m2"
type: "milestone"
title: "M2 \u2014 Time-Safe Dataset and Target Builder"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../phases/phase-0-data-contract-and-sample-data.md"
  - "../phases/phase-2-python-modules.md"
story_files:
  - "../stories/essential/time-safe-target-label-windows.md"
  - "../stories/essential/split-purge-embargo-diagnostics.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
---

# M2 — Time-Safe Dataset and Target Builder

## Outcome

Every modeled row carries explicit prediction and label times and target construction is no-leakage.

## Acceptance criteria

- Rows include prediction_time, label_start_time, and label_end_time.
- Label start is at or after prediction time.
- No row violates the no-overnight rule.
- Rows with missing prices are handled deterministically.

## Related phases

- [phase-0-data-contract-and-sample-data](../phases/phase-0-data-contract-and-sample-data.md)
- [phase-2-python-modules](../phases/phase-2-python-modules.md)

## Related stories

- [time-safe-target-label-windows](../stories/essential/time-safe-target-label-windows.md)
- [split-purge-embargo-diagnostics](../stories/essential/split-purge-embargo-diagnostics.md)

## Gate rule

This milestone is done only when every acceptance criterion is demonstrable from a clean run or saved artifact.
