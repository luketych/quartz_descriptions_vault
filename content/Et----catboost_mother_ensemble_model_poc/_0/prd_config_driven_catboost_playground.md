# PRD: Config-Driven CatBoost Feature Pipeline Demo

## Product Name

**Config-Driven CatBoost Model Playground**

---

## 1. Purpose

Build a small but realistic demonstration system where a user can maintain a list of features in a config file, enable or disable those features, train a CatBoost model, run a walk-forward-style backtest, and inspect the resulting metrics.

The goal is not to build the final trading system yet.

The goal is to create a proof-of-concept playground that demonstrates the core architecture:

```text
Feature Config
    ↓
Feature Registry
    ↓
Training Dataset
    ↓
CatBoost Model
    ↓
Optional Candidate Watchlist + Follow-Through Confirmation
    ↓
Backtest
    ↓
Metrics + Artifacts
    ↓
User edits config and reruns
```

This should make the system tangible enough to play with, debug, and extend.

---

## 2. Recommendation: Notebook First, Then Web Frontend

The best first version should be a **Jupyter notebook plus Python package**, not a full web app.

A web frontend is attractive, but it adds a lot of extra surface area:

- UI state,
- backend APIs,
- deployment,
- file uploads,
- async job handling,
- charts,
- logs,
- error handling.

For the first proof of concept, a notebook is better because it lets you see every stage of the system:

- the config,
- selected features,
- generated training table,
- model training,
- feature importance,
- prediction outputs,
- backtest trades,
- final metrics.

The recommended path:

```text
Phase 1: Notebook Demo
Phase 2: CLI Runner
Phase 3: Streamlit or FastAPI Frontend
Phase 4: Full experiment dashboard
```

The notebook should not contain all the logic directly. Instead, the notebook should call reusable Python modules.

That gives you the best of both worlds:

```text
Notebook = interactive demo
Python package = real reusable system
```

---

## 3. Core User Story

As a user, I want to maintain a config file that defines which features are enabled, what target I am predicting, what CatBoost parameters to use, and how the backtest should run, so that I can quickly experiment with different model recipes without rewriting code.

---

## 4. Example User Flow

1. User opens `configs/analyst_reaction_demo.yaml`.
2. User enables or disables features.
3. User runs the notebook.
4. System loads and validates the config.
5. System checks cache keys for reusable dataset, feature, prediction, and backtest artifacts.
6. System builds or loads the training dataset.
7. System trains or loads CatBoost outputs as appropriate.
8. System saves the model and config snapshot.
9. System generates or loads predictions.
10. System runs or loads a simple backtest.
11. System displays:
    - metrics,
    - feature importance,
    - prediction distribution,
    - equity curve,
    - trades table,
    - artifact folder path.

---

## 5. MVP Scope

The MVP should demonstrate the full loop with fake or sample data.

It does not need perfect financial realism.

It needs to prove that the architecture works.

### MVP Features

- YAML config file for model recipe.
- Feature registry.
- Enabled/disabled feature selection.
- Feature metadata for `family`, `type`, `known_at`, `lookback`, and optional availability lag.
- Numeric and categorical feature handling.
- Explicit sample data schemas.
- Explicit target construction rules.
- Time-safe training rows with `prediction_time`, `label_start_time`, and `label_end_time`.
- CatBoost training.
- Baseline model comparison.
- Train/test split or simple walk-forward split.
- Configurable purging and embargo hooks, even if MVP implementation is simple.
- Prediction caching.
- File-based backtest caching.
- Cache-aware automation runner for rerunning a config outside the notebook.
- Simple event clustering features.
- Simple backtest engine.
- Aggregate metrics plus at least one sliced metric view.
- Artifact folder per run, including a manifest file.
- Notebook demo that ties it together.

---

## 6. Non-Goals for MVP

The MVP should not initially include:

