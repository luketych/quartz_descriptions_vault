---
id: "m5"
type: "milestone"
title: "M5 \u2014 Predictions, Backtest, and Artifacts"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../phases/phase-1-notebook-proof-of-concept.md"
  - "../phases/phase-2-python-modules.md"
story_files:
  - "../stories/essential/prediction-cache-and-historical-validity.md"
  - "../stories/essential/simple-intraday-backtest.md"
  - "../stories/essential/backtest-outputs-and-metrics.md"
  - "../stories/essential/sliced-metrics-analysis.md"
  - "../stories/essential/artifacts-and-manifest.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
---

# M5 — Predictions, Backtest, and Artifacts

## Outcome

Predictions become intraday trades and reproducible artifacts.

## Acceptance criteria

- Predictions include historical-validity metadata.
- Simple threshold strategy creates trades.
- No trade remains open overnight.
- Trades, equity curve, metrics, slice metrics, manifest, and cache keys are written.

## Related phases

- [phase-1-notebook-proof-of-concept](../phases/phase-1-notebook-proof-of-concept.md)
- [phase-2-python-modules](../phases/phase-2-python-modules.md)

## Related stories

- [prediction-cache-and-historical-validity](../stories/essential/prediction-cache-and-historical-validity.md)
- [simple-intraday-backtest](../stories/essential/simple-intraday-backtest.md)
- [backtest-outputs-and-metrics](../stories/essential/backtest-outputs-and-metrics.md)
- [sliced-metrics-analysis](../stories/essential/sliced-metrics-analysis.md)
- [artifacts-and-manifest](../stories/essential/artifacts-and-manifest.md)

## Gate rule

This milestone is done only when every acceptance criterion is demonstrable from a clean run or saved artifact.
