---
id: "phase-1"
type: "phase"
phase_number: "1"
title: "Phase 1 \u2014 Notebook Proof of Concept"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
milestone_files:
  - "../milestones/m3-feature-registry-and-feature-matrix.md"
  - "../milestones/m4-notebook-trains-baseline-and-catboost.md"
  - "../milestones/m5-predictions-backtest-and-artifacts.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
---

# Phase 1 — Notebook Proof of Concept

## Purpose

Build the end-to-end demonstration in a notebook before optimizing or adding a frontend.

## Deliverables

- config load section
- dataset build section
- baseline and CatBoost training
- prediction generation
- simple backtest
- metrics and artifact display

## Exit criteria

- Notebook runs top-to-bottom from a clean kernel.
- Baseline and CatBoost produce comparable metrics.
- Backtest outputs trades, equity, metrics, and run artifacts.

## Related milestones

- [`m3-feature-registry-and-feature-matrix.md`](../milestones/m3-feature-registry-and-feature-matrix.md)
- [`m4-notebook-trains-baseline-and-catboost.md`](../milestones/m4-notebook-trains-baseline-and-catboost.md)
- [`m5-predictions-backtest-and-artifacts.md`](../milestones/m5-predictions-backtest-and-artifacts.md)

## Notes

Phases describe build order. Milestones describe acceptance gates.