- live trading,
- broker integration,
- real money execution,
- complex portfolio construction,
- high-frequency data,
- perfect slippage modeling,
- production-grade web dashboard,
- distributed training,
- automatic hyperparameter optimization.

Those can come later.

The first goal is architectural clarity.

---

## 7. Proposed Repository Structure

```text
catboost_model_playground/
  README.md

  configs/
    analyst_reaction_demo.yaml

  notebooks/
    01_config_driven_catboost_demo.ipynb

  src/
    config_loader.py
    config_validator.py
    feature_registry.py
    dataset_builder.py
    target_builder.py
    split_builder.py
    leakage_validator.py
    event_clusterer.py
    train_catboost.py
    baseline_model.py
    predict.py
    backtester.py
    metrics.py
    slice_analysis.py
    pipeline_runner.py
    cache_manager.py
    backtest_cache.py
    artifact_writer.py

  data/
    sample/
      analyst_events.csv
      prices.csv
      market_regime.csv

  scripts/
    generate_sample_data.py
    run_experiment.py
    run_config_sweep.py

  artifacts/
    cache/
      datasets/
      features/
      models/
      predictions/
      backtests/

    runs/
      2026-05-09_analyst_reaction_demo/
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

---

## 8. Config File Design

Example:

```yaml
experiment:
  name: analyst_reaction_demo
  description: Demo model predicting post-upgrade returns
  random_seed: 42

target:
  name: analyst_intraday_return_after_upgrade
  type: regression
  prediction_time_column: event_time
  label_start_rule: next_available_intraday_bar_after_event
  label_end_rule: same_day_close
  horizon: intraday
  allow_overnight: false
  latest_entry_time: "15:30:00"

data:
  events_path: data/sample/analyst_events.csv
  prices_path: data/sample/prices.csv
  regime_path: data/sample/market_regime.csv

split:
  method: walk_forward_simple
  train_window: expanding
  train_start: 2018-01-01
  test_start: 2022-01-01
  test_end: 2023-01-01
  purge_overlapping_labels: true
  embargo_days: 1

features:
  analyst_name:
    enabled: true
    family: analyst
    type: categorical
    known_at: event_time
    availability_lag: 0s

  ticker:
    enabled: true
    family: identity
    type: categorical
    known_at: event_time
    availability_lag: 0s

  prior_upgrades_last_24h:
    enabled: true
    family: event_sequence
    type: numeric
    known_at: event_time
    lookback: 24h
    availability_lag: 0s
    params:
      normalize_by_coverage: true

  prior_downgrades_last_24h:
    enabled: true
    family: event_sequence
    type: numeric
    known_at: event_time
    lookback: 24h
    availability_lag: 0s
    params:
      normalize_by_coverage: true

  resistance_distance_pct:
    enabled: false
    family: technical
    type: numeric
    known_at: previous_close
    availability_lag: 0s

  market_regime:
    enabled: true
    family: regime
    type: categorical
    known_at: prediction_time
    availability_lag: 0s

event_filters:
  cluster_window: 24h
  cluster_keys: [ticker, sector]
  compute_cluster_features: true
  live_filter_mode: none

catboost:
  iterations: 500
  depth: 6
  learning_rate: 0.05
  loss_function: RMSE
  verbose: false

baseline:
  enabled: true
  method: train_target_mean

backtest:
  strategy_id: threshold_intraday_exit_eod
  signal_column: prediction
  entry_rule: prediction_above_threshold
  exit_rule: exit_all_by_eod
  threshold: 0.01
  allow_overnight: false
  latest_entry_time: "15:30:00"
  initial_cash: 100000
  position_size_pct: 0.02
  transaction_cost_bps: 5
  slippage_bps: 10
  max_positions_per_cluster: 1
  min_average_dollar_volume: 10000000

