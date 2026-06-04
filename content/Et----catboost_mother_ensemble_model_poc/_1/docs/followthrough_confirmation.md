---
possibly_derived_from:
  - source: "_0/prd_config_driven_catboost_playground.md"
    relationship: "Primary project PRD/root specification; most core docs in _1 appear to be structured expansions or extractions from this PRD."
  - source: "Local CatBoost research corpus cross-referenced before PRD expansion: /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/catboost_ensemble_market_intelligence_article.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/adaptive_market_intelligence_longform_v2.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost_features/suggested_features.md; /Users/luketych/_/Dev/Et/rebirth/catboost/jupyter--catboost/; /Users/luketych/_/Dev/Et/rebirth/catboost/rrr--catboost_ensemble_architecture-meta_labeling-purged_cross_validation/index.md"
    relationship: "Likely indirect influence through the PRD and prior Pi session: mother/meta CatBoost models, weak model ensembles, predictions as features, walk-forward/OOS prediction caches, purging and embargo, feature families, event clustering, leakage prevention, backtesting feedback, and model decay/retirement concepts."
  - source: "Pi/assistant-generated project documentation sessions in May 2026"
    relationship: "Docs were created or updated through Pi coding-agent conversations from the PRD and user prompts; this is synthesized project documentation rather than a copied public source."
  - source: "2026-05-09 follow-through confirmation discussion"
    relationship: "User scenario: do not trade immediately on an analyst upgrade; wait for market follow-through. Synthesized project assistant answer plus two comparison answers into a watchlist/state-machine design."
  - source: "User-provided CleanShot screenshot answers"
    relationship: "Screenshots supplied by the user framed the solution as (1) analyst model -> watchlist -> follow-through detector -> trade/no trade and (2) layered/state-machine architecture: event detection -> context evaluation -> follow-through confirmation -> execution/risk. Original screenshot paths recorded in socratic.md, but files were not present during provenance review."
  - source: "Original intraday analyst-reaction MVP docs"
    relationship: "Acts as a design extension to the PRD/core docs rather than a replacement for core time-integrity and intraday/EOD rules."
  - source: "Provenance review of _1 markdown files"
    relationship: "No public URL, license notice, copyright header, author metadata, or explicit external attribution was found in these core markdown files; derivations are inferred from repo contents and Pi session history unless a Source note is present."
---

# Follow-Through Confirmation

This document describes how the system should handle analyst events that are interesting but should not immediately become trades.

## Source note

Added on 2026-05-09 from a design discussion prompted by the scenario:

> We do not want to actually make trades until there is follow-through in the market. An analyst upgrade by itself is not enough.

This document synthesizes three answers from that discussion:

1. the project assistant answer that proposed treating the analyst event as a candidate signal and requiring confirmation before entry,
2. a comparison answer that framed the design as a two-stage event system: analyst model → watchlist → follow-through detector → trade/no trade,
3. a comparison answer that framed the design as a layered/state-machine architecture: event detection → context evaluation → follow-through confirmation → execution/risk.

The two screenshot inputs supplied by the user were:

```text
/Users/luketych/Library/Application Support/CleanShot/media/media_kMOIyn6Qoc/CleanShot 2026-05-09 at 14.50.49@2x.png
/Users/luketych/Library/Application Support/CleanShot/media/media_LmK1PLTW28/CleanShot 2026-05-09 at 14.51.49@2x.png
```

Future readers should treat this as a design extension to the original intraday analyst-reaction MVP, not as a replacement for the core time-integrity rules.

## Core idea

An analyst upgrade should be treated as a **cause for attention**, not automatic permission to trade.

```text
Analyst upgrade happens
  ↓
Create candidate / watchlist item
  ↓
Wait for market follow-through
  ↓
Trade only if confirmation appears
```

In other words:

```text
analyst upgrade = watchlist trigger
follow-through = trade confirmation
```

The system should distinguish between:

| Concept | Meaning |
|---|---|
| Information signal | The analyst event that may create an opportunity. |
| Candidate signal | A scored event worth monitoring. |
| Market confirmation | Price/volume behavior showing the market agrees. |
| Execution signal | Confirmation plus liquidity/risk checks that allows an entry. |

## State machine

The cleanest representation is a small state machine:

```text
EVENT_DETECTED
  ↓
CANDIDATE_SIGNAL
  ↓
WATCHLIST / WAITING_FOR_CONFIRMATION
  ↓
CONFIRMED_SETUP
  ↓
EXECUTION_CHECK
  ↓
TRADE_ENTERED or NO_TRADE
  ↓
EXIT_BY_EOD
```

The analyst event moves a symbol into a temporary watchlist. It does not directly create a position.

## Stage 1 — Analyst event model

The first stage asks:

```text
Is this analyst event worth watching?
```

Possible features:

```text
analyst_name
analyst_firm
upgrade_strength
price_target_change_pct
ticker
sector
market_regime
prior_upgrades_last_24h
prior_reactions_to_this_analyst
prior_reactions_to_this_firm
premarket_context
options_context
```

Possible output:

```text
watch_score = 0.78
```

Example rule:

```text
if watch_score > 0.70:
    add ticker to watchlist
else:
    ignore event
```

## Stage 2 — Follow-through detector or model

The second stage asks:

```text
Has the market confirmed this signal enough to trade?
```

Follow-through features could include:

```text
post_event_return_15m
post_event_return_30m
volume_above_baseline
relative_strength_vs_sector
relative_strength_vs_market
VWAP_reclaim
gap_hold_success
breakout_after_upgrade
spread_liquidity_ok
market_index_confirming
sector_ETF_confirming
premarket_high_break
opening_range_breakout
```

Possible output:

