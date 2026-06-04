---
id: "multiple-baseline-models"
type: "story"
priority: "nice_to_have"
title: "Multiple Baseline Models"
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

# Multiple Baseline Models

## User story

As a research user, I want more than one simple baseline, so that CatBoost improvements can be judged against stronger sanity checks.

## Acceptance criteria

- At least two baselines are available.
- Baseline metrics use the same metric schema.
- Artifacts store each baseline result.

## Related planning files

### Phases

- [phase-1-notebook-proof-of-concept](../../phases/phase-1-notebook-proof-of-concept.md)
- [phase-2-python-modules](../../phases/phase-2-python-modules.md)

### Milestones

- [m4-notebook-trains-baseline-and-catboost](../../milestones/m4-notebook-trains-baseline-and-catboost.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
