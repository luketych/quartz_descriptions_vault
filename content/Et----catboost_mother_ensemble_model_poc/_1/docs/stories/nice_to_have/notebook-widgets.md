---
id: "notebook-widgets"
type: "story"
priority: "nice_to_have"
title: "Notebook Widgets"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../../phases/phase-1-notebook-proof-of-concept.md"
  - "../../phases/phase-5-streamlit-ui.md"
milestone_files:
  - "../../milestones/m4-notebook-trains-baseline-and-catboost.md"
  - "../../milestones/m9-streamlit-demo-dashboard.md"
someday_maybe_files:
  []
source_docs:
  - "../../roadmap.md"
  - "../../priority_buckets.md"
  - "../../implementation_plan.md"
  - "../../architecture.md"
---

# Notebook Widgets

## User story

As a research user, I want simple widgets for feature toggles or backtest thresholds, so that experimentation is faster without building a full frontend.

## Acceptance criteria

- Widgets update config-like inputs.
- Reruns still use the same pipeline functions.
- Widget state does not replace saved config snapshots.

## Related planning files

### Phases

- [phase-1-notebook-proof-of-concept](../../phases/phase-1-notebook-proof-of-concept.md)
- [phase-5-streamlit-ui](../../phases/phase-5-streamlit-ui.md)

### Milestones

- [m4-notebook-trains-baseline-and-catboost](../../milestones/m4-notebook-trains-baseline-and-catboost.md)
- [m9-streamlit-demo-dashboard](../../milestones/m9-streamlit-demo-dashboard.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
