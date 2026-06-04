---
id: "rule-based-followthrough-confirmation"
type: "story"
priority: "nice_to_have"
title: "Rule-Based Follow-Through Confirmation"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../../phases/phase-5-5-rule-based-followthrough-confirmation.md"
milestone_files:
  - "../../milestones/m8-rule-based-followthrough-confirmation.md"
someday_maybe_files:
  []
source_docs:
  - "../../roadmap.md"
  - "../../priority_buckets.md"
  - "../../implementation_plan.md"
  - "../../architecture.md"
  - "../../followthrough_confirmation.md"
---

# Rule-Based Follow-Through Confirmation

## User story

As a trading-system designer, I want analyst upgrades to become watchlist candidates that require observable confirmation, so that the demo reflects realistic signal-to-execution separation.

## Acceptance criteria

- watch_score threshold creates candidate events.
- Rule-based follow-through checks completed bars only.
- confirmation_time and no_trade_reason are saved.
- Trades enter after confirmation, not at event_time.

## Related planning files

### Phases

- [phase-5-5-rule-based-followthrough-confirmation](../../phases/phase-5-5-rule-based-followthrough-confirmation.md)

### Milestones

- [m8-rule-based-followthrough-confirmation](../../milestones/m8-rule-based-followthrough-confirmation.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
