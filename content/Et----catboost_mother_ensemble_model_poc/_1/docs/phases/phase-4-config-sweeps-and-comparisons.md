---
id: "phase-4"
type: "phase"
phase_number: "4"
title: "Phase 4 \u2014 Config Sweeps and Comparisons"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
milestone_files:
  - "../milestones/m7-config-sweeps-and-comparisons.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
---

# Phase 4 — Config Sweeps and Comparisons

## Purpose

Run many configs or backtest variants while reusing unchanged upstream artifacts.

## Deliverables

- config sweep runner
- threshold and feature-set comparisons
- entry cutoff and cost assumption sweeps
- comparison tables

## Exit criteria

- Multiple configs can be run repeatably.
- Only changed stages are recomputed.
- Results can be compared side-by-side.

## Related milestones

- [`m7-config-sweeps-and-comparisons.md`](../milestones/m7-config-sweeps-and-comparisons.md)

## Notes

Phases describe build order. Milestones describe acceptance gates.
