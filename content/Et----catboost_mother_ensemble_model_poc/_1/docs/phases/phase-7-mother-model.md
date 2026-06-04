---
id: "phase-7"
type: "phase"
phase_number: "7"
title: "Phase 7 \u2014 Mother Model"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
milestone_files:
  - "../milestones/m12-mother-model-prototype.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
---

# Phase 7 — Mother Model

## Purpose

Use weak-model predictions and context features in a higher-level CatBoost ensemble.

## Deliverables

- mother-model feature table
- weak-model prediction ingestion
- regime/cluster context features
- trust / ignore / size prototype

## Exit criteria

- The mother model consumes only historically valid weak-model outputs.
- It can learn when to trust or ignore signals under context.

## Related milestones

- [`m12-mother-model-prototype.md`](../milestones/m12-mother-model-prototype.md)

## Notes

Phases describe build order. Milestones describe acceptance gates.