cache:
  enabled: true
  cache_dir: artifacts/cache
  dataset_cache: true
  feature_cache: true
  model_cache: false
  prediction_cache: true
  backtest_cache: true
  force_rebuild_dataset: false
  force_recompute_features: false
  force_retrain_model: false
  force_regenerate_predictions: false
  force_rerun_backtest: false

automation:
  run_mode: single
  fail_fast: true
  write_intermediate_outputs: true
  allow_config_sweeps: false

evaluation:
  model_metrics: [rmse, mae, directional_accuracy, prediction_actual_correlation]
  backtest_metrics: [total_return, win_rate, average_trade_return, max_drawdown, sharpe_like, number_of_trades]
  slices: [market_regime, sector, cluster_size_bucket, prediction_decile]
```

---

## 8.1. Sample Data Schemas and Target Construction

The MVP should be self-contained. If real sample data is not available, `scripts/generate_sample_data.py` should create deterministic fake data with the following minimum schemas.

### `analyst_events.csv`

```text
event_id
event_time
ticker
sector
analyst_name
analyst_firm
rating_action
previous_rating
new_rating
price_target_before
price_target_after
average_daily_dollar_volume
```

### `prices.csv`

```text
timestamp
ticker
open
high
low
close
volume
```

For the intraday-only MVP, price rows should represent intraday bars sufficient to enter after an event and exit at the same trading day's close. A daily-bar approximation is only acceptable if generated events are restricted to premarket and the trade is modeled as same-day open to same-day close.

### `market_regime.csv`

```text
date
market_regime
vix_regime
spy_1d_return
```

### Target Construction

The initial regression target should be defined explicitly and reproducibly for intraday-only holding:

```text
prediction_time = event_time
label_start_time = next available intraday tradable bar after prediction_time
label_end_time = same trading day's close
target = label_end_price / label_start_price - 1
allow_overnight = false
```

Events that occur too late to enter and exit by EOD should be skipped or marked as non-tradable according to `latest_entry_time`.

Every generated training row must include:

```text
prediction_time
label_start_time
label_end_time
```

These columns are required even when the MVP uses a simple train/test split, because they are the foundation for purging, embargo, walk-forward prediction caching, and future mother-model training.

---

## 8.2. Config Validation

The config loader should fail fast with useful error messages.

Minimum validation rules:

- required top-level keys exist: `experiment`, `target`, `data`, `split`, `features`, `catboost`, `backtest`, `cache`,
- configured data paths exist,
- every enabled feature exists in `FEATURE_REGISTRY`,
- every enabled feature has `family`, `type`, and `known_at`,
- every lookback feature has a `lookback`,
- every categorical feature is included in the CatBoost categorical feature list,
- target construction rules are present,
- target and backtest configs set `allow_overnight: false`,
- split dates are chronological,
- purge/embargo settings are non-negative,
- backtest costs and position sizes are non-negative,
- cache directories are writable,
- force-rerun flags are boolean.

---

## 9. Feature Registry

The feature registry maps feature names in the YAML config to actual Python functions.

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

This creates separation between:

```text
config = what to use
code = how to compute it
```

That is the key design principle.

### Feature Families

Features should be organized into families so the notebook can summarize, debug, and eventually ablate groups of signals.

Initial families:

| Family | Example Features |
|---|---|
| Identity | `ticker`, `sector` |
| Analyst | `analyst_name`, `analyst_firm`, `analyst_accuracy_rank`, `price_target_change_percentage` |
| Event Sequence | `prior_upgrades_last_24h`, `event_cluster_density`, `days_since_last_rating_change` |
| Technical | `price_momentum_5d`, `distance_from_52w_high_low`, `resistance_distance_pct` |
| Liquidity | `average_daily_dollar_volume`, `bid_ask_spread_bps`, `abnormal_volume_on_event_day` |
| Regime | `market_regime`, `VIX_regime`, `SPY_1d_return`, `sector_index_return` |
| Options | `IV_percentile`, `options_skew`, `call_put_volume_ratio` |
| Calendar | `day_of_week`, `days_until_earnings`, `earnings_proximity_flag` |

The MVP only needs a small subset, but the config should support these families from the beginning.

### Event Clustering and Filtering

Analyst events often cluster. Multiple upgrades in the same ticker, sector, or narrative can be correlated rather than independent.

The MVP should compute simple cluster fields:

```text
cluster_id
cluster_size
is_first_event_in_cluster
is_strongest_event_in_cluster
cluster_size_bucket
```

These fields support future weak-model variants:

- all-events model,
- first-event-only model,
- strongest-event-only model,
- isolated-event model.

In the MVP, event filtering can be observational rather than restrictive: compute the fields, show them in the notebook, and use them for sliced metrics.

---

## 10. Time Integrity and Leakage Prevention

The playground should not only be config-driven. It should be **time-integrity-driven**.

Every feature should declare when it would have been known.

Examples:

```yaml
known_at: event_time
known_at: prediction_time
known_at: previous_close
```

Feature configs should also support metadata that makes leakage checks possible:

```yaml
family: event_sequence
lookback: 24h
availability_lag: 0s
source: analyst_events
```

The dataset builder should validate that features do not use future data.

For the MVP, this can be simple:

- every feature must have a `known_at` field,
- every lookback feature must have a lookback window,
- every feature should declare a `family`,
- every generated row must include `prediction_time`, `label_start_time`, and `label_end_time`,
- every backtest-derived feature must be lagged,
- every enabled feature must exist in the feature registry,
- every enabled categorical feature must be passed correctly to CatBoost.

### Purging and Embargo

When labels overlap in time, training rows can leak information into validation rows.

A training row should be purged if its label window overlaps a validation label window:

```text
train.label_start_time < valid.label_end_time
AND
train.label_end_time > valid.label_start_time
```

Embargo adds a safety buffer after validation windows to reduce indirect contamination from delayed reactions, persistent volatility, event clusters, or rolling features.

The MVP does not need a production-grade purged cross-validation engine, but it should include:

- config fields for `purge_overlapping_labels` and `embargo_days`,
- validation checks that row timestamps exist,
- a simple implementation or placeholder hook in `split_builder.py`,
- notebook output showing how many rows were kept, purged, or embargoed.

### Future Mother-Model Compatibility

Cached predictions intended for future meta-model or mother-model training must be historically valid.

Rule:

> A prediction cache row may only be used as a mother-model feature if the prediction was generated out-of-sample or walk-forward, never by a model trained on that same row.

Future versions should add stricter leakage checks, but the MVP should establish this contract now.

---

## 11. Backtesting Design

The MVP backtester should be intentionally simple.

Example:

```text
If prediction > threshold and event is tradable before latest_entry_time:
    buy at next available intraday bar after the event
    exit at same-day close
    hold no overnight positions
