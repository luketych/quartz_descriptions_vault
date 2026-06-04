---
id: "planning-index"
type: "index"
title: "Planning Index"
created_at: "2026-05-09"
updated_at: "2026-05-09"
source_docs:
  - "roadmap.md"
  - "priority_buckets.md"
  - "implementation_plan.md"
  - "architecture.md"
possibly_derived_from:
  - source: "_0/prd_config_driven_catboost_playground.md"
    relationship: "Primary project PRD/root specification; most core docs in _1 appear to be structured expansions or extractions from this PRD."
  - source: "Local CatBoost research corpus cross-referenced before PRD expansion: /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/catboost_ensemble_market_intelligence_article.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/adaptive_market_intelligence_longform_v2.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost_features/suggested_features.md; /Users/luketych/_/Dev/Et/rebirth/catboost/jupyter--catboost/; /Users/luketych/_/Dev/Et/rebirth/catboost/rrr--catboost_ensemble_architecture-meta_labeling-purged_cross_validation/index.md"
    relationship: "Likely indirect influence through the PRD and prior Pi session: mother/meta CatBoost models, weak model ensembles, predictions as features, walk-forward/OOS prediction caches, purging and embargo, feature families, event clustering, leakage prevention, backtesting feedback, and model decay/retirement concepts."
  - source: "Pi/assistant-generated project documentation sessions in May 2026"
    relationship: "Docs were created or updated through Pi coding-agent conversations from the PRD and user prompts; this is synthesized project documentation rather than a copied public source."
  - source: "Generated planning navigation index"
    relationship: "Generated from roadmap.md, priority_buckets.md, implementation_plan.md, and architecture.md to index phases, milestones, stories, and someday-maybe concepts."
  - source: "Planning-file generation session"
    relationship: "Created after the user requested phase, milestone, story, and someday-maybe markdown files with frontmatter and cross-references."
  - source: "2026-05-09 follow-through confirmation discussion"
    relationship: "User scenario: do not trade immediately on an analyst upgrade; wait for market follow-through. Synthesized project assistant answer plus two comparison answers into a watchlist/state-machine design."
  - source: "User-provided CleanShot screenshot answers"
    relationship: "Screenshots supplied by the user framed the solution as (1) analyst model -> watchlist -> follow-through detector -> trade/no trade and (2) layered/state-machine architecture: event detection -> context evaluation -> follow-through confirmation -> execution/risk. Original screenshot paths recorded in socratic.md, but files were not present during provenance review."
  - source: "Provenance review of _1 markdown files"
    relationship: "No public URL, license notice, copyright header, author metadata, or explicit external attribution was found in these core markdown files; derivations are inferred from repo contents and Pi session history unless a Source note is present."
---

# Planning Index

This index organizes the project by phases, milestones, stories, and someday-maybe concepts.

## Phases

- [Phase 0 — Data Contract and Sample Data](phases/phase-0-data-contract-and-sample-data.md)
- [Phase 1 — Notebook Proof of Concept](phases/phase-1-notebook-proof-of-concept.md)
- [Phase 2 — Python Modules](phases/phase-2-python-modules.md)
- [Phase 3 — CLI / Automation Runner](phases/phase-3-cli-cache-runner.md)
- [Phase 4 — Config Sweeps and Comparisons](phases/phase-4-config-sweeps-and-comparisons.md)
- [Phase 5 — Streamlit UI](phases/phase-5-streamlit-ui.md)
- [Phase 5.5 — Rule-Based Follow-Through Confirmation](phases/phase-5-5-rule-based-followthrough-confirmation.md)
- [Phase 6 — Walk-Forward Model Cache](phases/phase-6-walk-forward-model-cache.md)
- [Phase 6.5 — Model-Based Follow-Through Detector](phases/phase-6-5-model-based-followthrough-detector.md)
- [Phase 7 — Mother Model](phases/phase-7-mother-model.md)

## Milestones

