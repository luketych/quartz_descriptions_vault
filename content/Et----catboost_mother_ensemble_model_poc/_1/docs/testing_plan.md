---
possibly_derived_from:
  - source: "_0/prd_config_driven_catboost_playground.md"
    relationship: "Primary project PRD/root specification; most core docs in _1 appear to be structured expansions or extractions from this PRD."
  - source: "Local CatBoost research corpus cross-referenced before PRD expansion: /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/catboost_ensemble_market_intelligence_article.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/adaptive_market_intelligence_longform_v2.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost_features/suggested_features.md; /Users/luketych/_/Dev/Et/rebirth/catboost/jupyter--catboost/; /Users/luketych/_/Dev/Et/rebirth/catboost/rrr--catboost_ensemble_architecture-meta_labeling-purged_cross_validation/index.md"
    relationship: "Likely indirect influence through the PRD and prior Pi session: mother/meta CatBoost models, weak model ensembles, predictions as features, walk-forward/OOS prediction caches, purging and embargo, feature families, event clustering, leakage prevention, backtesting feedback, and model decay/retirement concepts."
  - source: "Pi/assistant-generated project documentation sessions in May 2026"
    relationship: "Docs were created or updated through Pi coding-agent conversations from the PRD and user prompts; this is synthesized project documentation rather than a copied public source."
  - source: "PRD acceptance criteria and validation requirements"
    relationship: "Derived from PRD validation/acceptance criteria; expanded into config, data contract, target, leakage, cache, backtest, artifact, notebook, CLI, and follow-through tests."
  - source: "Subsequent user design decisions in project sessions"
    relationship: "Includes intraday-only holding, exit all positions by EOD, 5-minute bars, premarket data availability, cautious premarket execution with slippage/liquidity filters, the request for a data-sourcing guide, and follow-through/watchlist behavior where applicable."
  - source: "2026-05-09 follow-through confirmation discussion"
    relationship: "User scenario: do not trade immediately on an analyst upgrade; wait for market follow-through. Synthesized project assistant answer plus two comparison answers into a watchlist/state-machine design."
  - source: "User-provided CleanShot screenshot answers"
    relationship: "Screenshots supplied by the user framed the solution as (1) analyst model -> watchlist -> follow-through detector -> trade/no trade and (2) layered/state-machine architecture: event detection -> context evaluation -> follow-through confirmation -> execution/risk. Original screenshot paths recorded in socratic.md, but files were not present during provenance review."
  - source: "Provenance review of _1 markdown files"
    relationship: "No public URL, license notice, copyright header, author metadata, or explicit external attribution was found in these core markdown files; derivations are inferred from repo contents and Pi session history unless a Source note is present."
---

# Testing Plan

The MVP should include lightweight tests that enforce the core contracts from the PRD.

## Source note

The follow-through test additions in this document were added on 2026-05-09 from a design discussion about waiting for market follow-through before trading analyst upgrades. The discussion synthesized the project assistant's answer with two comparison answers that described a two-stage watchlist/follow-through system and a layered/state-machine architecture. See [`followthrough_confirmation.md`](followthrough_confirmation.md) for the full sourced design.

## Config validation tests

- Missing required top-level key fails.
- Unknown enabled feature fails.
- Enabled feature without `known_at` fails.
- Enabled feature without `family` fails.
- Lookback feature without `lookback` fails.
- Negative `embargo_days` fails.
- Negative transaction costs fail.
- Target or backtest config with `allow_overnight: true` fails.
- Missing data path fails.
- Follow-through config without clear `confirmation_time` semantics fails once follow-through mode is enabled.
- Follow-through feature marked as `known_at: event_time` fails if it depends on post-event bars.

## Data contract tests

- Sample data generator creates all required files.
- `analyst_events.csv` has required columns.
- `prices.csv` has required columns.
- `market_regime.csv` has required columns.
- Timestamps parse successfully.
- Duplicate key rows are detected or handled.

## Target builder tests

- Every output row has `prediction_time`, `label_start_time`, `label_end_time`.
- Label start is after or equal to prediction time according to configured rule.
- Label end is after label start.
- Target equals expected return for a small fixture.
- Rows with missing needed prices are handled deterministically.

## Feature registry tests

- Disabled features are excluded.
- Enabled numeric features appear in feature matrix.
- Enabled categorical features appear in categorical feature list.
- Feature params are passed to feature functions.

## Split / leakage tests

- Train rows precede test rows in chronological split.
- Purge condition identifies overlapping label windows.
- Embargo removes rows within configured buffer.
- Split diagnostics report kept, purged, and embargoed counts.

## Model tests

- Baseline model trains and predicts.
- CatBoost model trains on sample data.
- Categorical features are passed to CatBoost.
- Model metrics file is written.
- Baseline metrics file is written.

## Prediction cache tests

- Predictions include required columns.
- `is_out_of_sample` column exists.
- Prediction cache key changes when model config changes.
- Prediction cache is reused when inputs are unchanged.
- Force flag bypasses prediction cache.

## Follow-through tests

- Analyst event above watch threshold creates a candidate event.
- Candidate event without confirmation creates no trade.
- Candidate event with confirmation before `latest_entry_time` creates a trade.
- Confirmation after `latest_entry_time` creates no trade with `no_trade_reason = confirmation_too_late`.
- Entry time is after or equal to `confirmation_time` and uses the next tradable bar.
- Follow-through features are not available at `event_time`.
- `candidate_events.csv` is written for follow-through-aware strategies.
- Candidate events include `watch_score`, `confirmation_time`, `followthrough_score`, and `no_trade_reason`.

## Backtest tests

- Prediction above threshold creates a trade.
- Prediction below threshold does not create a trade.
- Entry/exit times match label start/end times.
- Exit time is same trading day as entry time.
- No trade remains open overnight.
- Events after `latest_entry_time` are skipped or marked non-tradable.
- Transaction cost and slippage affect net returns.
- `trades.csv` is written.
- `equity_curve.csv` is written.
- `backtest_metrics.json` is written.

## Backtest cache tests

- Backtest cache key changes when threshold changes.
- Backtest cache key changes when cost assumptions change.
- Backtest cache key changes when follow-through rules or confirmation window changes.
- Backtest cache is reused when predictions and backtest config are unchanged.
- Force flag bypasses backtest cache.

## Artifact tests

- Run folder is created.
- `manifest.json` is written.
- `config_snapshot.yaml` is written.
- `cache_keys.json` is written.
- Manifest references expected artifact files.
- Follow-through-aware runs include `candidate_events.csv` in the manifest.

## Notebook smoke test

The notebook should run top-to-bottom from a clean kernel.

This can be automated later with `nbconvert` or a notebook test runner.
