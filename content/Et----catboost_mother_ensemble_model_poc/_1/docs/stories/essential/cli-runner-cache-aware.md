---
id: "cli-runner-cache-aware"
type: "story"
priority: "essential"
title: "Cache-Aware CLI Runner"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../../phases/phase-3-cli-cache-runner.md"
milestone_files:
  - "../../milestones/m6-cache-aware-cli-runner.md"
someday_maybe_files:
  []
source_docs:
  - "../../roadmap.md"
  - "../../priority_buckets.md"
  - "../../implementation_plan.md"
  - "../../architecture.md"
---

# Cache-Aware CLI Runner

## User story

As a automation user, I want to rerun one config from the command line, so that experiments can be reproduced outside the notebook.

## Acceptance criteria

- run_experiment.py accepts a config path.
- Pipeline stages match notebook logic.
- Cache hits/misses are reported.
- Force flags work for dataset, features, model, predictions, and backtest.

## Related planning files

### Phases

- [phase-3-cli-cache-runner](../../phases/phase-3-cli-cache-runner.md)

### Milestones

- [m6-cache-aware-cli-runner](../../milestones/m6-cache-aware-cli-runner.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
