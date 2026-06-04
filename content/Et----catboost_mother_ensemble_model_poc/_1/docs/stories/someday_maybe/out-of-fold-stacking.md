---
id: "out-of-fold-stacking"
type: "story"
priority: "someday_maybe"
title: "Out-of-Fold Stacking"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../../phases/phase-6-walk-forward-model-cache.md"
  - "../../phases/phase-7-mother-model.md"
milestone_files:
  - "../../milestones/m10-walk-forward-oos-prediction-cache.md"
  - "../../milestones/m12-mother-model-prototype.md"
someday_maybe_files:
  - "../../someday_maybe/out-of-fold-stacking.md"
source_docs:
  - "../../roadmap.md"
  - "../../priority_buckets.md"
  - "../../implementation_plan.md"
  - "../../architecture.md"
---

# Out-of-Fold Stacking

## User story

As a mother-model builder, I want OOF predictions from many weak models, so that the mother model can train without in-sample leakage.

## Acceptance criteria

- Each weak-model prediction is OOS.
- Fold metadata is recorded.
- Stacked feature table rejects invalid rows.

## Related planning files

### Phases

- [phase-6-walk-forward-model-cache](../../phases/phase-6-walk-forward-model-cache.md)
- [phase-7-mother-model](../../phases/phase-7-mother-model.md)

### Milestones

- [m10-walk-forward-oos-prediction-cache](../../milestones/m10-walk-forward-oos-prediction-cache.md)
- [m12-mother-model-prototype](../../milestones/m12-mother-model-prototype.md)

### Someday-maybe concepts

- [out-of-fold-stacking](../../someday_maybe/out-of-fold-stacking.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
