---
id: "phase-6-5"
type: "phase"
phase_number: "6.5"
title: "Phase 6.5 \u2014 Model-Based Follow-Through Detector"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
milestone_files:
  - "../milestones/m11-model-based-followthrough-detector.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
  - "../followthrough_confirmation.md"
---

# Phase 6.5 — Model-Based Follow-Through Detector

## Purpose

Train a dedicated confirmation model or feature block using only data known at confirmation_time.

## Deliverables

- follow-through feature family
- follow-through target definition
- confirmation-time leakage checks
- model-based followthrough_score

## Exit criteria

- Follow-through features declare known_at: confirmation_time.
- A model-based followthrough_score can be produced without leakage.

## Related milestones

- [`m11-model-based-followthrough-detector.md`](../milestones/m11-model-based-followthrough-detector.md)

## Notes

Phases describe build order. Milestones describe acceptance gates.
