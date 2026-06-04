---
possibly_derived_from:
  - source: "_0/prd_config_driven_catboost_playground.md"
    relationship: "Primary project PRD/root specification; most core docs in _1 appear to be structured expansions or extractions from this PRD."
  - source: "Local CatBoost research corpus cross-referenced before PRD expansion: /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/catboost_ensemble_market_intelligence_article.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/adaptive_market_intelligence_longform_v2.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost_features/suggested_features.md; /Users/luketych/_/Dev/Et/rebirth/catboost/jupyter--catboost/; /Users/luketych/_/Dev/Et/rebirth/catboost/rrr--catboost_ensemble_architecture-meta_labeling-purged_cross_validation/index.md"
    relationship: "Likely indirect influence through the PRD and prior Pi session: mother/meta CatBoost models, weak model ensembles, predictions as features, walk-forward/OOS prediction caches, purging and embargo, feature families, event clustering, leakage prevention, backtesting feedback, and model decay/retirement concepts."
  - source: "Pi/assistant-generated project documentation sessions in May 2026"
    relationship: "Docs were created or updated through Pi coding-agent conversations from the PRD and user prompts; this is synthesized project documentation rather than a copied public source."
  - source: "Generated README overview"
    relationship: "Derived from the PRD and the _1 docs structure; later updated to link data_sourcing.md, followthrough_confirmation.md, and planning docs."
  - source: "Subsequent user design decisions in project sessions"
    relationship: "Includes intraday-only holding, exit all positions by EOD, 5-minute bars, premarket data availability, cautious premarket execution with slippage/liquidity filters, the request for a data-sourcing guide, and follow-through/watchlist behavior where applicable."
  - source: "2026-05-09 follow-through confirmation discussion"
    relationship: "User scenario: do not trade immediately on an analyst upgrade; wait for market follow-through. Synthesized project assistant answer plus two comparison answers into a watchlist/state-machine design."
  - source: "User-provided CleanShot screenshot answers"
    relationship: "Screenshots supplied by the user framed the solution as (1) analyst model -> watchlist -> follow-through detector -> trade/no trade and (2) layered/state-machine architecture: event detection -> context evaluation -> follow-through confirmation -> execution/risk. Original screenshot paths recorded in socratic.md, but files were not present during provenance review."
  - source: "Provenance review of _1 markdown files"
    relationship: "No public URL, license notice, copyright header, author metadata, or explicit external attribution was found in these core markdown files; derivations are inferred from repo contents and Pi session history unless a Source note is present."
---

# Config-Driven CatBoost Model Playground

This repository describes and will implement a notebook-first playground for experimenting with CatBoost-based financial signal models.

The goal is not to build a live trading system yet. The goal is to make the core research loop tangible, reproducible, and time-safe:

```text
YAML Config
  → Feature Registry
  → Dataset + Target Builder
  → CatBoost + Baseline Models
  → Predictions / Watch Scores
  → Optional Candidate Watchlist + Follow-Through Confirmation
  → Backtest
  → Metrics + Artifacts + Cache
```

## What this project is trying to prove

A user should be able to edit a model recipe in YAML, rerun the notebook or runner, and inspect exactly what happened:

- which features were enabled,
- how the target was constructed,
- which rows were train/test/purged/embargoed,
- how CatBoost performed versus a baseline,
- what predictions were generated,
- what trades the backtest created,
- what metrics and artifacts were saved,
- which cached stages were reused.

## Key design rules

1. The config is a **model recipe**, not a minor settings file.
2. Every modeled row must carry `prediction_time`, `label_start_time`, and `label_end_time`.
3. Every feature must declare when it was known via `known_at` metadata.
4. Backtests must have explicit entry/exit timing and cost assumptions.
5. Analyst events can be treated as candidate/watchlist triggers rather than automatic trade entries.
6. Follow-through features must only be used after they are observable, usually at `confirmation_time`.
7. Cached predictions used later by a meta/mother model must be historically valid, not in-sample.
8. Each run must be reproducible from its config snapshot and `manifest.json`.

## Initial docs

- [`docs/data_sourcing.md`](docs/data_sourcing.md) — what data to find, buy, export, or scrape.
- [`docs/data_contract.md`](docs/data_contract.md) — sample CSV schemas and data rules.
- [`docs/target_definition.md`](docs/target_definition.md) — target construction and label windows.
- [`docs/config_schema.md`](docs/config_schema.md) — human-readable YAML config schema.
- [`docs/backtesting.md`](docs/backtesting.md) — backtest design, automation, and outputs.
- [`docs/followthrough_confirmation.md`](docs/followthrough_confirmation.md) — staged design where analyst events create watchlist candidates and trades require market follow-through.
- [`docs/cache_strategy.md`](docs/cache_strategy.md) — pipeline and backtest cache strategy.
- [`docs/leakage_prevention.md`](docs/leakage_prevention.md) — time-integrity rules.
- [`docs/artifacts.md`](docs/artifacts.md) — run artifact contract.
- [`docs/implementation_plan.md`](docs/implementation_plan.md) — build order.
- [`docs/roadmap.md`](docs/roadmap.md) — development phases.
- [`docs/priority_buckets.md`](docs/priority_buckets.md) — absolutely necessary, nice-to-have, someday-maybe.
- [`docs/planning_index.md`](docs/planning_index.md) — phase, milestone, story, and someday-maybe planning index.
- [`docs/testing_plan.md`](docs/testing_plan.md) — tests implied by the PRD.

## First config

- [`configs/analyst_reaction_demo.yaml`](configs/analyst_reaction_demo.yaml)

## Intended first commands

Eventually:

```bash
python scripts/generate_sample_data.py
jupyter lab notebooks/01_config_driven_catboost_demo.ipynb
python scripts/run_experiment.py --config configs/analyst_reaction_demo.yaml
```

The notebook should remain the demonstration layer. The Python package should become the reusable system.

## Follow-through confirmation note

The follow-through confirmation design was added on 2026-05-09 from a discussion of the scenario: "do not trade immediately on an analyst upgrade; wait for market follow-through." The full sourced design note is in [`docs/followthrough_confirmation.md`](docs/followthrough_confirmation.md).
