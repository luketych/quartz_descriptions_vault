---
id: "m11"
type: "milestone"
title: "M11 \u2014 Model-Based Follow-Through Detector"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../phases/phase-6-5-model-based-followthrough-detector.md"
story_files:
  - "../stories/someday_maybe/model-based-followthrough-detector.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
  - "../followthrough_confirmation.md"
---

# M11 — Model-Based Follow-Through Detector

## Outcome

A follow-through model scores confirmed setups using only confirmation-time information.

## Acceptance criteria

- Follow-through features use known_at: confirmation_time.
- A target such as profitable_eod_trade_after_confirmation is available.
- followthrough_score is generated without leakage.

## Related phases

- [phase-6-5-model-based-followthrough-detector](../phases/phase-6-5-model-based-followthrough-detector.md)

## Related stories

- [model-based-followthrough-detector](../stories/someday_maybe/model-based-followthrough-detector.md)

## Gate rule

This milestone is done only when every acceptance criterion is demonstrable from a clean run or saved artifact.
