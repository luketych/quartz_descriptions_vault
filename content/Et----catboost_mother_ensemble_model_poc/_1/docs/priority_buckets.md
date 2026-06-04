---
possibly_derived_from:
  - source: "_0/prd_config_driven_catboost_playground.md"
    relationship: "Primary project PRD/root specification; most core docs in _1 appear to be structured expansions or extractions from this PRD."
  - source: "Local CatBoost research corpus cross-referenced before PRD expansion: /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/catboost_ensemble_market_intelligence_article.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/adaptive_market_intelligence_longform_v2.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost_features/suggested_features.md; /Users/luketych/_/Dev/Et/rebirth/catboost/jupyter--catboost/; /Users/luketych/_/Dev/Et/rebirth/catboost/rrr--catboost_ensemble_architecture-meta_labeling-purged_cross_validation/index.md"
    relationship: "Likely indirect influence through the PRD and prior Pi session: mother/meta CatBoost models, weak model ensembles, predictions as features, walk-forward/OOS prediction caches, purging and embargo, feature families, event clustering, leakage prevention, backtesting feedback, and model decay/retirement concepts."
  - source: "Pi/assistant-generated project documentation sessions in May 2026"
    relationship: "Docs were created or updated through Pi coding-agent conversations from the PRD and user prompts; this is synthesized project documentation rather than a copied public source."
  - source: "PRD priority buckets"
    relationship: "Derived from PRD sections separating absolutely necessary MVP items, nice-to-haves, and someday-maybe future work; updated with intraday/EOD and follow-through items."
  - source: "Subsequent user design decisions in project sessions"
    relationship: "Includes intraday-only holding, exit all positions by EOD, 5-minute bars, premarket data availability, cautious premarket execution with slippage/liquidity filters, the request for a data-sourcing guide, and follow-through/watchlist behavior where applicable."
  - source: "2026-05-09 follow-through confirmation discussion"
    relationship: "User scenario: do not trade immediately on an analyst upgrade; wait for market follow-through. Synthesized project assistant answer plus two comparison answers into a watchlist/state-machine design."
  - source: "User-provided CleanShot screenshot answers"
    relationship: "Screenshots supplied by the user framed the solution as (1) analyst model -> watchlist -> follow-through detector -> trade/no trade and (2) layered/state-machine architecture: event detection -> context evaluation -> follow-through confirmation -> execution/risk. Original screenshot paths recorded in socratic.md, but files were not present during provenance review."
  - source: "Provenance review of _1 markdown files"
    relationship: "No public URL, license notice, copyright header, author metadata, or explicit external attribution was found in these core markdown files; derivations are inferred from repo contents and Pi session history unless a Source note is present."
---

# Priority Buckets

This prioritization prevents the playground from becoming a full production trading platform too early.

## Source note

The follow-through priority additions in this document were added on 2026-05-09 from a design discussion about treating analyst upgrades as watchlist triggers and entering only after market confirmation. The discussion synthesized the project assistant's answer with two comparison answers that described a two-stage event system and a layered/state-machine architecture. See [`followthrough_confirmation.md`](followthrough_confirmation.md) for the full sourced design.

## Absolutely Necessary for MVP

Required for the first successful version:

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

## Nice to Have

Useful soon, but not blockers:

- config sweep runner for thresholds, feature sets, entry cutoffs, or EOD exit assumptions,
- side-by-side run comparison table,
- feature-family ablation reports,
- multiple baseline models,
- richer visual diagnostics: residual plots, SHAP, prediction deciles, calibration-style charts,
- cached intermediate feature tables for faster notebook iteration,
- HTML or Markdown run report generated from artifacts,
- more detailed cost assumptions,
- simple risk filters such as max sector exposure or max cluster exposure,
- rule-based follow-through confirmation strategy where analyst events create candidates and trades require confirmation,
- `candidate_events.csv` output with `confirmation_time` and `no_trade_reason`,
- parallelized config sweeps,
- DuckDB or SQLite cache backend,
- unit tests for cache hit/miss behavior,
- notebook widgets for toggling features or backtest thresholds.

## Someday Maybe

Later phases after the playground proves the core loop:

- full purged walk-forward cross-validation engine,
- out-of-fold stacking for multiple weak models,
- mother/meta model that learns which weak models to trust,
- model-based follow-through detector trained on confirmed setups,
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
