---
id: "artifacts-and-manifest"
type: "story"
priority: "essential"
title: "Artifacts and Manifest"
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

# Artifacts and Manifest

## User story

As a reproducibility-focused user, I want a self-contained run folder with manifest and config snapshot, so that every result can be traced to exact inputs and settings.

## Acceptance criteria

- Run folder is created.
- config_snapshot.yaml is written.
- manifest.json references expected artifacts.
- cache_keys.json records cache keys and hit/miss status.

## Related planning files

### Phases

- [phase-1-notebook-proof-of-concept](../../phases/phase-1-notebook-proof-of-concept.md)
- [phase-2-python-modules](../../phases/phase-2-python-modules.md)
- [phase-3-cli-cache-runner](../../phases/phase-3-cli-cache-runner.md)

### Milestones

- [m5-predictions-backtest-and-artifacts](../../milestones/m5-predictions-backtest-and-artifacts.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
