---
possibly_derived_from:
  - source: "_0/prd_config_driven_catboost_playground.md"
    relationship: "Primary project PRD/root specification; most core docs in _1 appear to be structured expansions or extractions from this PRD."
  - source: "Local CatBoost research corpus cross-referenced before PRD expansion: /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/catboost_ensemble_market_intelligence_article.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/adaptive_market_intelligence_longform_v2.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost_features/suggested_features.md; /Users/luketych/_/Dev/Et/rebirth/catboost/jupyter--catboost/; /Users/luketych/_/Dev/Et/rebirth/catboost/rrr--catboost_ensemble_architecture-meta_labeling-purged_cross_validation/index.md"
    relationship: "Likely indirect influence through the PRD and prior Pi session: mother/meta CatBoost models, weak model ensembles, predictions as features, walk-forward/OOS prediction caches, purging and embargo, feature families, event clustering, leakage prevention, backtesting feedback, and model decay/retirement concepts."
  - source: "Pi/assistant-generated project documentation sessions in May 2026"
    relationship: "Docs were created or updated through Pi coding-agent conversations from the PRD and user prompts; this is synthesized project documentation rather than a copied public source."
  - source: "PRD target construction section"
    relationship: "Derived from PRD target rules and later changed by user decision to intraday-only, same-day close labels; includes follow-through variants using confirmation_time."
  - source: "Subsequent user design decisions in project sessions"
    relationship: "Includes intraday-only holding, exit all positions by EOD, 5-minute bars, premarket data availability, cautious premarket execution with slippage/liquidity filters, the request for a data-sourcing guide, and follow-through/watchlist behavior where applicable."
  - source: "2026-05-09 follow-through confirmation discussion"
    relationship: "User scenario: do not trade immediately on an analyst upgrade; wait for market follow-through. Synthesized project assistant answer plus two comparison answers into a watchlist/state-machine design."
  - source: "User-provided CleanShot screenshot answers"
    relationship: "Screenshots supplied by the user framed the solution as (1) analyst model -> watchlist -> follow-through detector -> trade/no trade and (2) layered/state-machine architecture: event detection -> context evaluation -> follow-through confirmation -> execution/risk. Original screenshot paths recorded in socratic.md, but files were not present during provenance review."
  - source: "Provenance review of _1 markdown files"
    relationship: "No public URL, license notice, copyright header, author metadata, or explicit external attribution was found in these core markdown files; derivations are inferred from repo contents and Pi session history unless a Source note is present."
---

# Target Definition

The first playground target is a simple **intraday-only** regression target for post-analyst-event return.

## Source note

The follow-through target additions in this document were added on 2026-05-09 from a design discussion about waiting for market follow-through before trading analyst upgrades. The discussion synthesized the project assistant's answer with two comparison answers that framed the solution as a two-stage watchlist/follow-through system and a layered state machine. See [`followthrough_confirmation.md`](followthrough_confirmation.md) for the full sourced design.

The updated intent is:

> Enter only intraday and exit all positions by end-of-day. No overnight holds.

## Initial target

```yaml
target:
  name: analyst_intraday_return_after_upgrade
  type: regression
  prediction_time_column: event_time
  label_start_rule: next_available_intraday_bar_after_event
  label_end_rule: same_day_close
  horizon: intraday
  allow_overnight: false
  latest_entry_time: "15:30:00"
```

## Required row times

Every modeled row must include:

```text
prediction_time
label_start_time
label_end_time
```

Definitions:

| Field | Meaning |
|---|---|
| `prediction_time` | When the model would have made the prediction. Initially `event_time`. |
| `label_start_time` | First tradable intraday price after the prediction time. |
| `label_end_time` | Same trading day's close or configured EOD exit bar. |

## Initial construction rule

```text
prediction_time = event_time
label_start_time = next available intraday tradable bar after prediction_time
label_end_time = same trading day's close
target = label_end_price / label_start_price - 1
allow_overnight = false
```

Events that occur too late to enter and exit by EOD should be skipped or marked as non-tradable according to `latest_entry_time`.

## Follow-through-aware target variant

Some strategies should not enter immediately after the analyst event. In those strategies, the analyst event creates a candidate/watchlist item and the actual modeled entry occurs only after market confirmation.

Additional timing fields:

```text
event_time = when the analyst event became known
watch_prediction_time = when the stage-1 watch score is computed, usually event_time
confirmation_time = when follow-through becomes observable
entry_time = next tradable bar after confirmation_time
exit_time = same-day close
```

For a follow-through model, the effective prediction time is `confirmation_time`:

```text
prediction_time = confirmation_time
label_start_time = next available intraday tradable bar after confirmation_time
label_end_time = same trading day's close
target = label_end_price / label_start_price - 1
allow_overnight = false
```

This changes the target from:

```text
return after analyst upgrade
```

to:

```text
return after analyst upgrade AND follow-through confirmation
```

or, for a classification/meta-label variant:

```text
probability that this confirmed setup leads to a profitable EOD trade
```

Rows where follow-through never appears should remain visible as candidate events, but they should not be treated as executed trades.

## Price data requirement

The clean version of this target needs intraday bars.

Minimum viable approximation:

- events before market open may enter at same-day open and exit at same-day close,
- events during the session should enter at the next available intraday bar and exit at same-day close,
- events after `latest_entry_time` should not create trades or labels,
- follow-through strategies require bars between `event_time` and `confirmation_time` so confirmation can be detected without leakage,
- events after market close should be excluded from this intraday target unless intentionally shifted to the next trading day with a separate rule.

Daily-only data is only acceptable for a constrained demo where all generated events are premarket and the modeled trade is same-day open to same-day close.

## Why this matters

Target construction is a major leakage risk. The target must not use a start price that would have been unavailable or impossible to trade at after the prediction.

Bad example:

```text
Event occurs at 11:00 AM, but target uses that same day's open.
```

That leaks a price from before the decision time.

Better example:

```text
Event occurs at 11:00 AM, target starts at the next available intraday bar and exits at same-day close.
```

## No-overnight rule

The MVP must enforce:

```text
entry_time.date == exit_time.date
exit_time <= same trading day's close
allow_overnight == false
```

If a row cannot satisfy those conditions, it should not become a tradable backtest row.

## Label-window overlap

The label window is:

```text
[label_start_time, label_end_time]
```

If a training row's label window overlaps a validation row's label window, it may need to be purged.

Purge condition:

```text
train.label_start_time < valid.label_end_time
AND
train.label_end_time > valid.label_start_time
```

Intraday labels are shorter than multi-day labels, but overlap still matters when many events occur on the same ticker, sector, or market day.

## Follow-through leakage warning

Post-event follow-through features must not be used at `event_time`.

Bad:

```text
At 9:00 AM, score an upgrade using the next 30 minutes of price and volume data.
```

Better:

```text
At 9:00 AM, score only the analyst event and create a candidate.
At 9:30 AM or later, after confirmation is observable, score the follow-through setup.
```

## Future target variants

Later target definitions may include:

- classification target: did intraday return exceed threshold,
- multi-class target: sell / hold / buy by EOD,
- intraday volatility target,
- intraday drawdown target,
- meta-label target: should the primary signal be acted on,
- follow-through confirmation target: did the candidate event confirm,
- profitable confirmed setup target: did the post-confirmation trade make money by EOD,
- ranking target: relative same-day return among candidate events.

Each target variant must define its own prediction time, label start, label end, no-overnight behavior, and leakage rules.