```

### Follow-Through Confirmation Source Note

Added on 2026-05-09 from a design discussion prompted by the scenario: "do not trade immediately on an analyst upgrade; wait for market follow-through." The discussion synthesized the project assistant's answer with two comparison answers that framed the solution as a two-stage event system and a layered/state-machine architecture. The full sourced design note lives in `_1/docs/followthrough_confirmation.md`.

### Follow-Through-Aware Strategy Variant

Some strategies should treat an analyst event as a watchlist trigger rather than an immediate trade trigger:

```text
Analyst upgrade happens
    ↓
Create candidate / watchlist item
    ↓
Wait for market follow-through
    ↓
Trade only if confirmation appears before latest_entry_time
```

This adds a timing point:

```text
event_time = analyst event timestamp
confirmation_time = when market follow-through becomes observable
entry_time = next tradable bar after confirmation_time
exit_time = same-day close
```

For these strategies, the target should shift from:

```text
return after analyst upgrade
```

to:

```text
return after analyst upgrade AND follow-through confirmation
```

or:

```text
probability that this confirmed setup leads to a profitable EOD trade
```

The MVP implementation can keep this rule-based inside the backtester and save a `candidate_events.csv` file with `watch_score`, `confirmation_time`, `followthrough_score`, and `no_trade_reason`.

The goal is not perfect market simulation.

The goal is to demonstrate how signals become intraday trades and trades become metrics. The system should assume all positions are closed by end-of-day.

Backtest outputs:

```text
trades.csv
equity_curve.csv
backtest_metrics.json
```

Follow-through-aware backtests should additionally write:

```text
candidate_events.csv
```

The MVP backtest config should include simple cost and risk-control fields, even if the initial defaults are conservative:

```text
transaction_cost_bps
slippage_bps
allow_overnight
latest_entry_time
max_positions_per_cluster
min_average_dollar_volume
```

Metrics:

- total return,
- win rate,
- average trade return,
- max drawdown,
- Sharpe-like score,
- number of trades,
- average intraday holding time,
- exposure by cluster,
- exposure by sector.

## 11.1. Backtest Automation and Cache

The backtest should be runnable both from the notebook and from a repeatable runner.

Initial automation command shape:

```bash
python scripts/run_experiment.py --config configs/analyst_reaction_demo.yaml
```

Later sweep command shape:

```bash
python scripts/run_config_sweep.py --config-dir configs/sweeps/
```

The automated runner should execute the same logical stages as the notebook:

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

Each stage should be independently cacheable and force-refreshable.

### Backtest Cache

Backtests can be expensive when many configs, thresholds, horizons, or strategy rules are tested. The system should cache backtest outputs when the inputs have not changed.

A backtest cache key should include:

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

Cached backtest outputs:

```text
trades.csv
equity_curve.csv
backtest_metrics.json
slice_metrics.csv
cache_keys.json
```

Cache invalidation rule:

> If predictions, target labels, backtest config, cost assumptions, position sizing, or risk filters change, the backtest cache must be considered stale.

For the MVP, the cache can be simple file-based storage under `artifacts/cache/backtests/`. It does not need a database.

---


## 11.2. Model Evaluation and Slice Analysis

Backtest performance alone can be misleading. The notebook should also show model-quality metrics.

For the initial regression target:

```text
RMSE
MAE
directional accuracy
prediction/actual correlation
```

The MVP should also show at least one sliced metric table. Useful slices include:

```text
market_regime
sector
analyst_firm
cluster_size_bucket
prediction_decile
volatility_bucket
```

This helps answer not only whether the model works on average, but where it works and where it fails.

---

## 12. Prediction Cache

The system should save predictions from each run.

Minimum prediction cache columns:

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

This is important because later the mother model can consume cached weak-model predictions as features.

The prediction cache is the bridge between:

```text
weak models
```

and:

```text
mother ensemble model
```

Critical rule:

> Predictions used as future mother-model features must be out-of-sample, walk-forward, or otherwise historically valid. In-sample predictions from a model trained on the same row should not be used for meta-model training.

---

## 12.1. Pipeline Cache Strategy

The playground should support incremental reruns. Editing a backtest threshold should not require rebuilding the dataset or retraining the model if the upstream inputs are unchanged.

Cache layers:

| Layer | Cached Artifact | Cache Key Should Include | Force Flag |
|---|---|---|---|
| Dataset | joined event/price/regime rows | data file hashes, target rules, split rules | `force_rebuild_dataset` |
| Features | feature matrix and categorical feature list | dataset cache key, enabled features, feature params | `force_recompute_features` |
| Model | trained CatBoost model | feature cache key, target, split, CatBoost params | `force_retrain_model` |
| Predictions | predictions with label metadata | model cache key, prediction rows, config hash | `force_regenerate_predictions` |
| Backtest | trades, equity, metrics | prediction cache key, strategy/backtest config | `force_rerun_backtest` |

Cache keys should be deterministic hashes written to `cache_keys.json` and referenced by `manifest.json`.

For the MVP, use file-based caching under:

```text
artifacts/cache/
```

A later version can move to DuckDB, SQLite, or a proper experiment tracking system.

---

## 12.2. Artifact Manifest

Every run should write a `manifest.json` so results can be inspected and reproduced programmatically.

Minimum fields:

```text
run_id
timestamp
experiment_name
config_hash
data_hash_or_version
git_commit_if_available
enabled_features
categorical_features
target_definition
split_definition
purge_and_embargo_settings
train_rows
test_rows
purged_rows
embargoed_rows
artifact_files
```

The manifest should point to all saved artifacts in the run folder.

---

## 13. Notebook Demo Sections

The notebook should be structured like this:

### Section 1 — Load Config

Show the YAML config as the model recipe.

### Section 2 — Show Enabled Features

Display a table:

| Feature | Family | Type | Enabled | Known At | Lookback | Availability Lag |
|---|---|---|---|---|---|---|

### Section 3 — Build Dataset

Show the generated training dataframe, including `prediction_time`, `label_start_time`, and `label_end_time`.

Also show split diagnostics:

- train rows,
- test rows,
- purged rows,
- embargoed rows.

### Section 4 — Train Baseline and CatBoost

Train a simple baseline model and the CatBoost model, then display basic model metrics for both.

### Section 5 — Feature Importance and Diagnostics

Show CatBoost feature importance.

Optional diagnostics can include SHAP, feature distributions, residual plots, or partial-dependence-style plots. Visualization failures should not fail the entire notebook; use a fallback scatter plot, heatmap, or warning message.

### Section 6 — Generate Predictions

Display prediction distribution and sample rows.

### Section 7 — Run or Load Backtest

Convert predictions into trades, or load cached backtest outputs when the prediction cache key and backtest config hash match.

Display cache status:

```text
dataset: built or cache hit
features: built or cache hit
model: trained or cache hit
predictions: generated or cache hit
backtest: run or cache hit
```

### Section 8 — Show Results

Display:

- aggregate model metrics,
- baseline comparison,
- sliced metrics by regime or cluster size,
- trades table,
- equity curve,
- drawdown chart.

### Section 9 — Save Artifacts

Show the run folder, `manifest.json`, and saved files.

---

## 14. Future Diagram Placeholders

### Diagram 1 — Config-to-Model Flow

A diagram showing:

```text
YAML Config → Feature Registry → Dataset Builder → CatBoost Trainer → Model Artifact
```

Purpose:

Show that the config controls the model recipe.

---

### Diagram 2 — Walk-Forward Training Loop

A timeline diagram showing:

```text
Train Window → Predict Next Period → Save Predictions → Move Forward
```

Purpose:

Explain why each historical prediction needs a historically valid model.

---

### Diagram 3 — Backtest Feedback Loop

A layered diagram showing:

```text
Weak Model Signals
    ↓