- [M1 — Sample Data and Config Validate](milestones/m1-sample-data-and-config-validate.md)
- [M2 — Time-Safe Dataset and Target Builder](milestones/m2-time-safe-dataset-and-target-builder.md)
- [M3 — Feature Registry and Feature Matrix](milestones/m3-feature-registry-and-feature-matrix.md)
- [M4 — Notebook Trains Baseline and CatBoost](milestones/m4-notebook-trains-baseline-and-catboost.md)
- [M5 — Predictions, Backtest, and Artifacts](milestones/m5-predictions-backtest-and-artifacts.md)
- [M6 — Cache-Aware CLI Runner](milestones/m6-cache-aware-cli-runner.md)
- [M7 — Config Sweeps and Comparisons](milestones/m7-config-sweeps-and-comparisons.md)
- [M8 — Rule-Based Follow-Through Confirmation](milestones/m8-rule-based-followthrough-confirmation.md)
- [M9 — Streamlit Demo Dashboard](milestones/m9-streamlit-demo-dashboard.md)
- [M10 — Walk-Forward OOS Prediction Cache](milestones/m10-walk-forward-oos-prediction-cache.md)
- [M11 — Model-Based Follow-Through Detector](milestones/m11-model-based-followthrough-detector.md)
- [M12 — Mother Model Prototype](milestones/m12-mother-model-prototype.md)

## Stories

- [Editable Config and Validation](stories/essential/editable-config-and-validation.md) — essential
- [Deterministic Sample Data](stories/essential/deterministic-sample-data.md) — essential
- [Time-Safe Target and Label Windows](stories/essential/time-safe-target-label-windows.md) — essential
- [Feature Registry, Selection, and Metadata](stories/essential/feature-registry-selection-and-metadata.md) — essential
- [Split, Purge, and Embargo Diagnostics](stories/essential/split-purge-embargo-diagnostics.md) — essential
- [Train Baseline and CatBoost](stories/essential/train-baseline-and-catboost.md) — essential
- [Prediction Cache and Historical Validity](stories/essential/prediction-cache-and-historical-validity.md) — essential
- [Simple Intraday Backtest](stories/essential/simple-intraday-backtest.md) — essential
- [Backtest Outputs and Metrics](stories/essential/backtest-outputs-and-metrics.md) — essential
- [Sliced Metrics Analysis](stories/essential/sliced-metrics-analysis.md) — essential
- [Artifacts and Manifest](stories/essential/artifacts-and-manifest.md) — essential
- [Notebook Clean-Kernel Demo](stories/essential/notebook-clean-kernel-demo.md) — essential
- [Cache-Aware CLI Runner](stories/essential/cli-runner-cache-aware.md) — essential
- [Config Sweep Runner](stories/nice_to_have/config-sweep-runner.md) — nice_to_have
- [Side-by-Side Run Comparison](stories/nice_to_have/side-by-side-run-comparison.md) — nice_to_have
- [Feature-Family Ablation Reports](stories/nice_to_have/feature-family-ablation-reports.md) — nice_to_have
- [Multiple Baseline Models](stories/nice_to_have/multiple-baseline-models.md) — nice_to_have
- [Rich Visual Diagnostics](stories/nice_to_have/rich-visual-diagnostics.md) — nice_to_have
- [Cached Intermediate Feature Tables](stories/nice_to_have/cached-intermediate-feature-tables.md) — nice_to_have
- [HTML or Markdown Run Report](stories/nice_to_have/html-markdown-run-report.md) — nice_to_have
- [Detailed Costs and Risk Filters](stories/nice_to_have/detailed-cost-assumptions-and-risk-filters.md) — nice_to_have
- [Rule-Based Follow-Through Confirmation](stories/nice_to_have/rule-based-followthrough-confirmation.md) — nice_to_have
- [Parallel Config Sweeps](stories/nice_to_have/parallel-config-sweeps.md) — nice_to_have
- [DuckDB or SQLite Cache Backend](stories/nice_to_have/duckdb-sqlite-cache-backend.md) — nice_to_have
- [Cache Behavior Unit Tests](stories/nice_to_have/cache-behavior-unit-tests.md) — nice_to_have
- [Notebook Widgets](stories/nice_to_have/notebook-widgets.md) — nice_to_have
- [Lightweight Streamlit UI](stories/nice_to_have/lightweight-streamlit-ui.md) — nice_to_have
- [Full Purged Walk-Forward Cross-Validation](stories/someday_maybe/full-purged-walkforward-cv.md) — someday_maybe
- [Out-of-Fold Stacking](stories/someday_maybe/out-of-fold-stacking.md) — someday_maybe
- [Mother / Meta Model](stories/someday_maybe/mother-meta-model.md) — someday_maybe
- [Model-Based Follow-Through Detector](stories/someday_maybe/model-based-followthrough-detector.md) — someday_maybe
- [Specialized Weak Models](stories/someday_maybe/specialized-weak-models.md) — someday_maybe
- [Optuna Hyperparameter Optimization](stories/someday_maybe/optuna-hyperparameter-optimization.md) — someday_maybe
- [Full Streamlit Experiment Dashboard](stories/someday_maybe/full-streamlit-experiment-dashboard.md) — someday_maybe
- [MLflow or W&B Experiment Tracking](stories/someday_maybe/mlflow-wandb-experiment-tracking.md) — someday_maybe
- [Live or Paper Trading Integration](stories/someday_maybe/live-or-paper-trading-integration.md) — someday_maybe
- [Broker / Execution Integration](stories/someday_maybe/broker-execution-integration.md) — someday_maybe
- [Real-Time Streaming Inference](stories/someday_maybe/real-time-streaming-inference.md) — someday_maybe
- [Portfolio Optimizer and Capital Allocation](stories/someday_maybe/portfolio-optimizer-capital-allocation.md) — someday_maybe
- [Factor / Narrative Exposure Engine](stories/someday_maybe/factor-narrative-exposure-engine.md) — someday_maybe
- [Online Learning and Model Decay Monitoring](stories/someday_maybe/online-learning-model-decay-monitoring.md) — someday_maybe
- [Automated Model Retirement Rules](stories/someday_maybe/automated-model-retirement-rules.md) — someday_maybe
- [Production Data Quality Monitoring](stories/someday_maybe/production-data-quality-monitoring.md) — someday_maybe

