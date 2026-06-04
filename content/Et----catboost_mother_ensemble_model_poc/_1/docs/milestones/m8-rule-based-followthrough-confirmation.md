---
id: "m8"
type: "milestone"
title: "M8 \u2014 Rule-Based Follow-Through Confirmation"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../phases/phase-5-5-rule-based-followthrough-confirmation.md"
story_files:
  - "../stories/nice_to_have/rule-based-followthrough-confirmation.md"
  - "../stories/nice_to_have/detailed-cost-assumptions-and-risk-filters.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
  - "../followthrough_confirmation.md"
---

# M8 — Rule-Based Follow-Through Confirmation

## Outcome

Analyst events can create candidates, and trades only occur after observable follow-through.

## Acceptance criteria

- Candidate events are tracked separately from trades.
- confirmation_time is explicit.
- Entry occurs on the next tradable bar after confirmation.
- candidate_events.csv includes no_trade_reason diagnostics.
- Follow-through rules are included in backtest cache keys.

## Related phases

- [phase-5-5-rule-based-followthrough-confirmation](../phases/phase-5-5-rule-based-followthrough-confirmation.md)

## Related stories

- [rule-based-followthrough-confirmation](../stories/nice_to_have/rule-based-followthrough-confirmation.md)
- [detailed-cost-assumptions-and-risk-filters](../stories/nice_to_have/detailed-cost-assumptions-and-risk-filters.md)

## Gate rule

This milestone is done only when every acceptance criterion is demonstrable from a clean run or saved artifact.
