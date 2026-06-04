---
possibly_derived_from:
  - source: "_0/prd_config_driven_catboost_playground.md"
    relationship: "Primary project PRD/root specification; most core docs in _1 appear to be structured expansions or extractions from this PRD."
  - source: "Local CatBoost research corpus cross-referenced before PRD expansion: /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/catboost_ensemble_market_intelligence_article.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/adaptive_market_intelligence_longform_v2.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost_features/suggested_features.md; /Users/luketych/_/Dev/Et/rebirth/catboost/jupyter--catboost/; /Users/luketych/_/Dev/Et/rebirth/catboost/rrr--catboost_ensemble_architecture-meta_labeling-purged_cross_validation/index.md"
    relationship: "Likely indirect influence through the PRD and prior Pi session: mother/meta CatBoost models, weak model ensembles, predictions as features, walk-forward/OOS prediction caches, purging and embargo, feature families, event clustering, leakage prevention, backtesting feedback, and model decay/retirement concepts."
  - source: "Pi/assistant-generated project documentation sessions in May 2026"
    relationship: "Docs were created or updated through Pi coding-agent conversations from the PRD and user prompts; this is synthesized project documentation rather than a copied public source."
  - source: "PRD YAML config design and validation requirements"
    relationship: "Derived from PRD config example/schema/validation rules; updated for intraday/EOD fields, cache flags, and follow-through configuration fields."
  - source: "Subsequent user design decisions in project sessions"
    relationship: "Includes intraday-only holding, exit all positions by EOD, 5-minute bars, premarket data availability, cautious premarket execution with slippage/liquidity filters, the request for a data-sourcing guide, and follow-through/watchlist behavior where applicable."
  - source: "2026-05-09 follow-through confirmation discussion"
    relationship: "User scenario: do not trade immediately on an analyst upgrade; wait for market follow-through. Synthesized project assistant answer plus two comparison answers into a watchlist/state-machine design."
  - source: "User-provided CleanShot screenshot answers"
    relationship: "Screenshots supplied by the user framed the solution as (1) analyst model -> watchlist -> follow-through detector -> trade/no trade and (2) layered/state-machine architecture: event detection -> context evaluation -> follow-through confirmation -> execution/risk. Original screenshot paths recorded in socratic.md, but files were not present during provenance review."
  - source: "Provenance review of _1 markdown files"
    relationship: "No public URL, license notice, copyright header, author metadata, or explicit external attribution was found in these core markdown files; derivations are inferred from repo contents and Pi session history unless a Source note is present."
---

# Config Schema

The YAML config is the model recipe. It controls data, features, target construction, model parameters, backtest behavior, caching, and evaluation.

## Source note

The follow-through configuration additions in this document were added on 2026-05-09 from a design discussion about treating analyst upgrades as watchlist triggers and entering only after market confirmation. The discussion synthesized the project assistant's answer with two comparison answers that described a two-stage event system and a layered/state-machine architecture. See [`followthrough_confirmation.md`](followthrough_confirmation.md) for the full sourced design.

See the first example at [`../configs/analyst_reaction_demo.yaml`](../configs/analyst_reaction_demo.yaml).

## Top-level sections

```yaml
experiment:
target:
data:
split:
features:
event_filters:
catboost:
baseline:
backtest:
followthrough_model: # optional later extension
cache:
automation:
evaluation:
```

## `experiment`

| Field | Required | Description |
|---|---:|---|
| `name` | yes | Stable experiment name used in artifact paths. |
| `description` | no | Human-readable description. |
| `random_seed` | yes | Seed for reproducible sample data and model behavior. |

## `target`

| Field | Required | Description |
|---|---:|---|
| `name` | yes | Target identifier. |
| `type` | yes | Initially `regression`. |
| `prediction_time_column` | yes | Usually `event_time`. |
| `label_start_rule` | yes | Example: `next_available_intraday_bar_after_event`. |
| `label_end_rule` | yes | Example: `same_day_close`. |
| `horizon` | yes | Initially `intraday`. |
| `allow_overnight` | yes | Must be `false` for the MVP intent. |
| `latest_entry_time` | recommended | Last time a signal can enter and still exit by EOD. |

