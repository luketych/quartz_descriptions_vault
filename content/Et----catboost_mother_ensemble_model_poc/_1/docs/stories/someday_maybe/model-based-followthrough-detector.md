---
id: "model-based-followthrough-detector"
type: "story"
priority: "someday_maybe"
title: "Model-Based Follow-Through Detector"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../../phases/phase-6-5-model-based-followthrough-detector.md"
milestone_files:
  - "../../milestones/m11-model-based-followthrough-detector.md"
someday_maybe_files:
  - "../../someday_maybe/model-based-followthrough-detector.md"
source_docs:
  - "../../roadmap.md"
  - "../../priority_buckets.md"
  - "../../implementation_plan.md"
  - "../../architecture.md"
  - "../../followthrough_confirmation.md"
---

# Model-Based Follow-Through Detector

## User story

As a trading-system designer, I want a model that scores market confirmation after candidate events, so that follow-through logic can learn from historical patterns.

## Acceptance criteria

- Features are known at confirmation_time.
- Target is profitable confirmed setup or similar.
- followthrough_score is cacheable and auditable.

## Related planning files

### Phases

- [phase-6-5-model-based-followthrough-detector](../../phases/phase-6-5-model-based-followthrough-detector.md)

### Milestones

- [m11-model-based-followthrough-detector](../../milestones/m11-model-based-followthrough-detector.md)

### Someday-maybe concepts

- [model-based-followthrough-detector](../../someday_maybe/model-based-followthrough-detector.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
