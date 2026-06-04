---
id: "backtest-outputs-and-metrics"
type: "story"
priority: "essential"
title: "Backtest Outputs and Metrics"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../../phases/phase-1-notebook-proof-of-concept.md"
  - "../../phases/phase-2-python-modules.md"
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

# Backtest Outputs and Metrics

## User story

As a research user, I want standard trade, equity, and metric outputs, so that I can inspect performance and debug individual trades.

## Acceptance criteria

- trades.csv is written.
- equity_curve.csv is written.
- backtest_metrics.json is written.
- Metrics include total return, win rate, average return, drawdown, Sharpe-like score, and trade count.

## Related planning files

### Phases

- [phase-1-notebook-proof-of-concept](../../phases/phase-1-notebook-proof-of-concept.md)
- [phase-2-python-modules](../../phases/phase-2-python-modules.md)

### Milestones

- [m5-predictions-backtest-and-artifacts](../../milestones/m5-predictions-backtest-and-artifacts.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
