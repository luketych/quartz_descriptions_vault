---
id: "m3"
type: "milestone"
title: "M3 \u2014 Feature Registry and Feature Matrix"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../phases/phase-1-notebook-proof-of-concept.md"
  - "../phases/phase-2-python-modules.md"
story_files:
  - "../stories/essential/feature-registry-selection-and-metadata.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
---

# M3 — Feature Registry and Feature Matrix

## Outcome

Enabled features are resolved through a registry and produce a CatBoost-ready matrix.

## Acceptance criteria

- Unknown enabled features fail validation.
- Disabled features are excluded.
- Categorical features are passed to CatBoost.
- Feature metadata includes family, type, known_at, and lookback where needed.

## Related phases

- [phase-1-notebook-proof-of-concept](../phases/phase-1-notebook-proof-of-concept.md)
- [phase-2-python-modules](../phases/phase-2-python-modules.md)

## Related stories

- [feature-registry-selection-and-metadata](../stories/essential/feature-registry-selection-and-metadata.md)

## Gate rule

This milestone is done only when every acceptance criterion is demonstrable from a clean run or saved artifact.
