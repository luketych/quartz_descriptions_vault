---
possibly_derived_from:
  - source: "_0/prd_config_driven_catboost_playground.md"
    relationship: "Primary project PRD/root specification; most core docs in _1 appear to be structured expansions or extractions from this PRD."
  - source: "Local CatBoost research corpus cross-referenced before PRD expansion: /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/catboost_ensemble_market_intelligence_article.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/adaptive_market_intelligence_longform_v2.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost_features/suggested_features.md; /Users/luketych/_/Dev/Et/rebirth/catboost/jupyter--catboost/; /Users/luketych/_/Dev/Et/rebirth/catboost/rrr--catboost_ensemble_architecture-meta_labeling-purged_cross_validation/index.md"
    relationship: "Likely indirect influence through the PRD and prior Pi session: mother/meta CatBoost models, weak model ensembles, predictions as features, walk-forward/OOS prediction caches, purging and embargo, feature families, event clustering, leakage prevention, backtesting feedback, and model decay/retirement concepts."
  - source: "Pi/assistant-generated project documentation sessions in May 2026"
    relationship: "Docs were created or updated through Pi coding-agent conversations from the PRD and user prompts; this is synthesized project documentation rather than a copied public source."
  - source: "PRD backtesting section"
    relationship: "Derived from PRD backtest design, automation, cache, metrics, trades/equity outputs, and updated for intraday/EOD-only trading plus follow-through-aware entries."
  - source: "Subsequent user design decisions in project sessions"
    relationship: "Includes intraday-only holding, exit all positions by EOD, 5-minute bars, premarket data availability, cautious premarket execution with slippage/liquidity filters, the request for a data-sourcing guide, and follow-through/watchlist behavior where applicable."
  - source: "2026-05-09 follow-through confirmation discussion"
    relationship: "User scenario: do not trade immediately on an analyst upgrade; wait for market follow-through. Synthesized project assistant answer plus two comparison answers into a watchlist/state-machine design."
  - source: "User-provided CleanShot screenshot answers"
    relationship: "Screenshots supplied by the user framed the solution as (1) analyst model -> watchlist -> follow-through detector -> trade/no trade and (2) layered/state-machine architecture: event detection -> context evaluation -> follow-through confirmation -> execution/risk. Original screenshot paths recorded in socratic.md, but files were not present during provenance review."
  - source: "Provenance review of _1 markdown files"
    relationship: "No public URL, license notice, copyright header, author metadata, or explicit external attribution was found in these core markdown files; derivations are inferred from repo contents and Pi session history unless a Source note is present."
---

# Backtesting Design

The MVP backtester should be intentionally simple. Its purpose is to show how model predictions become trades and how trades become metrics.

## Source note

The follow-through strategy additions in this document were added on 2026-05-09 from a design discussion about not trading immediately after analyst upgrades. The discussion synthesized the project assistant's answer with two comparison answers that emphasized a two-stage watchlist/follow-through system and a state-machine architecture. See [`followthrough_confirmation.md`](followthrough_confirmation.md) for the full sourced design.

It is not intended to be a production-grade execution simulator.

## Initial strategy

```text
If prediction > threshold and event is tradable before latest_entry_time:
    buy at next available intraday bar after the event
    exit at same-day close
    hold no overnight positions
```

Config shape:

```yaml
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
```

## Follow-through-aware strategy

Some strategies should not enter immediately after an analyst event. In those strategies, the event creates a candidate/watchlist item and the backtester waits for market follow-through before entering.

```text
If watch_score > threshold:
    add event to candidate watchlist
    monitor future intraday bars
    if follow-through confirmation appears before latest_entry_time:
        enter on next tradable bar after confirmation_time
        exit at same-day close
    else:
        record no_trade_reason = no_followthrough or confirmation_too_late
```

Example config shape:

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
```

For this strategy, a prediction or analyst upgrade is not itself the trade. The trade only exists after confirmation and execution filters pass.

## Trade timing

The backtest must use the same time semantics as the target builder:

```text
entry_time = label_start_time
exit_time = same-day label_end_time / market close
entry_price = label_start_price adjusted for slippage/costs
exit_price = label_end_price adjusted for slippage/costs
allow_overnight = false
```

For follow-through-aware strategies, the entry clock moves later:

```text
event_time = analyst event timestamp
confirmation_time = first time follow-through is observable
entry_time = next tradable bar after confirmation_time
exit_time = same-day close
```

This keeps training labels and backtest trades aligned and ensures all positions are flat by EOD.

## Candidate event output schema

Follow-through-aware backtests should save candidate events separately from actual trades.

`candidate_events.csv` should include:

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

Useful `no_trade_reason` values:

```text
watch_score_below_threshold
no_followthrough
confirmation_too_late
liquidity_failed
spread_too_wide
risk_filter_failed
market_context_failed
```

## Trade output schema

`trades.csv` should include:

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

## Equity curve schema

`equity_curve.csv` should include:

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

For the MVP, open positions can be simplified because all positions must be closed by EOD.

## Backtest metrics

`backtest_metrics.json` should include:

```text
total_return
win_rate
average_trade_return
max_drawdown
sharpe_like
number_of_trades
average_intraday_holding_time
exposure_by_cluster
exposure_by_sector
```

## Slice metrics

The backtester or metrics layer should be able to summarize performance by:

```text
market_regime
sector
analyst_firm
cluster_size_bucket
prediction_decile
volatility_bucket
```

At least one sliced metric table is required for MVP.

## Automation

The backtest should run from both notebook and CLI.

Initial command:

```bash
python scripts/run_experiment.py --config configs/analyst_reaction_demo.yaml
```

Future sweep command:

```bash
python scripts/run_config_sweep.py --config-dir configs/sweeps/
```

The automated runner should execute:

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

## Backtest cache

Backtest outputs should be cached when inputs are unchanged.

Backtest cache key should include:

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
followthrough_config_hash
confirmation_rules
input_data_version
```

Cache invalidation rule:

> If predictions, target labels, backtest config, follow-through confirmation rules, cost assumptions, position sizing, or risk filters change, the backtest cache is stale.

For MVP, use file-based storage under:

```text
artifacts/cache/backtests/
```

## Non-goals for MVP

Do not initially build:

- broker execution,
- complex intraday order-book simulation,
- complex portfolio optimization,
- shorting/margin logic,
- production slippage models,
- live trading.
