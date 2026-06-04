---
possibly_derived_from:
  - source: "_0/prd_config_driven_catboost_playground.md"
    relationship: "Primary project PRD/root specification; most core docs in _1 appear to be structured expansions or extractions from this PRD."
  - source: "Local CatBoost research corpus cross-referenced before PRD expansion: /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/catboost_ensemble_market_intelligence_article.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/adaptive_market_intelligence_longform_v2.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost_features/suggested_features.md; /Users/luketych/_/Dev/Et/rebirth/catboost/jupyter--catboost/; /Users/luketych/_/Dev/Et/rebirth/catboost/rrr--catboost_ensemble_architecture-meta_labeling-purged_cross_validation/index.md"
    relationship: "Likely indirect influence through the PRD and prior Pi session: mother/meta CatBoost models, weak model ensembles, predictions as features, walk-forward/OOS prediction caches, purging and embargo, feature families, event clustering, leakage prevention, backtesting feedback, and model decay/retirement concepts."
  - source: "Pi/assistant-generated project documentation sessions in May 2026"
    relationship: "Docs were created or updated through Pi coding-agent conversations from the PRD and user prompts; this is synthesized project documentation rather than a copied public source."
  - source: "PRD sample data schemas and target timing rules"
    relationship: "Derived from PRD data contract for analyst_events.csv, prices.csv, market_regime.csv, prediction_time/label windows, intraday bars, and follow-through timing fields."
  - source: "Subsequent user design decisions in project sessions"
    relationship: "Includes intraday-only holding, exit all positions by EOD, 5-minute bars, premarket data availability, cautious premarket execution with slippage/liquidity filters, the request for a data-sourcing guide, and follow-through/watchlist behavior where applicable."
  - source: "2026-05-09 follow-through confirmation discussion"
    relationship: "User scenario: do not trade immediately on an analyst upgrade; wait for market follow-through. Synthesized project assistant answer plus two comparison answers into a watchlist/state-machine design."
  - source: "User-provided CleanShot screenshot answers"
    relationship: "Screenshots supplied by the user framed the solution as (1) analyst model -> watchlist -> follow-through detector -> trade/no trade and (2) layered/state-machine architecture: event detection -> context evaluation -> follow-through confirmation -> execution/risk. Original screenshot paths recorded in socratic.md, but files were not present during provenance review."
  - source: "Provenance review of _1 markdown files"
    relationship: "No public URL, license notice, copyright header, author metadata, or explicit external attribution was found in these core markdown files; derivations are inferred from repo contents and Pi session history unless a Source note is present."
---

# Data Contract

This document defines the minimum sample data contract for the Config-Driven CatBoost Model Playground.

The MVP should be self-contained. If real data is unavailable, `scripts/generate_sample_data.py` should create deterministic fake data matching these schemas.

## Source note

The follow-through data-contract additions in this document were added on 2026-05-09 from a design discussion about treating analyst upgrades as watchlist triggers and entering only after market confirmation. The discussion synthesized the project assistant's answer with two comparison answers that described a two-stage event system and a layered/state-machine architecture. See [`followthrough_confirmation.md`](followthrough_confirmation.md) for the full sourced design.

## Data files

```text
data/sample/analyst_events.csv
data/sample/prices.csv
data/sample/market_regime.csv
```

## `analyst_events.csv`

Minimum columns:

| Column | Type | Required | Notes |
|---|---:|---:|---|
| `event_id` | string | yes | Stable unique event identifier. |
| `event_time` | timestamp | yes | Time the analyst event became known. |
| `ticker` | string | yes | Tradable symbol. |
| `sector` | string | yes | Stable sector label for slicing and clustering. |
| `analyst_name` | string | yes | Analyst identity. |
| `analyst_firm` | string | yes | Institution / firm. |
| `rating_action` | string | yes | Example: upgrade, downgrade, reiteration. |
| `previous_rating` | string | yes | Prior normalized rating. |
| `new_rating` | string | yes | New normalized rating. |
| `price_target_before` | number | optional | Price target before event. |
| `price_target_after` | number | optional | Price target after event. |
| `average_daily_dollar_volume` | number | yes | Used for liquidity filters. |

Recommended later columns:

```text
source
received_at
published_at
news_rebroadcast_at
coverage_count
consensus_rating_before
consensus_rating_after
```

## `prices.csv`

Minimum columns:

| Column | Type | Required | Notes |
|---|---:|---:|---|
| `timestamp` | timestamp | yes | Intraday bar timestamp. |
| `ticker` | string | yes | Tradable symbol. |
| `open` | number | yes | Bar open price. |
| `high` | number | yes | Bar high price. |
| `low` | number | yes | Bar low price. |
| `close` | number | yes | Bar close price. |
| `volume` | number | yes | Bar volume. |

For the intraday-only MVP, price data should include intraday bars sufficient to enter after an event and exit at the same trading day's close. A daily-bar approximation is only acceptable if generated events are restricted to premarket and the trade is modeled as same-day open to same-day close.

## `market_regime.csv`

Minimum columns:

| Column | Type | Required | Notes |
|---|---:|---:|---|
| `date` | date | yes | Trading date. |
| `market_regime` | string | yes | Example: bullish, sideways, fear, mania. |
| `vix_regime` | string | optional | Example: low, medium, high, extreme. |
| `spy_1d_return` | number | optional | Broad-market context. |

## Time columns required after dataset construction

Every modeled row must include:

```text
prediction_time
label_start_time
label_end_time
```

These are not optional. They are required for leakage checks, purging, embargo, prediction caching, and future mother-model training.

Follow-through-aware strategies may also add:

```text
watch_prediction_time
confirmation_time
entry_time
exit_time
no_trade_reason
```

`confirmation_time` must be present for rows that use follow-through features or model-based confirmation.

## Sorting and uniqueness rules

- `event_id` should be unique.
- Price data should be unique by `(ticker, timestamp)`.
- Market regime data should be unique by `date`.
- All timestamps should be parsed into timezone-aware or consistently timezone-naive values.
- The generated dataset should be sorted by `prediction_time`, then `ticker`, then `event_id`.

## Validation rules

The data loader should fail fast if:

- required files are missing,
- required columns are missing,
- timestamps cannot be parsed,
- price rows needed for target construction are missing,
- duplicate keys create ambiguous joins,
- label windows cannot be constructed,
- follow-through rows use post-event features without a valid `confirmation_time`.
