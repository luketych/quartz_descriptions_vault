---
possibly_derived_from:
  - source: "_0/prd_config_driven_catboost_playground.md"
    relationship: "Primary project PRD/root specification; most core docs in _1 appear to be structured expansions or extractions from this PRD."
  - source: "Local CatBoost research corpus cross-referenced before PRD expansion: /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/catboost_ensemble_market_intelligence_article.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/adaptive_market_intelligence_longform_v2.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost_features/suggested_features.md; /Users/luketych/_/Dev/Et/rebirth/catboost/jupyter--catboost/; /Users/luketych/_/Dev/Et/rebirth/catboost/rrr--catboost_ensemble_architecture-meta_labeling-purged_cross_validation/index.md"
    relationship: "Likely indirect influence through the PRD and prior Pi session: mother/meta CatBoost models, weak model ensembles, predictions as features, walk-forward/OOS prediction caches, purging and embargo, feature families, event clustering, leakage prevention, backtesting feedback, and model decay/retirement concepts."
  - source: "Pi/assistant-generated project documentation sessions in May 2026"
    relationship: "Docs were created or updated through Pi coding-agent conversations from the PRD and user prompts; this is synthesized project documentation rather than a copied public source."
  - source: "PRD development phases"
    relationship: "Derived from PRD roadmap/phases: data contract, notebook POC, Python modules, CLI/cache runner, config sweeps, Streamlit UI, walk-forward model cache, and mother model; updated with follow-through phases."
  - source: "Subsequent user design decisions in project sessions"
    relationship: "Includes intraday-only holding, exit all positions by EOD, 5-minute bars, premarket data availability, cautious premarket execution with slippage/liquidity filters, the request for a data-sourcing guide, and follow-through/watchlist behavior where applicable."
  - source: "2026-05-09 follow-through confirmation discussion"
    relationship: "User scenario: do not trade immediately on an analyst upgrade; wait for market follow-through. Synthesized project assistant answer plus two comparison answers into a watchlist/state-machine design."
  - source: "User-provided CleanShot screenshot answers"
    relationship: "Screenshots supplied by the user framed the solution as (1) analyst model -> watchlist -> follow-through detector -> trade/no trade and (2) layered/state-machine architecture: event detection -> context evaluation -> follow-through confirmation -> execution/risk. Original screenshot paths recorded in socratic.md, but files were not present during provenance review."
  - source: "Provenance review of _1 markdown files"
    relationship: "No public URL, license notice, copyright header, author metadata, or explicit external attribution was found in these core markdown files; derivations are inferred from repo contents and Pi session history unless a Source note is present."
---

# Roadmap

## Source note

The follow-through roadmap additions in this document were added on 2026-05-09 from a design discussion about waiting for market follow-through before trading analyst upgrades. The discussion synthesized the project assistant's answer with two comparison answers that described a two-stage watchlist/follow-through system and a layered/state-machine architecture. See [`followthrough_confirmation.md`](followthrough_confirmation.md) for the full sourced design.

## Phase 0 — Data Contract and Sample Data

Define sample schemas, target construction, feature metadata rules, and deterministic sample data generation.

Deliverables:

- sample CSV schemas,
- sample data generator,
- first YAML config,
- data validation checks.

## Phase 1 — Notebook Proof of Concept

Build the end-to-end flow in notebook form.

Deliverables:

- load config,
- build dataset,
- train baseline,
- train CatBoost,
- generate predictions,
- run simple backtest,
- show metrics,
- save artifacts.

## Phase 2 — Python Modules

Move notebook logic into reusable modules.

Deliverables:

- config loader/validator,
- feature registry,
- dataset builder,
- target builder,
- split builder,
- backtester,
- metrics,
- artifact writer,
- cache manager.

## Phase 3 — CLI / Automation Runner

Run one config outside the notebook.

Command:

```bash
python scripts/run_experiment.py --config configs/analyst_reaction_demo.yaml
```

Deliverables:

- same pipeline as notebook,
- cache-aware execution,
- run folder generation,
- manifest output.

## Phase 4 — Config Sweeps and Comparisons

Run many configs or backtest variants.

Examples:

- thresholds,
- entry cutoffs,
- feature sets,
- follow-through confirmation rules,
- confirmation windows,
- cost assumptions,
- simple risk filters.

## Phase 5 — Streamlit UI

Add a lightweight frontend after the notebook and CLI are stable.

Possible UI features:

- config editor,
- feature toggles,
- cache status,
- metrics dashboard,
- artifact browser.

## Phase 5.5 — Rule-Based Follow-Through Confirmation

Add the first follow-through-aware backtest mode.

Deliverables:

- candidate/watchlist event state,
- rule-based confirmation conditions,
- explicit `confirmation_time`,
- entry on the next tradable bar after confirmation,
- `candidate_events.csv`,
- `no_trade_reason` diagnostics.

## Phase 6 — Walk-Forward Model Cache

Train and cache historically valid weak models.

Deliverables:

- fold-aware prediction cache,
- out-of-sample prediction guarantees,
- train/test window metadata.

## Phase 6.5 — Model-Based Follow-Through Detector

Train a dedicated confirmation model or feature block using only data known at `confirmation_time`.

Deliverables:

- follow-through feature family,
- follow-through target definition,
- confirmation-time leakage checks,
- model-based `followthrough_score`.

## Phase 7 — Mother Model

Use cached weak-model predictions as features for a higher-level CatBoost ensemble.

Purpose:

```text
Learn which weak models to trust under which regimes and cluster contexts.
```

## Long-term vision

The system can evolve from a single CatBoost playground into an adaptive market-intelligence architecture:

```text
specialized weak models
  → cached historical predictions
  → follow-through confirmation
  → mother model
  → regime-aware backtests
  → lagged performance feedback
```
