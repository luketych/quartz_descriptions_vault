---
id: "m6"
type: "milestone"
title: "M6 \u2014 Cache-Aware CLI Runner"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../phases/phase-3-cli-cache-runner.md"
story_files:
  - "../stories/essential/cli-runner-cache-aware.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
---

# M6 — Cache-Aware CLI Runner

## Outcome

A single command reruns one config outside the notebook and reuses unchanged cached stages.

## Acceptance criteria

- run_experiment.py executes all pipeline stages.
- Cache keys are deterministic.
- Force flags bypass cache when requested.
- Run folder and manifest are produced.

## Related phases

- [phase-3-cli-cache-runner](../phases/phase-3-cli-cache-runner.md)

## Related stories

- [cli-runner-cache-aware](../stories/essential/cli-runner-cache-aware.md)

## Gate rule

This milestone is done only when every acceptance criterion is demonstrable from a clean run or saved artifact.
