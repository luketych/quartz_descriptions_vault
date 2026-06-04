---
id: "phase-0"
type: "phase"
phase_number: "0"
title: "Phase 0 \u2014 Data Contract and Sample Data"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
milestone_files:
  - "../milestones/m1-sample-data-and-config-validate.md"
  - "../milestones/m2-time-safe-dataset-and-target-builder.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
---

# Phase 0 — Data Contract and Sample Data

## Purpose

Define schemas, generate deterministic sample data, create the first config, and validate inputs.

## Deliverables

- sample CSV schemas
- deterministic sample data generator
- first YAML config
- data validation checks

## Exit criteria

- Sample files exist or are generated deterministically.
- Required columns and timestamp parsing are validated.
- The first YAML config can be loaded and validated.

## Related milestones

- [`m1-sample-data-and-config-validate.md`](../milestones/m1-sample-data-and-config-validate.md)
- [`m2-time-safe-dataset-and-target-builder.md`](../milestones/m2-time-safe-dataset-and-target-builder.md)

## Notes

Phases describe build order. Milestones describe acceptance gates.
