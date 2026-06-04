---
id: "train-baseline-and-catboost"
type: "story"
priority: "essential"
title: "Train Baseline and CatBoost"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../../phases/phase-1-notebook-proof-of-concept.md"
  - "../../phases/phase-2-python-modules.md"
milestone_files:
  - "../../milestones/m4-notebook-trains-baseline-and-catboost.md"
someday_maybe_files:
  []
source_docs:
  - "../../roadmap.md"
  - "../../priority_buckets.md"
  - "../../implementation_plan.md"
  - "../../architecture.md"
---

# Train Baseline and CatBoost

## User story

As a research user, I want to compare a simple baseline model with CatBoost, so that I can tell whether the model learns beyond a trivial predictor.

## Acceptance criteria

- Baseline trains and predicts.
- CatBoost trains on sample data.
- Categorical features are passed correctly.
- RMSE, MAE, directional accuracy, and correlation are written.

## Related planning files

### Phases

- [phase-1-notebook-proof-of-concept](../../phases/phase-1-notebook-proof-of-concept.md)
- [phase-2-python-modules](../../phases/phase-2-python-modules.md)

### Milestones

- [m4-notebook-trains-baseline-and-catboost](../../milestones/m4-notebook-trains-baseline-and-catboost.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
