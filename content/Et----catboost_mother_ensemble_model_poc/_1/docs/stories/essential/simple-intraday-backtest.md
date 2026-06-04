---
id: "simple-intraday-backtest"
type: "story"
priority: "essential"
title: "Simple Intraday Backtest"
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

# Simple Intraday Backtest

## User story

As a research user, I want predictions converted into intraday trades with explicit entry and EOD exit, so that I can see how model scores translate into trading outcomes.

## Acceptance criteria

- Prediction above threshold can create a trade.
- Prediction below threshold does not.
- Entry and exit use label timing.
- No trade remains open overnight.
- Costs and slippage affect net returns.

## Related planning files

### Phases

- [phase-1-notebook-proof-of-concept](../../phases/phase-1-notebook-proof-of-concept.md)
- [phase-2-python-modules](../../phases/phase-2-python-modules.md)

### Milestones

- [m5-predictions-backtest-and-artifacts](../../milestones/m5-predictions-backtest-and-artifacts.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
