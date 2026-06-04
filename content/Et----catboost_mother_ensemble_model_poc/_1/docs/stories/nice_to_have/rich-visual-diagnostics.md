---
id: "rich-visual-diagnostics"
type: "story"
priority: "nice_to_have"
title: "Rich Visual Diagnostics"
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

# Rich Visual Diagnostics

## User story

As a research user, I want residual plots, SHAP, prediction deciles, and calibration-style charts, so that I can diagnose model behavior beyond aggregate metrics.

## Acceptance criteria

- Visualization failures do not fail the run.
- At least one fallback chart exists.
- Charts can be saved in run artifacts.

## Related planning files

### Phases

- [phase-1-notebook-proof-of-concept](../../phases/phase-1-notebook-proof-of-concept.md)
- [phase-5-streamlit-ui](../../phases/phase-5-streamlit-ui.md)

### Milestones

- [m4-notebook-trains-baseline-and-catboost](../../milestones/m4-notebook-trains-baseline-and-catboost.md)
- [m9-streamlit-demo-dashboard](../../milestones/m9-streamlit-demo-dashboard.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
