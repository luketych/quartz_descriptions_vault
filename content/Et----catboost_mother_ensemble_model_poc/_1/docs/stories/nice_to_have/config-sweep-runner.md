---
id: "config-sweep-runner"
type: "story"
priority: "nice_to_have"
title: "Config Sweep Runner"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../../phases/phase-4-config-sweeps-and-comparisons.md"
milestone_files:
  - "../../milestones/m7-config-sweeps-and-comparisons.md"
someday_maybe_files:
  []
source_docs:
  - "../../roadmap.md"
  - "../../priority_buckets.md"
  - "../../implementation_plan.md"
  - "../../architecture.md"
---

# Config Sweep Runner

## User story

As a research user, I want to run many thresholds, feature sets, entry cutoffs, or costs, so that I can compare variants without manual repetition.

## Acceptance criteria

- Sweep runner accepts a config directory.
- Each variant writes a run folder.
- Unchanged upstream cache artifacts are reused.
- Sweep results are summarized.

## Related planning files

### Phases

- [phase-4-config-sweeps-and-comparisons](../../phases/phase-4-config-sweeps-and-comparisons.md)

### Milestones

- [m7-config-sweeps-and-comparisons](../../milestones/m7-config-sweeps-and-comparisons.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
