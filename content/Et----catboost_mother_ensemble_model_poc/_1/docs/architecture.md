---
possibly_derived_from:
  - source: "_0/prd_config_driven_catboost_playground.md"
    relationship: "Primary project PRD/root specification; most core docs in _1 appear to be structured expansions or extractions from this PRD."
  - source: "Local CatBoost research corpus cross-referenced before PRD expansion: /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/catboost_ensemble_market_intelligence_article.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/adaptive_market_intelligence_longform_v2.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost_features/suggested_features.md; /Users/luketych/_/Dev/Et/rebirth/catboost/jupyter--catboost/; /Users/luketych/_/Dev/Et/rebirth/catboost/rrr--catboost_ensemble_architecture-meta_labeling-purged_cross_validation/index.md"
    relationship: "Likely indirect influence through the PRD and prior Pi session: mother/meta CatBoost models, weak model ensembles, predictions as features, walk-forward/OOS prediction caches, purging and embargo, feature families, event clustering, leakage prevention, backtesting feedback, and model decay/retirement concepts."
  - source: "Pi/assistant-generated project documentation sessions in May 2026"
    relationship: "Docs were created or updated through Pi coding-agent conversations from the PRD and user prompts; this is synthesized project documentation rather than a copied public source."
  - source: "Architecture extraction from PRD"
    relationship: "Derived from PRD architecture/core-flow sections and later expanded with follow-through watchlist/state-machine architecture."
  - source: "Subsequent user design decisions in project sessions"
    relationship: "Includes intraday-only holding, exit all positions by EOD, 5-minute bars, premarket data availability, cautious premarket execution with slippage/liquidity filters, the request for a data-sourcing guide, and follow-through/watchlist behavior where applicable."
  - source: "2026-05-09 follow-through confirmation discussion"
    relationship: "User scenario: do not trade immediately on an analyst upgrade; wait for market follow-through. Synthesized project assistant answer plus two comparison answers into a watchlist/state-machine design."
  - source: "User-provided CleanShot screenshot answers"
    relationship: "Screenshots supplied by the user framed the solution as (1) analyst model -> watchlist -> follow-through detector -> trade/no trade and (2) layered/state-machine architecture: event detection -> context evaluation -> follow-through confirmation -> execution/risk. Original screenshot paths recorded in socratic.md, but files were not present during provenance review."
  - source: "Provenance review of _1 markdown files"
    relationship: "No public URL, license notice, copyright header, author metadata, or explicit external attribution was found in these core markdown files; derivations are inferred from repo contents and Pi session history unless a Source note is present."
---

# Architecture

This document describes the high-level architecture for the Config-Driven CatBoost Model Playground.

The goal is to build a notebook-first, config-driven, time-safe experiment system for testing CatBoost financial signal models.

## Source note

The follow-through confirmation additions in this document were added on 2026-05-09 from a design discussion about not entering trades immediately after analyst upgrades. The discussion synthesized three answers: the project assistant's candidate-signal proposal plus two comparison answers that framed the design as a two-stage event system and a layered/state-machine architecture. The full sourced explanation is in [`followthrough_confirmation.md`](followthrough_confirmation.md).

It is not the final trading system. It is the proof-of-concept lab that makes the core loop tangible and reproducible.

## Core flow

```text
YAML Config
  ↓
Config Loader + Validator
  ↓
Feature Registry
  ↓
Dataset Builder + Target Builder
  ↓
Split Builder + Leakage Validator
  ↓
Baseline Model + CatBoost Model
  ↓
Prediction Generator / Watch Score Generator
  ↓
Candidate Watchlist + Follow-Through Confirmation Engine
  ↓
Backtester
  ↓
Metrics + Slice Analysis
  ↓
Artifacts + Cache
```

## Design principle

The config is a **model recipe**.

Every run should be traceable back to:

- the exact config,
- enabled features,
- target definition,
- training window,
- validation/test window,
- CatBoost parameters,
- backtest rules,
- cache keys,
- metrics,
- predictions,
- trades,
- artifacts.

The system should also be **time-integrity-driven**. Every modeled row must include:

```text
prediction_time
label_start_time
label_end_time
```

These columns are required for target construction, chronological validation, purging, embargo, prediction caching, and future mother-model training.

## Main components

### 1. Config Loader

Responsible for reading YAML configs.

Input:

```text
configs/analyst_reaction_demo.yaml
```

Output:

```text
validated config object / dict
```

Related files:

```text
src/config_loader.py
src/config_validator.py
docs/config_schema.md
schemas/config.schema.json
```

### 2. Config Validator

