---
possibly_derived_from:
  - source: "_0/prd_config_driven_catboost_playground.md"
    relationship: "Primary project PRD/root specification; most core docs in _1 appear to be structured expansions or extractions from this PRD."
  - source: "Local CatBoost research corpus cross-referenced before PRD expansion: /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/catboost_ensemble_market_intelligence_article.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/adaptive_market_intelligence_longform_v2.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost_features/suggested_features.md; /Users/luketych/_/Dev/Et/rebirth/catboost/jupyter--catboost/; /Users/luketych/_/Dev/Et/rebirth/catboost/rrr--catboost_ensemble_architecture-meta_labeling-purged_cross_validation/index.md"
    relationship: "Likely indirect influence through the PRD and prior Pi session: mother/meta CatBoost models, weak model ensembles, predictions as features, walk-forward/OOS prediction caches, purging and embargo, feature families, event clustering, leakage prevention, backtesting feedback, and model decay/retirement concepts."
  - source: "Pi/assistant-generated project documentation sessions in May 2026"
    relationship: "Docs were created or updated through Pi coding-agent conversations from the PRD and user prompts; this is synthesized project documentation rather than a copied public source."
  - source: "PRD artifact/manifest requirements"
    relationship: "Derived from PRD run artifact contract, manifest fields, predictions/trades/equity outputs, cache keys, and follow-through candidate-event artifacts."
  - source: "Subsequent user design decisions in project sessions"
    relationship: "Includes intraday-only holding, exit all positions by EOD, 5-minute bars, premarket data availability, cautious premarket execution with slippage/liquidity filters, the request for a data-sourcing guide, and follow-through/watchlist behavior where applicable."
  - source: "2026-05-09 follow-through confirmation discussion"
    relationship: "User scenario: do not trade immediately on an analyst upgrade; wait for market follow-through. Synthesized project assistant answer plus two comparison answers into a watchlist/state-machine design."
  - source: "User-provided CleanShot screenshot answers"
    relationship: "Screenshots supplied by the user framed the solution as (1) analyst model -> watchlist -> follow-through detector -> trade/no trade and (2) layered/state-machine architecture: event detection -> context evaluation -> follow-through confirmation -> execution/risk. Original screenshot paths recorded in socratic.md, but files were not present during provenance review."
  - source: "Provenance review of _1 markdown files"
    relationship: "No public URL, license notice, copyright header, author metadata, or explicit external attribution was found in these core markdown files; derivations are inferred from repo contents and Pi session history unless a Source note is present."
---

# Artifact Contract

## Source note

The follow-through artifact additions in this document were added on 2026-05-09 from a design discussion about treating analyst upgrades as watchlist triggers and entering only after market confirmation. The discussion synthesized the project assistant's answer with two comparison answers that described a two-stage event system and a layered/state-machine architecture. See [`followthrough_confirmation.md`](followthrough_confirmation.md) for the full sourced design.

Every experiment run should write a self-contained artifact folder.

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
  candidate_events.csv
  trades.csv
  equity_curve.csv
  cache_keys.json
```

## `manifest.json`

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
candidate_event_count
confirmed_candidate_count
no_trade_reason_counts
artifact_files
```

Recommended cache fields:

```text
dataset_cache_key
feature_cache_key
model_cache_key
prediction_cache_key
backtest_cache_key
cache_hits
```

## `config_snapshot.yaml`

Exact config used for the run. This should be saved after validation and normalization.

## `model.cbm`

CatBoost model artifact. Model caching may be disabled in the earliest MVP, but trained models should still be saved per run.

## `predictions.csv`

Minimum columns:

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

## `candidate_events.csv`

Required for follow-through-aware strategies and optional otherwise.

Minimum columns:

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

`candidate_events.csv` records both events that became trades and events that were rejected or never confirmed. `trades.csv` should contain only actual executed trades.

## `trades.csv`

Minimum columns:

```text
run_id
strategy_id
event_id
ticker
prediction_time
entry_time
exit_time
entry_price
exit_price
prediction
actual_return
trade_return
gross_pnl
net_pnl
position_size
transaction_cost
slippage_cost
market_regime
sector
cluster_id
cluster_size
confirmation_time
followthrough_score
```

## `equity_curve.csv`

Minimum columns:

```text
run_id
strategy_id
timestamp
equity
cash
positions_value
daily_pnl
drawdown
```

## Metrics files

### `model_metrics.json`

```text
rmse
mae
directional_accuracy
prediction_actual_correlation
```

### `baseline_metrics.json`

Same metric shape as `model_metrics.json` for comparison.

### `backtest_metrics.json`

```text
total_return
win_rate
average_trade_return
max_drawdown
sharpe_like
number_of_trades
average_intraday_holding_time
```

### `slice_metrics.csv`

Should contain metrics by at least one configured slice, such as:

```text
market_regime
sector
cluster_size_bucket
prediction_decile
no_trade_reason
confirmation_type
```

## `cache_keys.json`

Records cache keys and cache hit/miss status for the run.

The manifest should reference this file.
