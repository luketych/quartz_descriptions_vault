---
possibly_derived_from:
  - source: "_0/prd_config_driven_catboost_playground.md"
    relationship: "Primary project PRD/root specification; most core docs in _1 appear to be structured expansions or extractions from this PRD."
  - source: "Local CatBoost research corpus cross-referenced before PRD expansion: /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/catboost_ensemble_market_intelligence_article.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/adaptive_market_intelligence_longform_v2.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost_features/suggested_features.md; /Users/luketych/_/Dev/Et/rebirth/catboost/jupyter--catboost/; /Users/luketych/_/Dev/Et/rebirth/catboost/rrr--catboost_ensemble_architecture-meta_labeling-purged_cross_validation/index.md"
    relationship: "Likely indirect influence through the PRD and prior Pi session: mother/meta CatBoost models, weak model ensembles, predictions as features, walk-forward/OOS prediction caches, purging and embargo, feature families, event clustering, leakage prevention, backtesting feedback, and model decay/retirement concepts."
  - source: "Pi/assistant-generated project documentation sessions in May 2026"
    relationship: "Docs were created or updated through Pi coding-agent conversations from the PRD and user prompts; this is synthesized project documentation rather than a copied public source."
  - source: "PRD development phases/build order"
    relationship: "Derived from PRD phase plan and implementation sequence; updated with cache-aware CLI, sweeps, Streamlit, walk-forward cache, mother model, and follow-through implementation tasks."
  - source: "Subsequent user design decisions in project sessions"
    relationship: "Includes intraday-only holding, exit all positions by EOD, 5-minute bars, premarket data availability, cautious premarket execution with slippage/liquidity filters, the request for a data-sourcing guide, and follow-through/watchlist behavior where applicable."
  - source: "2026-05-09 follow-through confirmation discussion"
    relationship: "User scenario: do not trade immediately on an analyst upgrade; wait for market follow-through. Synthesized project assistant answer plus two comparison answers into a watchlist/state-machine design."
  - source: "User-provided CleanShot screenshot answers"
    relationship: "Screenshots supplied by the user framed the solution as (1) analyst model -> watchlist -> follow-through detector -> trade/no trade and (2) layered/state-machine architecture: event detection -> context evaluation -> follow-through confirmation -> execution/risk. Original screenshot paths recorded in socratic.md, but files were not present during provenance review."
  - source: "Provenance review of _1 markdown files"
    relationship: "No public URL, license notice, copyright header, author metadata, or explicit external attribution was found in these core markdown files; derivations are inferred from repo contents and Pi session history unless a Source note is present."
---

# Implementation Plan

This plan translates the PRD into a build order.

## Source note

The follow-through implementation additions in this document were added on 2026-05-09 from a design discussion about treating analyst upgrades as watchlist triggers and entering only after market confirmation. The discussion synthesized the project assistant's answer with two comparison answers that described a two-stage event system and a layered/state-machine architecture. See [`followthrough_confirmation.md`](followthrough_confirmation.md) for the full sourced design.

## Phase 0 — Data contract and sample data

Goal: make the project runnable without external data.

Tasks:

1. Create `configs/analyst_reaction_demo.yaml`.
2. Implement or stub `scripts/generate_sample_data.py`.
3. Generate:
   - `data/sample/analyst_events.csv`,
   - `data/sample/prices.csv`,
   - `data/sample/market_regime.csv`.
4. Validate schemas from `docs/data_contract.md`.

## Phase 1 — Notebook proof of concept

Goal: one notebook runs top-to-bottom.

Notebook sections:

1. Load config.
2. Show enabled features.
3. Build dataset with label windows.
4. Train baseline and CatBoost.
5. Show feature importance and diagnostics.
6. Generate predictions.
7. Run or load backtest.
8. Show metrics and artifacts.

## Phase 2 — Extract modules

Suggested modules:

```text
src/config_loader.py
src/config_validator.py
src/feature_registry.py
src/dataset_builder.py
src/target_builder.py
src/split_builder.py
src/leakage_validator.py
src/event_clusterer.py
src/followthrough_detector.py
src/train_catboost.py
src/baseline_model.py
src/predict.py
src/backtester.py
src/metrics.py
src/slice_analysis.py
src/pipeline_runner.py
src/cache_manager.py
src/backtest_cache.py
src/artifact_writer.py
```

Build order:

1. `config_loader.py`
2. `config_validator.py`
3. `target_builder.py`
4. `feature_registry.py`
5. `dataset_builder.py`
6. `split_builder.py`
7. `baseline_model.py`
8. `train_catboost.py`
9. `predict.py`
10. `followthrough_detector.py` if implementing candidate confirmation in modules rather than inside `backtester.py`
11. `backtester.py`
12. `metrics.py`
13. `slice_analysis.py`
14. `cache_manager.py`
15. `artifact_writer.py`
16. `pipeline_runner.py`

## Phase 3 — Cache-aware runner

Goal: run one config outside the notebook.

Command:

```bash
python scripts/run_experiment.py --config configs/analyst_reaction_demo.yaml
```

Runner stages:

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

## Phase 4 — Config sweeps

Goal: test multiple thresholds, feature sets, entry cutoffs, follow-through rules, confirmation windows, or EOD exit rules while reusing upstream cache artifacts.

Command:

```bash
python scripts/run_config_sweep.py --config-dir configs/sweeps/
```

## Phase 4.5 — Rule-based follow-through confirmation

Goal: support analyst events as candidate/watchlist triggers where trades require market confirmation.

Tasks:

1. Add `backtest.followthrough` config validation.
2. Add candidate-event state tracking.
3. Compute rule-based confirmation features only after they are observable.
4. Record `confirmation_time` and enter on the next tradable bar.
5. Save `candidate_events.csv` with `no_trade_reason` diagnostics.
6. Include follow-through config in the backtest cache key.

## Phase 5 — Streamlit UI

Goal: first web-like experience.

Features:

- config editor,
- feature toggles,
- train/backtest button,
- cache status,
- artifact browser,
- metrics charts.

## Phase 6 — Walk-forward weak-model cache

Goal: generate historically valid weak-model predictions.

Requirements:

- out-of-sample prediction cache,
- fold metadata,
- train window metadata,
- prediction validity flags.

## Phase 6.5 — Model-based follow-through detector

Goal: train a dedicated follow-through model or feature block using only information known at `confirmation_time`.

Potential features:

- post-event return over a completed window,
- relative volume over a completed window,
- VWAP hold/reclaim,
- relative strength vs sector/market,
- spread/liquidity checks.

## Phase 7 — Mother model

Goal: train a higher-level CatBoost model using cached weak-model predictions and context features.

Potential mother-model features:

- weak-model predictions,
- watch scores,
- follow-through scores,
- confidence,
- recent weak-model error,
- rolling Sharpe,
- regime,
- volatility,
- cluster size,
- sector exposure.
