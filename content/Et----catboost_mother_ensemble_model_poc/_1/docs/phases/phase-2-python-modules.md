---
id: "phase-2"
type: "phase"
phase_number: "2"
title: "Phase 2 \u2014 Python Modules"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
milestone_files:
  - "../milestones/m2-time-safe-dataset-and-target-builder.md"
  - "../milestones/m3-feature-registry-and-feature-matrix.md"
  - "../milestones/m5-predictions-backtest-and-artifacts.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
---

# Phase 2 — Python Modules

## Purpose

Extract notebook logic into reusable Python modules with clear boundaries.

## Deliverables

- config loader and validator
- feature registry
- dataset and target builders
- split and leakage validators
- model, prediction, backtest, metrics, cache, and artifact modules

## Exit criteria

- Notebook calls reusable modules instead of embedding core logic.
- Modules have clear inputs and outputs.
- Core contracts are testable outside the notebook.

## Related milestones

- [`m2-time-safe-dataset-and-target-builder.md`](../milestones/m2-time-safe-dataset-and-target-builder.md)
- [`m3-feature-registry-and-feature-matrix.md`](../milestones/m3-feature-registry-and-feature-matrix.md)
- [`m5-predictions-backtest-and-artifacts.md`](../milestones/m5-predictions-backtest-and-artifacts.md)

## Notes

Phases describe build order. Milestones describe acceptance gates.
