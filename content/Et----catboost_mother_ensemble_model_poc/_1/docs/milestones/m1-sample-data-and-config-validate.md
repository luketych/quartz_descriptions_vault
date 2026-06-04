---
id: "m1"
type: "milestone"
title: "M1 \u2014 Sample Data and Config Validate"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../phases/phase-0-data-contract-and-sample-data.md"
story_files:
  - "../stories/essential/editable-config-and-validation.md"
  - "../stories/essential/deterministic-sample-data.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
---

# M1 — Sample Data and Config Validate

## Outcome

The project can generate or load deterministic sample data and validate the first YAML recipe.

## Acceptance criteria

- Required sample files are present or generated.
- Required schemas and timestamp parsing pass.
- The first config validates with useful failure messages.
- Cache directory writability is checked.

## Related phases

- [phase-0-data-contract-and-sample-data](../phases/phase-0-data-contract-and-sample-data.md)

## Related stories

- [editable-config-and-validation](../stories/essential/editable-config-and-validation.md)
- [deterministic-sample-data](../stories/essential/deterministic-sample-data.md)

## Gate rule

This milestone is done only when every acceptance criterion is demonstrable from a clean run or saved artifact.
