---
id: "prediction-cache-and-historical-validity"
type: "story"
priority: "essential"
title: "Prediction Cache and Historical Validity"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../../phases/phase-1-notebook-proof-of-concept.md"
  - "../../phases/phase-2-python-modules.md"
  - "../../phases/phase-3-cli-cache-runner.md"
milestone_files:
  - "../../milestones/m5-predictions-backtest-and-artifacts.md"
someday_maybe_files:
  []
source_docs:
  - "../../roadmap.md"
  - "../../priority_buckets.md"
  - "../../implementation_plan.md"
  - "../../architecture.md"
---

# Prediction Cache and Historical Validity

## User story

As a future mother-model builder, I want predictions saved with OOS and time metadata, so that cached predictions can be safely reused or rejected later.

## Acceptance criteria

- Predictions include run_id, model_id, fold_id, prediction_time, label_start_time, label_end_time, ticker, prediction, actual, and is_out_of_sample.
- Prediction cache keys change when model inputs change.
- Force flags bypass stale caches.
- In-sample predictions are not eligible for future mother-model training.

## Related planning files

### Phases

- [phase-1-notebook-proof-of-concept](../../phases/phase-1-notebook-proof-of-concept.md)
- [phase-2-python-modules](../../phases/phase-2-python-modules.md)
- [phase-3-cli-cache-runner](../../phases/phase-3-cli-cache-runner.md)

### Milestones

- [m5-predictions-backtest-and-artifacts](../../milestones/m5-predictions-backtest-and-artifacts.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
