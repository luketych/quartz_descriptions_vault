---
id: "feature-registry-selection-and-metadata"
type: "story"
priority: "essential"
title: "Feature Registry, Selection, and Metadata"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../../phases/phase-1-notebook-proof-of-concept.md"
  - "../../phases/phase-2-python-modules.md"
milestone_files:
  - "../../milestones/m3-feature-registry-and-feature-matrix.md"
someday_maybe_files:
  []
source_docs:
  - "../../roadmap.md"
  - "../../priority_buckets.md"
  - "../../implementation_plan.md"
  - "../../architecture.md"
---

# Feature Registry, Selection, and Metadata

## User story

As a research user, I want to enable or disable named features through config, so that feature experiments are reproducible and auditable.

## Acceptance criteria

- Enabled features resolve through FEATURE_REGISTRY.
- Disabled features are excluded.
- Feature family, type, known_at, and lookback metadata are displayed.
- CatBoost categorical feature list is built correctly.

## Related planning files

### Phases

- [phase-1-notebook-proof-of-concept](../../phases/phase-1-notebook-proof-of-concept.md)
- [phase-2-python-modules](../../phases/phase-2-python-modules.md)

### Milestones

- [m3-feature-registry-and-feature-matrix](../../milestones/m3-feature-registry-and-feature-matrix.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