## Someday-maybe concepts

- [Full Purged Walk-Forward Cross-Validation](someday_maybe/full-purged-walkforward-cv.md)
- [Out-of-Fold Stacking](someday_maybe/out-of-fold-stacking.md)
- [Mother / Meta Model](someday_maybe/mother-meta-model.md)
- [Model-Based Follow-Through Detector](someday_maybe/model-based-followthrough-detector.md)
- [Specialized Weak Models](someday_maybe/specialized-weak-models.md)
- [Optuna Hyperparameter Optimization](someday_maybe/optuna-hyperparameter-optimization.md)
- [Full Streamlit Experiment Dashboard](someday_maybe/full-streamlit-experiment-dashboard.md)
- [MLflow or W&B Experiment Tracking](someday_maybe/mlflow-wandb-experiment-tracking.md)
- [Live or Paper Trading Integration](someday_maybe/live-or-paper-trading-integration.md)
- [Broker / Execution Integration](someday_maybe/broker-execution-integration.md)
- [Real-Time Streaming Inference](someday_maybe/real-time-streaming-inference.md)
- [Portfolio Optimizer and Capital Allocation](someday_maybe/portfolio-optimizer-capital-allocation.md)
- [Factor / Narrative Exposure Engine](someday_maybe/factor-narrative-exposure-engine.md)
- [Online Learning and Model Decay Monitoring](someday_maybe/online-learning-model-decay-monitoring.md)
- [Automated Model Retirement Rules](someday_maybe/automated-model-retirement-rules.md)
- [Production Data Quality Monitoring](someday_maybe/production-data-quality-monitoring.md)
