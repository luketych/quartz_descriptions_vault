---
id: "editable-config-and-validation"
type: "story"
priority: "essential"
title: "Editable Config and Validation"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../../phases/phase-0-data-contract-and-sample-data.md"
milestone_files:
  - "../../milestones/m1-sample-data-and-config-validate.md"
someday_maybe_files:
  []
source_docs:
  - "../../roadmap.md"
  - "../../priority_buckets.md"
  - "../../implementation_plan.md"
  - "../../architecture.md"
---

# Editable Config and Validation

## User story

As a research user, I want to edit a YAML model recipe and receive useful validation errors, so that I can experiment without rewriting code and catch bad assumptions early.

## Acceptance criteria

- Required top-level sections are checked.
- Data paths and cache directory are validated.
- Unknown enabled features fail fast.
- Invalid overnight, negative cost, or bad split settings fail.

## Related planning files

### Phases

- [phase-0-data-contract-and-sample-data](../../phases/phase-0-data-contract-and-sample-data.md)

### Milestones

- [m1-sample-data-and-config-validate](../../milestones/m1-sample-data-and-config-validate.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