Backtest Strategies
    ↓
Trailing Performance Metrics
    ↓
Mother Model Features
```

Purpose:

Clarify that backtest feedback is safe only when lagged.

---

### Diagram 4 — Future Mother Ensemble

A system diagram showing multiple weak models feeding predictions into a higher-level CatBoost ensemble.

Purpose:

Show where this MVP fits into the larger architecture.

---

### Diagram 5 — Time Integrity / Purge / Embargo

A timeline diagram showing:

```text
Prediction Time → Label Start → Label End
Training Rows Overlap Validation Label Window → Purge
Rows Near Validation Boundary → Embargo
```

Purpose:

Show why label windows must be explicit and why chronological validation is not enough by itself.

---

### Diagram 6 — Event Cluster Risk

A diagram showing many apparently separate signals sharing one hidden exposure:

```text
NVDA upgrade
AMD upgrade
SMCI upgrade
ARM upgrade
TSM upgrade
    ↓
AI infrastructure narrative cluster
    ↓
Cluster-aware backtest/risk control
```

Purpose:

Clarify why clustered signals are not necessarily independent opportunities.

---

## 15. Priority Buckets

This prioritization should prevent the playground from turning into a full production trading platform too early.

### Absolutely Necessary for MVP

These are required for the first successful version:

- editable YAML config,
- config validation with useful failure messages,
- deterministic sample data or documented sample CSVs,
- explicit target construction,
- `prediction_time`, `label_start_time`, and `label_end_time` on every modeled row,
- feature registry,
- enabled/disabled feature selection,
- feature metadata for `family`, `type`, `known_at`, and `lookback` where relevant,
- CatBoost training with categorical feature handling,
- baseline model comparison,
- simple chronological train/test or walk-forward split,
- simple purge/embargo hooks and diagnostics,
- prediction generation with historical-validity metadata,
- simple backtest converting predictions into trades,
- explicit intraday backtest entry and EOD exit timing,
- no overnight positions,
- backtest outputs: `trades.csv`, `equity_curve.csv`, `backtest_metrics.json`,
- file-based prediction and backtest caching,
- deterministic cache keys and cache invalidation rules,
- aggregate model and backtest metrics,
- at least one sliced metric view,
- artifact run folder with `manifest.json`,
- notebook that runs from a clean kernel,
- basic automation script for rerunning one config.

### Nice to Have

These are useful soon, but should not block the first MVP:

- config sweep runner for thresholds, feature sets, entry cutoffs, or EOD exit assumptions,
- side-by-side run comparison table,
- feature-family ablation reports,
- multiple baseline models,
- richer visual diagnostics: residual plots, SHAP, prediction deciles, calibration-style charts,
- cached intermediate feature tables for faster notebook iteration,
- HTML or Markdown run report generated from artifacts,
- more detailed cost assumptions,
- simple risk filters such as max sector exposure or max cluster exposure,
- parallelized config sweeps,
- DuckDB or SQLite cache backend,
- unit tests for cache hit/miss behavior,
- notebook widgets for toggling features or backtest thresholds.

### Someday Maybe

These belong to later phases after the playground proves the core loop:

- full purged walk-forward cross-validation engine,
- out-of-fold stacking for multiple weak models,
- mother/meta model that learns which weak models to trust,
- multiple specialized weak models by horizon, feature family, or event filter,
- Optuna or automated hyperparameter optimization,
- Streamlit experiment dashboard,
- MLflow/W&B-style experiment tracking,
- live or paper-trading integration,
- broker/execution integration,
- real-time streaming inference,
- portfolio optimizer and capital allocation layer,
- factor/narrative exposure engine,
- online learning or model decay monitoring,
- automated model retirement rules,
- production data-quality monitoring.

---

## 16. Acceptance Criteria

The MVP is successful if:

- A user can edit a YAML config and rerun the notebook.
- The notebook runs top-to-bottom from a clean kernel.
- Sample data can be generated or loaded with documented schemas.
- The target is constructed from explicit `prediction_time`, `label_start_time`, and `label_end_time` rules.
- Disabled features are excluded from training.
- Every enabled feature has `family`, `type`, and `known_at` metadata.
- Enabled categorical features are passed correctly to CatBoost.
- Unknown enabled features fail config validation.
- Lookback features without a lookback fail config validation.
- A baseline model is trained and compared against CatBoost.
- A CatBoost model is trained successfully.
- Predictions are generated with historical validity metadata.
- A simple backtest runs with explicit intraday entry and EOD exit timing.
- No backtest trade remains open overnight.
- Backtest artifacts are saved: trades, equity curve, and metrics.
- Prediction and backtest caches can be written and reused on rerun.
- Cache keys are written to `cache_keys.json` and referenced by `manifest.json`.
- Force-rerun flags can bypass stale or unwanted cache hits.
- Purge/embargo settings are accepted and split diagnostics are displayed.
- Metrics are displayed, including at least one sliced metric view by regime, sector, cluster size, or prediction decile.
- Artifacts are saved, including `manifest.json`.
- The run can be reproduced from the saved config snapshot and manifest.
- A single-command automation path can rerun the config outside the notebook.

---

## 17. Best Technical Stack

### Recommended MVP Stack

```text
Python
Pandas
CatBoost
scikit-learn
PyYAML
Matplotlib
Jupyter Notebook
```

Optional:

```text
Polars
DuckDB
Plotly
Seaborn
SHAP
Streamlit
```

The repo should include either `requirements.txt` or `pyproject.toml` so the notebook environment is reproducible.

### Recommended Later Frontend

For the first web-like experience, use **Streamlit**.

Streamlit would let you quickly build:

- config editor,
- feature toggles,
- train button,
- results dashboard,
- metrics charts,
- artifact browser.

But do not start there.

Start with the notebook.

---

## 18. Development Phases

### Phase 0 — Data Contract and Sample Data

Define sample schemas, target construction, feature metadata rules, and deterministic sample data generation.

### Phase 1 — Notebook Proof of Concept

Build the end-to-end flow in notebook form, including the simple backtest and file-based prediction/backtest cache.

### Phase 2 — Extract Logic Into Python Modules

Move repeated logic into `src/`, including the cache manager, pipeline runner, and backtest cache.

### Phase 3 — Add CLI / Automation Runner

Example:

```bash
python scripts/run_experiment.py --config configs/analyst_reaction_demo.yaml
```

The CLI should reuse the same pipeline as the notebook and respect cache force flags.

### Phase 4 — Add Config Sweeps and Cache-Aware Comparisons

Run multiple thresholds, feature sets, entry cutoffs, EOD exit assumptions, or other backtest rules while reusing unchanged upstream artifacts.

Example:

```bash
python scripts/run_config_sweep.py --config-dir configs/sweeps/
```

### Phase 5 — Add Streamlit UI

Allow interactive feature toggling, cache-aware reruns, and artifact browsing.

### Phase 6 — Add Walk-Forward Model Cache

Train and cache historically valid weak models with out-of-sample prediction metadata.

### Phase 7 — Add Mother Model

Use cached predictions as features for a higher-level CatBoost ensemble.

---

## 19. Key Design Principle

The config should not be treated as a minor settings file.

It should be treated as a model recipe.

Every trained model should save:

```text
manifest
config snapshot
enabled features
feature families
target definition
prediction_time / label_start_time / label_end_time rules
training window
validation window
purge and embargo settings
CatBoost parameters
baseline metrics
model metrics
backtest metrics
slice metrics
data version
feature importance
predictions
trades
equity curve
cache keys
```

That allows every result to be traced back to the exact choices that produced it.

---

## 20. Main Risk

The biggest risk is accidentally creating leakage.

The system must repeatedly enforce this rule:

> Would this feature have been known at the time of prediction?

If not, it should not be available to the model.

Specific leakage risks to guard against:

- features computed with future prices or full-day data before the decision time,
- follow-through features computed after an analyst event but used as if they were known at `event_time`,
- overlapping label windows between train and validation rows,
- cached predictions that are actually in-sample,
- backtest-derived performance features that are not lagged,
- analyst or regime statistics computed using future observations.

A second major risk is mistaking clustered correlated signals for independent opportunities. The MVP should expose cluster fields and sliced metrics early so this problem is visible even before sophisticated portfolio logic exists.

---

## 21. Final Recommendation

Build this as:

```text
Jupyter notebook demo + reusable Python modules
```

Then later add:

```text
cache-aware CLI runner + config sweeps + Streamlit frontend
```

This gives you the fastest path to something you can play with while avoiding the complexity of a full web app too early.

The notebook should be the demonstration layer.

The Python package should be the real system.