Fails fast when the config is invalid.

Minimum checks:

- required top-level keys exist,
- data paths exist,
- enabled features exist in the registry,
- enabled features have `family`, `type`, and `known_at`,
- lookback features have `lookback`,
- target and backtest configs set `allow_overnight: false`,
- split dates are chronological,
- purge/embargo settings are non-negative,
- backtest costs and position sizes are non-negative,
- cache directory is writable.

### 3. Feature Registry

Maps feature names in config to Python functions.

Example:

```python
FEATURE_REGISTRY = {
    "analyst_name": get_analyst_name,
    "ticker": get_ticker,
    "prior_upgrades_last_24h": compute_prior_upgrades_last_24h,
    "prior_downgrades_last_24h": compute_prior_downgrades_last_24h,
    "resistance_distance_pct": compute_resistance_distance_pct,
    "market_regime": get_market_regime,
}
```

This separates:

```text
config = what to use
code = how to compute it
```

### 4. Dataset Builder

Loads and joins the sample data:

```text
data/sample/analyst_events.csv
data/sample/prices.csv
data/sample/market_regime.csv
```

Produces a modeling table with:

- raw identifiers,
- enabled features,
- target,
- timestamps,
- cluster fields,
- split labels.

Related docs:

```text
docs/data_contract.md
docs/target_definition.md
```

### 5. Target Builder

Constructs the target using explicit time rules.

Initial target:

```text
prediction_time = event_time
label_start_time = next available intraday tradable bar after prediction_time
label_end_time = same trading day's close
target = label_end_price / label_start_price - 1
allow_overnight = false
```

This is one of the most important components because target construction is a major leakage risk.

### 6. Event Clusterer

Adds cluster metadata so the system can see when many events are economically related.

Initial fields:

```text
cluster_id
cluster_size
is_first_event_in_cluster
is_strongest_event_in_cluster
cluster_size_bucket
```

In the MVP, this can be observational. It supports sliced metrics and future event-filtered weak models.

### 7. Split Builder + Leakage Validator

Creates chronological train/test or walk-forward splits.

The split builder should understand:

- train start,
- test start,
- test end,
- expanding vs rolling window,
- purge overlapping labels,
- embargo days.

Purge condition:

```text
train.label_start_time < valid.label_end_time
AND
train.label_end_time > valid.label_start_time
```

The MVP should report diagnostics:

```text
train rows
test rows
purged rows
embargoed rows
```

### 8. Baseline Model

Provides a sanity-check comparison.

Initial baseline:

```text
predict train target mean
```

The baseline answers:

> Did CatBoost learn anything useful beyond a trivial predictor?

### 9. CatBoost Trainer

Trains CatBoost using enabled features and categorical feature metadata.

Inputs:

```text
X_train
y_train
X_test / validation rows
cat_features
catboost config
```

Outputs:

```text
model.cbm
model_metrics.json
feature_importance.csv
```

### 10. Prediction Generator

Generates predictions with historical-validity metadata.

Minimum prediction columns:

```text
run_id
model_id
fold_id
prediction_time
label_start_time
label_end_time
ticker
prediction
actual
is_out_of_sample
train_start
train_end
config_hash
feature_set_hash
```

Critical rule:

> Predictions intended for future mother-model training must be out-of-sample or walk-forward, never in-sample predictions from a model trained on the same row.

### 10.5. Candidate Watchlist + Follow-Through Confirmation Engine

Supports strategies where an analyst event is a watchlist trigger rather than an immediate trade trigger.

The engine should answer:

```text
Did this candidate event receive enough market follow-through to become an executable setup?
```

For the MVP, this can be rule-based and live inside the backtester. Later it can become a dedicated model or a mother-model feature source.

Core timing fields:

```text
event_time
watch_prediction_time
confirmation_time
entry_time
exit_time
```

Important rule:

> Follow-through features are not known at `event_time`; they are only valid at `confirmation_time` or later.

Example flow:

```text
Analyst Upgrade
  ↓
Analyst Event Model: should we care?
  ↓
Candidate Watchlist
  ↓
Follow-Through Detector
  ↓
Execution / Risk Checks
  ↓
Trade / No Trade / Wait
```

Related doc:

```text
docs/followthrough_confirmation.md
```

### 11. Backtester

Converts predictions or confirmed candidate events into trades.

Initial strategy:

```text
If prediction > threshold and event is tradable before latest_entry_time:
    buy at next available intraday bar after the event
    exit at same-day close
    hold no overnight positions
```

Follow-through-aware strategy:

