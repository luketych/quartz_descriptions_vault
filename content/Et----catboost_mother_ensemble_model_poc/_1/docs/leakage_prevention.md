---
possibly_derived_from:
  - source: "_0/prd_config_driven_catboost_playground.md"
    relationship: "Primary project PRD/root specification; most core docs in _1 appear to be structured expansions or extractions from this PRD."
  - source: "Local CatBoost research corpus cross-referenced before PRD expansion: /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/catboost_ensemble_market_intelligence_article.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/adaptive_market_intelligence_longform_v2.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost_features/suggested_features.md; /Users/luketych/_/Dev/Et/rebirth/catboost/jupyter--catboost/; /Users/luketych/_/Dev/Et/rebirth/catboost/rrr--catboost_ensemble_architecture-meta_labeling-purged_cross_validation/index.md"
    relationship: "Likely indirect influence through the PRD and prior Pi session: mother/meta CatBoost models, weak model ensembles, predictions as features, walk-forward/OOS prediction caches, purging and embargo, feature families, event clustering, leakage prevention, backtesting feedback, and model decay/retirement concepts."
  - source: "Pi/assistant-generated project documentation sessions in May 2026"
    relationship: "Docs were created or updated through Pi coding-agent conversations from the PRD and user prompts; this is synthesized project documentation rather than a copied public source."
  - source: "PRD leakage/time-integrity section plus local purged-CV/meta-model notes"
    relationship: "Derived from PRD leakage risks and local ensemble/purged-validation concepts: known_at metadata, label windows, purging/embargo, OOS prediction cache validity, lagged backtest-derived features, and follow-through leakage warnings."
  - source: "Subsequent user design decisions in project sessions"
    relationship: "Includes intraday-only holding, exit all positions by EOD, 5-minute bars, premarket data availability, cautious premarket execution with slippage/liquidity filters, the request for a data-sourcing guide, and follow-through/watchlist behavior where applicable."
  - source: "2026-05-09 follow-through confirmation discussion"
    relationship: "User scenario: do not trade immediately on an analyst upgrade; wait for market follow-through. Synthesized project assistant answer plus two comparison answers into a watchlist/state-machine design."
  - source: "User-provided CleanShot screenshot answers"
    relationship: "Screenshots supplied by the user framed the solution as (1) analyst model -> watchlist -> follow-through detector -> trade/no trade and (2) layered/state-machine architecture: event detection -> context evaluation -> follow-through confirmation -> execution/risk. Original screenshot paths recorded in socratic.md, but files were not present during provenance review."
  - source: "Provenance review of _1 markdown files"
    relationship: "No public URL, license notice, copyright header, author metadata, or explicit external attribution was found in these core markdown files; derivations are inferred from repo contents and Pi session history unless a Source note is present."
---

# Leakage Prevention

The main risk in this project is accidentally allowing the model to use information that would not have been known at prediction time.

## Source note

The follow-through leakage warnings in this document were added on 2026-05-09 from a design discussion about waiting for market follow-through before trading analyst upgrades. The discussion synthesized the project assistant's answer with two comparison answers that framed the solution as a two-stage watchlist/follow-through system and a layered state machine. See [`followthrough_confirmation.md`](followthrough_confirmation.md) for the full sourced design.

Core question:

> Would this feature have been known at the time of prediction?

If not, it should not be available to the model.

## Required row timestamps

Every modeled row must include:

```text
prediction_time
label_start_time
label_end_time
```

These columns support target construction, walk-forward splitting, purging, embargo, prediction caching, and future meta-model training.

## Feature metadata

Every enabled feature must declare:

```yaml
family: event_sequence
type: numeric
known_at: event_time
lookback: 24h
availability_lag: 0s
```

Minimum required fields:

- `family`,
- `type`,
- `known_at`,
- `lookback` when the feature uses a historical window.

## Common leakage traps

### Full-day data before the day is over

Bad:

```text
Use full event-day volume for a trade entered at 9:45 AM.
```

Better:

```text
Use only volume known by 9:45 AM, or lag the feature to previous close.
```

### Target start before prediction time

Bad:

```text
Event at 11:00 AM, target starts at same-day open.
```

Better:

```text
Target starts at the next available intraday bar after prediction_time and exits by same-day close.
```

### Follow-through features used too early

Bad:

```text
At 9:00 AM, use the next 30 minutes of price action to decide whether an analyst upgrade is tradable.
```

Better:

```text
At 9:00 AM, use only event-time information to create a candidate/watchlist item.
At 9:30 AM or later, after follow-through is observable, compute confirmation features and decide whether to enter.
```

Follow-through features should be attached to `confirmation_time`, not `event_time`.

### Future analyst performance

Bad:

```text
Analyst accuracy rank computed over the full dataset.
```

Better:

```text
Analyst accuracy rank computed walk-forward using only prior events.
```

### In-sample prediction cache

Bad:

```text
Use predictions from a model trained on the same rows as features for a mother model.
```

Better:

```text
Use walk-forward or out-of-fold predictions only.
```

### Backtest-derived features

Bad:

```text
Use future backtest performance in current model row.
```

Better:

```text
Use only lagged trailing performance metrics available before prediction_time.
```

## Purging

When labels overlap in time, training rows may leak information into validation rows.

Purge condition:

```text
train.label_start_time < valid.label_end_time
AND
train.label_end_time > valid.label_start_time
```

The MVP should at least expose diagnostics showing how many rows would be kept, purged, or embargoed.

## Embargo

Embargo adds a time buffer after validation windows to reduce indirect contamination from:

- delayed market reactions,
- persistent volatility,
- event clusters,
- rolling features,
- regime persistence.

Config:

```yaml
split:
  purge_overlapping_labels: true
  embargo_days: 1
```

## Candidate and confirmation time rule

For follow-through-aware strategies, rows may need more than one clock:

```text
event_time
watch_prediction_time
confirmation_time
entry_time
exit_time
```

The safe rule is:

```text
event-time features         → known at event_time
follow-through features     → known at confirmation_time
execution/liquidity features → known at entry_time
```

A row should not mix these clocks without explicitly recording which prediction decision is being made.

## Prediction cache rule

A prediction cache row may be used as a future mother-model feature only if:

```text
is_out_of_sample = true
```

or if the row was produced by a historically valid walk-forward process.

## Checklist before trusting a run

- Are row timestamps present?
- Are target start/end rules explicit and intraday-only?
- If using follow-through confirmation, is `confirmation_time` explicit?
- Are enabled features known at the relevant prediction time?
- Are lookback features actually looking backward only?
- Are split dates chronological?
- Were overlapping labels purged or at least diagnosed?
- Were cached predictions historically valid?
- Are follow-through features only computed after they are observable?
- Are backtest-derived metrics lagged before reuse?
