---
id: "phase-3"
type: "phase"
phase_number: "3"
title: "Phase 3 \u2014 CLI / Automation Runner"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
milestone_files:
  - "../milestones/m6-cache-aware-cli-runner.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
---

# Phase 3 — CLI / Automation Runner

## Purpose

Run one config outside the notebook with cache-aware execution and reproducible artifacts.

## Deliverables

- run_experiment.py
- stage-by-stage cache handling
- run folder generation
- manifest output

## Exit criteria

- A single command reruns the same logical pipeline as the notebook.
- Cache hits and misses are reported.
- Run artifacts are reproducible from config snapshot and manifest.

## Related milestones

- [`m6-cache-aware-cli-runner.md`](../milestones/m6-cache-aware-cli-runner.md)

## Notes

Phases describe build order. Milestones describe acceptance gates.