```text
If watch_score > threshold:
    add event to candidate watchlist
    wait for follow-through confirmation before latest_entry_time
    if confirmation appears and risk/liquidity filters pass:
        buy at next tradable bar after confirmation_time
        exit at same-day close
    else:
        record no_trade_reason
```

The backtest should use the same label timing:

```text
entry_time = label_start_time
exit_time = label_end_time / same-day close
allow_overnight = false
```

Outputs:

```text
trades.csv
equity_curve.csv
backtest_metrics.json
```

Related doc:

```text
docs/backtesting.md
```

### 12. Metrics + Slice Analysis

Model metrics:

```text
RMSE
MAE
directional accuracy
prediction/actual correlation
```

Backtest metrics:

```text
total return
win rate
average trade return
max drawdown
Sharpe-like score
number of trades
average intraday holding time
```

Slice dimensions:

```text
market_regime
sector
analyst_firm
cluster_size_bucket
prediction_decile
volatility_bucket
```

The purpose is to see not only whether the system works on average, but where it works or fails.

### 13. Cache Manager

Supports incremental reruns.

Cache layers:

```text
dataset cache
feature cache
model cache
prediction cache
backtest cache
```

Initial storage:

```text
artifacts/cache/
  datasets/
  features/
  models/
  predictions/
  backtests/
```

Each cache layer should have deterministic keys and force-refresh flags.

Related doc:

```text
docs/cache_strategy.md
```

### 14. Artifact Writer

Writes the run folder.

Example:

```text
artifacts/runs/2026-05-09_analyst_reaction_demo/
  manifest.json
  config_snapshot.yaml
  model.cbm
  model_metrics.json
  baseline_metrics.json
  backtest_metrics.json
  slice_metrics.csv
  feature_importance.csv
  predictions.csv
  trades.csv
  equity_curve.csv
  cache_keys.json
```

Related doc:

```text
docs/artifacts.md
```

### 15. Pipeline Runner

Runs the same logical flow as the notebook, but from a script.

Initial command:

```bash
python scripts/run_experiment.py --config configs/analyst_reaction_demo.yaml
```

Pipeline stages:

```text
load config
validate config
build/load dataset
compute/load features
train/load model
predict/load predictions
run/load backtest
write artifacts
write manifest
```

## Notebook architecture

The notebook is the demonstration layer. It should call reusable modules rather than contain all business logic inline.

Notebook sections:

1. Load Config
2. Show Enabled Features
3. Build Dataset
4. Train Baseline and CatBoost
5. Feature Importance and Diagnostics
6. Generate Predictions
7. Run or Load Backtest
8. Show Results
9. Save Artifacts

## Cache-aware architecture

The system should avoid recomputing unchanged work.

Example:

```text
Change only backtest threshold
  → dataset cache hit
  → feature cache hit
  → model unchanged
  → predictions cache hit
  → rerun backtest only
```

Backtest cache key should include:

```text
prediction_cache_key
backtest_config_hash
strategy_id
signal_column
threshold
exit_rule
allow_overnight
latest_entry_time
transaction_cost_bps
slippage_bps
position_sizing_rules
risk_filter_rules
input_data_version
```

## Future mother-model architecture

The playground should eventually support many weak models.

Example weak models:

```text
analyst reaction model
technical momentum model
market regime model
options flow model
liquidity model
news sentiment model
```

Each weak model produces historically valid cached predictions.

Those predictions can become features for a future mother model:

```text
Weak Model Predictions
  + Watch Scores
  + Follow-Through Scores
  + Confidence
  + Recent Errors
  + Regime Context
  + Cluster Context
  ↓
Mother CatBoost Model
  ↓
Trust / Ignore / Size Signal
```

The mother model should answer:

> Which signals should be trusted under which market conditions?

## Boundaries for MVP

The MVP should include:

- config-driven feature selection,
- sample data,
- target construction,
- baseline model,
- CatBoost model,
- prediction generation,
- simple backtest,
- file-based prediction/backtest cache,
- run artifacts,
- notebook demo,
- single-config automation runner.

The MVP should not include:

- live trading,
- broker integration,
- full portfolio optimization,
- real-time streaming inference,
- production dashboard,
- distributed training,
- automatic hyperparameter optimization.

## Architectural risk summary

Main risks:

1. **Leakage** — using information unavailable at prediction time.
2. **False confidence from overlapping labels** — solved with label windows, purging, and embargo.
3. **In-sample prediction cache** — dangerous for future meta-model training.
4. **Clustered risk** — many signals may be one hidden exposure.
5. **Cache staleness** — stale artifacts can silently contaminate results.

The architecture is designed to make these risks visible early rather than hide them.
