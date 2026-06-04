---
id: "full-purged-walkforward-cv"
type: "story"
priority: "someday_maybe"
title: "Full Purged Walk-Forward Cross-Validation"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../../phases/phase-6-walk-forward-model-cache.md"
milestone_files:
  - "../../milestones/m10-walk-forward-oos-prediction-cache.md"
someday_maybe_files:
  - "../../someday_maybe/full-purged-walkforward-cv.md"
source_docs:
  - "../../roadmap.md"
  - "../../priority_buckets.md"
  - "../../implementation_plan.md"
  - "../../architecture.md"
---

# Full Purged Walk-Forward Cross-Validation

## User story

As a quant researcher, I want production-grade purged walk-forward validation, so that validation better reflects chronological deployment.

## Acceptance criteria

- Multiple folds are supported.
- Purging and embargo are enforced per fold.
- Fold diagnostics are saved.

## Related planning files

### Phases

- [phase-6-walk-forward-model-cache](../../phases/phase-6-walk-forward-model-cache.md)

### Milestones

- [m10-walk-forward-oos-prediction-cache](../../milestones/m10-walk-forward-oos-prediction-cache.md)

### Someday-maybe concepts

- [full-purged-walkforward-cv](../../someday_maybe/full-purged-walkforward-cv.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
