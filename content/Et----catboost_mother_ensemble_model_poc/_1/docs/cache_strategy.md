---
possibly_derived_from:
  - source: "_0/prd_config_driven_catboost_playground.md"
    relationship: "Primary project PRD/root specification; most core docs in _1 appear to be structured expansions or extractions from this PRD."
  - source: "Local CatBoost research corpus cross-referenced before PRD expansion: /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/catboost_ensemble_market_intelligence_article.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/adaptive_market_intelligence_longform_v2.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost_features/suggested_features.md; /Users/luketych/_/Dev/Et/rebirth/catboost/jupyter--catboost/; /Users/luketych/_/Dev/Et/rebirth/catboost/rrr--catboost_ensemble_architecture-meta_labeling-purged_cross_validation/index.md"
    relationship: "Likely indirect influence through the PRD and prior Pi session: mother/meta CatBoost models, weak model ensembles, predictions as features, walk-forward/OOS prediction caches, purging and embargo, feature families, event clustering, leakage prevention, backtesting feedback, and model decay/retirement concepts."
  - source: "Pi/assistant-generated project documentation sessions in May 2026"
    relationship: "Docs were created or updated through Pi coding-agent conversations from the PRD and user prompts; this is synthesized project documentation rather than a copied public source."
  - source: "PRD pipeline/backtest cache sections"
    relationship: "Derived from PRD cache layers, deterministic cache keys, force flags, backtest cache invalidation, and follow-through cache concerns."
  - source: "Subsequent user design decisions in project sessions"
    relationship: "Includes intraday-only holding, exit all positions by EOD, 5-minute bars, premarket data availability, cautious premarket execution with slippage/liquidity filters, the request for a data-sourcing guide, and follow-through/watchlist behavior where applicable."
  - source: "2026-05-09 follow-through confirmation discussion"
    relationship: "User scenario: do not trade immediately on an analyst upgrade; wait for market follow-through. Synthesized project assistant answer plus two comparison answers into a watchlist/state-machine design."
  - source: "User-provided CleanShot screenshot answers"
    relationship: "Screenshots supplied by the user framed the solution as (1) analyst model -> watchlist -> follow-through detector -> trade/no trade and (2) layered/state-machine architecture: event detection -> context evaluation -> follow-through confirmation -> execution/risk. Original screenshot paths recorded in socratic.md, but files were not present during provenance review."
  - source: "Provenance review of _1 markdown files"
    relationship: "No public URL, license notice, copyright header, author metadata, or explicit external attribution was found in these core markdown files; derivations are inferred from repo contents and Pi session history unless a Source note is present."
---

# Cache Strategy

The playground should support incremental reruns. Editing a backtest threshold should not require rebuilding the dataset or retraining the model if upstream inputs are unchanged.

## Source note

The follow-through cache additions in this document were added on 2026-05-09 from a design discussion about waiting for market follow-through before trading analyst upgrades. The discussion synthesized the project assistant's answer with two comparison answers that described a two-stage watchlist/follow-through system and a layered/state-machine architecture. See [`followthrough_confirmation.md`](followthrough_confirmation.md) for the full sourced design.

## Cache directory

Initial file-based cache:

```text
artifacts/cache/
  datasets/
  features/
  models/
  predictions/
  backtests/
```

A later version can use DuckDB, SQLite, or an experiment tracking system.

## Cache layers

| Layer | Cached Artifact | Cache Key Should Include | Force Flag |
|---|---|---|---|
| Dataset | joined event/price/regime rows | data file hashes, target rules, split rules | `force_rebuild_dataset` |
| Features | feature matrix and categorical feature list | dataset cache key, enabled features, feature params | `force_recompute_features` |
| Model | trained CatBoost model | feature cache key, target, split, CatBoost params | `force_retrain_model` |
| Predictions | predictions with label metadata | model cache key, prediction rows, config hash | `force_regenerate_predictions` |
| Backtest | trades, candidate events, equity, metrics | prediction cache key, strategy/backtest config, follow-through rules | `force_rerun_backtest` |

## Config controls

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

Model caching can be disabled initially to avoid stale-model confusion, while prediction/backtest caching can still be useful.

## Cache key files

Every run folder should include:

```text
cache_keys.json
```

Example structure:

```json
{
  "dataset_cache_key": "...",
  "feature_cache_key": "...",
  "model_cache_key": "...",
  "prediction_cache_key": "...",
  "backtest_cache_key": "...",
  "cache_hits": {
    "dataset": true,
    "features": false,
    "model": false,
    "predictions": true,
    "backtest": false
  }
}
```

## Cache status display

The notebook and CLI should report:

```text
dataset: built or cache hit
features: built or cache hit
model: trained or cache hit
predictions: generated or cache hit
backtest: run or cache hit
```

## Deterministic hashing

Cache keys should be deterministic hashes of relevant inputs.

Suggested hash inputs:

- normalized config subset for that stage,
- data file path and content hash or mtime/size for MVP,
- code version or feature registry version,
- target definition,
- split definition,
- model parameters,
- backtest strategy parameters.

For MVP, file size + modified time may be acceptable. For stronger reproducibility, use content hashes.

## Invalidation rules

Dataset cache is stale if:

- raw data changes,
- target rules change,
- split rules change.

Feature cache is stale if:

- dataset cache key changes,
- enabled features change,
- feature params change,
- feature registry version changes.

Model cache is stale if:

- feature cache key changes,
- target changes,
- split changes,
- CatBoost params change.

Prediction cache is stale if:

- model cache key changes,
- prediction rows change,
- label metadata changes.

Backtest cache is stale if:

- prediction cache key changes,
- threshold changes,
- exit rule or latest-entry cutoff changes,
- follow-through confirmation rules change,
- confirmation window changes,
- cost assumptions change,
- risk filters change,
- position sizing changes.

## Safety rule

Cache convenience must never override time integrity. If there is uncertainty about whether cached predictions are historically valid, the cache should be ignored and predictions regenerated.
