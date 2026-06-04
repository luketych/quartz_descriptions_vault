---
id: "m7"
type: "milestone"
title: "M7 \u2014 Config Sweeps and Comparisons"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../phases/phase-4-config-sweeps-and-comparisons.md"
story_files:
  - "../stories/nice_to_have/config-sweep-runner.md"
  - "../stories/nice_to_have/side-by-side-run-comparison.md"
  - "../stories/nice_to_have/parallel-config-sweeps.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
---

# M7 — Config Sweeps and Comparisons

## Outcome

Multiple configs or strategy variants can be compared without unnecessary recomputation.

## Acceptance criteria

- Sweep runner accepts a config directory.
- Thresholds, feature sets, entry cutoffs, costs, and confirmation rules can vary.
- Results are summarized side-by-side.
- Unchanged upstream artifacts are reused.

## Related phases

- [phase-4-config-sweeps-and-comparisons](../phases/phase-4-config-sweeps-and-comparisons.md)

## Related stories

- [config-sweep-runner](../stories/nice_to_have/config-sweep-runner.md)
- [side-by-side-run-comparison](../stories/nice_to_have/side-by-side-run-comparison.md)
- [parallel-config-sweeps](../stories/nice_to_have/parallel-config-sweeps.md)

## Gate rule

This milestone is done only when every acceptance criterion is demonstrable from a clean run or saved artifact.