```text
followthrough_score = 0.84
```

Example trade rule:

```text
Trade only if:
  watch_score > 0.70
  followthrough_score > 0.75
  liquidity filters pass
  risk filters pass
  confirmation occurs before latest_entry_time
```

For the MVP, this can be rule-based. Later it can become a separate CatBoost model or a feature set for the mother model.

## Timing contract

The original intraday MVP mostly uses:

```text
prediction_time = event_time
label_start_time = next available intraday bar after event_time
label_end_time = same-day close
```

A follow-through strategy needs an additional time point:

```text
event_time = when the analyst event became known
watch_prediction_time = when the stage-1 watch score is computed, usually event_time
confirmation_time = when follow-through becomes observable
entry_time = next tradable bar after confirmation_time
exit_time = same-day close
```

For a stage-2 follow-through model, the effective prediction time is `confirmation_time`, not `event_time`:

```text
prediction_time = confirmation_time
label_start_time = next tradable bar after confirmation_time
label_end_time = same-day close
target = label_end_price / label_start_price - 1
```

This preserves the core leakage rule:

> A feature can only be used at the time it would have been known.

Post-event price/volume behavior is not known at `event_time`. It is only valid after the follow-through window has elapsed or after a specific confirmation event has occurred.

## Example

```text
9:00 AM  — NVDA analyst upgrade
9:30 AM  — opens up 2.1%
10:00 AM — pulls back but holds VWAP
10:45 AM — breaks morning high on strong relative volume
10:50 AM — system enters on the next tradable bar
4:00 PM  — system exits by EOD
```

The actual trade signal is not:

```text
upgrade
```

It is closer to:

```text
upgrade + VWAP hold + high-volume breakout + sector confirmation
```

## Target definitions

A simple target asks:

```text
What was the return after the analyst upgrade?
```

A follow-through-aware target asks:

```text
What was the return after analyst upgrade and follow-through confirmation?
```

An even better stage-2 target asks:

```text
What is the probability that this confirmed setup leads to a profitable EOD trade?
```

This changes the modeling question from:

```text
Did upgrades work?
```

to:

```text
When an upgrade creates a candidate, which follow-through patterns are actually worth trading?
```

## Backtest behavior

The backtester should be able to record candidate events that do not become trades.

Process:

```text
1. Analyst event occurs.
2. Stage-1 model scores the event.
3. If watch score is too low, record no trade.
4. If watch score is high enough, monitor future intraday bars.
5. Search for follow-through confirmation before latest_entry_time.
6. If confirmation appears, enter on the next tradable bar.
7. Exit by EOD.
8. If confirmation never appears, record no trade.
```

Useful no-trade reasons:

```text
watch_score_below_threshold
no_followthrough
confirmation_too_late
liquidity_failed
spread_too_wide
risk_filter_failed
market_context_failed
```

## Candidate event output

A follow-through-aware run should save a candidate-event table in addition to trades.

Suggested `candidate_events.csv` columns:

```text
run_id
event_id
ticker
event_time
watch_prediction_time
watch_score
watch_threshold
candidate_status
confirmation_time
followthrough_score
followthrough_threshold
entry_time
exit_time
no_trade_reason
market_regime
sector
cluster_id
cluster_size
```

`trades.csv` should only contain actual executed trades. Candidate events that never confirmed should remain visible in `candidate_events.csv`.

## Config example

```yaml
backtest:
  strategy_id: analyst_upgrade_with_followthrough
  entry_rule: watch_score_and_followthrough_confirmed
  allow_overnight: false
  latest_entry_time: "15:30:00"

  watch_signal:
    signal_column: watch_score
    threshold: 0.70

  followthrough:
    mode: rule_based
    window: 30m
    min_return_pct: 0.005
    min_relative_volume: 1.5
    require_vwap_hold: true
    require_sector_confirmation: true
    enter_on: next_bar_after_confirmation

  risk_filters:
    min_average_dollar_volume: 10000000
    max_positions_per_cluster: 1
    max_sector_exposure_pct: 0.25
```

Later, the follow-through block can point to a model instead of only deterministic rules:

```yaml
followthrough_model:
  enabled: true
  model_type: catboost
  target: profitable_eod_trade_after_confirmation
  threshold: 0.75
```

## Fit with the mother-model roadmap

This design naturally supports the longer-term mother-model architecture:

```text
Weak informational models
  → detect candidate events

Weak market-reaction models
  → evaluate follow-through

Weak execution models
  → evaluate liquidity, spread, timing, and risk

Mother model
  → combine these into trade / no trade / wait / size decisions
```

The mother model should eventually learn which combinations of analyst quality, market context, confirmation pattern, and risk state deserve capital.

## Leakage warnings

Follow-through features are especially easy to misuse.

Bad:

```text
At 9:00 AM, use the next 30 minutes of price action as if it were known at 9:00 AM.
```

Better:

```text
At 9:00 AM, compute only event-time features and create a candidate.
At 9:30 AM or later, after the follow-through window is observable, compute follow-through features and decide whether to enter.
```

Any row using follow-through features must make clear which clock it belongs to:

```text
event_time features → known at event_time
followthrough features → known at confirmation_time
execution features → known at entry_time
```

## MVP recommendation

For the first implementation, keep this simple:

1. Keep the analyst model as the existing event-time CatBoost model.
2. Add a rule-based follow-through block in the backtester.
3. Save `candidate_events.csv` with confirmation/no-trade diagnostics.
4. Enter only after `confirmation_time`.
5. Exit by EOD.
6. Add sliced metrics by `no_trade_reason`, `confirmation_type`, session, sector, and market regime.

This gives the system realistic behavior without prematurely building a full execution platform.