## `data`

| Field | Required | Description |
|---|---:|---|
| `events_path` | yes | Analyst event CSV. |
| `prices_path` | yes | Price CSV. |
| `regime_path` | yes | Market regime CSV. |

## `split`

| Field | Required | Description |
|---|---:|---|
| `method` | yes | Initially `walk_forward_simple`. |
| `train_window` | yes | `expanding` or later `rolling`. |
| `train_start` | yes | First train date. |
| `test_start` | yes | First test date. |
| `test_end` | yes | End of test period. |
| `purge_overlapping_labels` | yes | Whether to remove overlapping label windows. |
| `embargo_days` | yes | Safety buffer after validation/test windows. |

## `features`

Each feature key must map to metadata:

```yaml
feature_name:
  enabled: true
  family: event_sequence
  type: numeric
  known_at: event_time
  lookback: 24h
  availability_lag: 0s
  params:
    normalize_by_coverage: true
```

Required fields for enabled features:

| Field | Required | Description |
|---|---:|---|
| `enabled` | yes | Include/exclude feature. |
| `family` | yes | Analyst, technical, regime, etc. |
| `type` | yes | `numeric` or `categorical`. |
| `known_at` | yes | When this feature would have been known. |
| `lookback` | for lookback features | Window used by rolling/count features. |
| `availability_lag` | recommended | Delay before value is available. |
| `params` | optional | Feature-specific options. |

Follow-through features should make their timing explicit. For example:

```yaml
post_event_return_30m:
  enabled: true
  family: followthrough
  type: numeric
  known_at: confirmation_time
  lookback: 30m
  availability_lag: 0s
```

Do not mark post-event price/volume features as `known_at: event_time`.

## `event_filters`

Controls event clustering metadata.

| Field | Required | Description |
|---|---:|---|
| `cluster_window` | yes | Time window for clustering events. |
| `cluster_keys` | yes | Columns used for cluster grouping. |
| `compute_cluster_features` | yes | Whether to add cluster fields. |
| `live_filter_mode` | yes | Initially `none`; later can downweight/filter. |

## `catboost`

Passed to CatBoost trainer.

Common fields:

```yaml
iterations: 500
depth: 6
learning_rate: 0.05
loss_function: RMSE
verbose: false
```

## `baseline`

Defines simple comparison model.

```yaml
baseline:
  enabled: true
  method: train_target_mean
```

## `backtest`

Defines strategy conversion from predictions to trades.

Important fields:

```yaml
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
```

Follow-through-aware strategies can add nested watch and confirmation rules:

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

In this mode, the analyst event creates a candidate/watchlist item. The trade entry time is after `confirmation_time`, not immediately after `event_time`.

## `followthrough_model`

Optional later extension for model-based confirmation. The MVP can keep follow-through confirmation rule-based inside `backtest.followthrough`.

Example:

```yaml
followthrough_model:
  enabled: true
  model_type: catboost
  target: profitable_eod_trade_after_confirmation
  threshold: 0.75
```

A follow-through model must treat `confirmation_time` as its prediction time. It must not use post-confirmation data as features.

## `cache`

Controls incremental reruns.

```yaml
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
```

## `automation`

Controls non-notebook execution.

```yaml
automation:
  run_mode: single
  fail_fast: true
  write_intermediate_outputs: true
  allow_config_sweeps: false
```

## `evaluation`

Defines metrics and slices.

```yaml
evaluation:
  model_metrics: [rmse, mae, directional_accuracy, prediction_actual_correlation]
  backtest_metrics: [total_return, win_rate, average_trade_return, max_drawdown, sharpe_like, number_of_trades]
  slices: [market_regime, sector, cluster_size_bucket, prediction_decile]
```

## Minimum validation rules

The config loader should fail if:

- required top-level keys are missing,
- data paths do not exist,
- an enabled feature is not in the feature registry,
- enabled feature metadata is incomplete,
- target or backtest config allows overnight positions,
- follow-through configs use post-event data without defining `confirmation_time` semantics,
- split dates are not chronological,
- purge/embargo settings are negative,
- backtest costs or position sizes are negative,
- cache directory is not writable.
