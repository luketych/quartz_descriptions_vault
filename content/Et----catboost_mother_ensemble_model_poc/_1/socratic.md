---
possibly_derived_from:
  - source: "_0/prd_config_driven_catboost_playground.md"
    relationship: "Primary project PRD/root specification; most core docs in _1 appear to be structured expansions or extractions from this PRD."
  - source: "Local CatBoost research corpus cross-referenced before PRD expansion: /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/catboost_ensemble_market_intelligence_article.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/adaptive_market_intelligence_longform_v2.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost_features/suggested_features.md; /Users/luketych/_/Dev/Et/rebirth/catboost/jupyter--catboost/; /Users/luketych/_/Dev/Et/rebirth/catboost/rrr--catboost_ensemble_architecture-meta_labeling-purged_cross_validation/index.md"
    relationship: "Likely indirect influence through the PRD and prior Pi session: mother/meta CatBoost models, weak model ensembles, predictions as features, walk-forward/OOS prediction caches, purging and embargo, feature families, event clustering, leakage prevention, backtesting feedback, and model decay/retirement concepts."
  - source: "Pi/assistant-generated project documentation sessions in May 2026"
    relationship: "Docs were created or updated through Pi coding-agent conversations from the PRD and user prompts; this is synthesized project documentation rather than a copied public source."
  - source: "Direct Socratic implementation conversation with the user"
    relationship: "Records user answers and implementation decisions: 5-minute bars, premarket data/execution, stricter premarket liquidity/slippage handling, and follow-through logic."
  - source: "2026-05-09 follow-through confirmation discussion"
    relationship: "User scenario: do not trade immediately on an analyst upgrade; wait for market follow-through. Synthesized project assistant answer plus two comparison answers into a watchlist/state-machine design."
  - source: "User-provided CleanShot screenshot answers"
    relationship: "Screenshots supplied by the user framed the solution as (1) analyst model -> watchlist -> follow-through detector -> trade/no trade and (2) layered/state-machine architecture: event detection -> context evaluation -> follow-through confirmation -> execution/risk. Original screenshot paths recorded in socratic.md, but files were not present during provenance review."
  - source: "Provenance review of _1 markdown files"
    relationship: "No public URL, license notice, copyright header, author metadata, or explicit external attribution was found in these core markdown files; derivations are inferred from repo contents and Pi session history unless a Source note is present."
---

# Socratic Conversation Log

This file stores the questions and answers from our Socratic conversation about implementation details for the Config-Driven CatBoost Model Playground.

The goal is to clarify concrete implementation choices before coding.

---

## Q1 — Intraday Price Data Granularity

**Question:**

For the first implementation, what intraday bar size should we design around?

Options:

1. **1-minute bars** — best timing precision, more data volume.
2. **5-minute bars** — good compromise for analyst-event reactions.
3. **15-minute bars** — easier/smaller, but less precise.
4. **Daily bars with premarket-only assumption** — simplest demo, but does not really test intraday event timing.

**Answer:**

Use **5-minute bars** for the MVP. This is a good compromise between timing precision and data volume for analyst-event reactions.

---

## Q2 — Event Timing Assumptions

**Question:**

How should the MVP handle analyst events that occur outside regular market hours?

Options:

1. **Premarket events** enter at the first 5-minute bar after the open, usually 09:30/09:35.
2. **After-hours events** are skipped for the intraday MVP.
3. **After-hours events** are shifted to the next trading day's open.
4. Treat all non-regular-hours events as non-tradable until we add explicit premarket/after-hours support.

Recommended MVP default: premarket events enter at regular-session open; after-hours events are skipped.

**Answer:**

Use option 1 as the default: **premarket analyst events should be tradable at the first regular-session 5-minute bar after the open**.

Important addition: we expect to have **premarket price data**. For the MVP, premarket bars can be used as context/features, but the default trade entry should still occur at the regular-session open unless we explicitly decide to allow premarket execution.

---

## Q3 — Premarket Data Usage

**Question:**

Since we expect to have premarket price data, should the MVP use premarket bars only as features/context, or should it also allow trades to enter during premarket?

Options:

1. **Premarket as features only** — use premarket gap, volume, volatility, and reaction strength, but enter at regular-session open.
2. **Allow premarket execution** — if an event occurs at 7:00 AM, allow entry on the next available premarket 5-minute bar.
3. **Configurable** — default to regular-session entry, but support `allow_premarket_execution: true` later.

Recommended MVP default: option 1 or 3. Premarket execution adds liquidity/spread complexity.

**Answer:**

The MVP should allow **premarket execution**, but only with explicit liquidity and cost safeguards.

Implementation implications:

- Add config flag: `allow_premarket_execution: true`.
- Entry can occur on the next available 5-minute premarket bar after the event.
- Premarket trades require stricter liquidity filters.
- Premarket trades require higher slippage assumptions than regular-session trades.
- Backtest output should mark whether a trade entered during `premarket` or `regular` session.
- Metrics should be sliceable by session: premarket vs regular-session entries.

Key caution:

> Premarket fills are less reliable. The MVP should make premarket assumptions explicit rather than silently treating premarket like regular market hours.

---

## Q4 — Premarket Liquidity Filter

**Question:**

What minimum liquidity rule should allow a premarket trade to be entered?

Possible rules:

1. Minimum dollar volume in the current 5-minute bar.
2. Minimum cumulative premarket dollar volume up to entry time.
3. Minimum relative premarket volume versus typical regular-session volume.
4. Combination of all three.

Recommended MVP default: use a combination, but keep it simple:

```yaml
premarket_execution:
  min_entry_bar_dollar_volume: 250000
  min_cumulative_premarket_dollar_volume: 1000000
  max_slippage_bps: 50
```

**Answer:**

_pending_

---

## Q5 — Follow-Through Before Trading Analyst Upgrades

**Question:**

How should the system handle the scenario where an analyst upgrade is not enough to trigger a trade, and we only want to trade after market follow-through confirms the signal?

**Source note:**

Added on 2026-05-09 from the design discussion where the user asked this question, then provided two screenshots of additional answers. The final documentation synthesizes:

1. the project assistant's answer that proposed candidate signals and confirmation-time entries,
2. the first screenshot answer that described a two-stage event system: analyst model → watchlist → follow-through model,
3. the second screenshot answer that described a layered/state-machine architecture: event detection → context evaluation → follow-through confirmation → execution/risk.

The two screenshot inputs supplied by the user were:

```text
/Users/luketych/Library/Application Support/CleanShot/media/media_kMOIyn6Qoc/CleanShot 2026-05-09 at 14.50.49@2x.png
/Users/luketych/Library/Application Support/CleanShot/media/media_LmK1PLTW28/CleanShot 2026-05-09 at 14.51.49@2x.png
```

The full consolidated design is in [`docs/followthrough_confirmation.md`](docs/followthrough_confirmation.md).

**Answer:**

Treat the analyst upgrade as a **watchlist trigger**, not an automatic trade trigger.

Recommended state flow:

```text
EVENT_DETECTED
  ↓
CANDIDATE_SIGNAL
  ↓
WATCHLIST / WAITING_FOR_CONFIRMATION
  ↓
CONFIRMED_SETUP
  ↓
EXECUTION_CHECK
  ↓
TRADE_ENTERED or NO_TRADE
  ↓
EXIT_BY_EOD
```

Add `confirmation_time` as a first-class timing field. For follow-through-aware strategies, the trade entry is the next tradable bar after `confirmation_time`, not the next bar after `event_time`.

The simple MVP can implement this as rule-based backtest logic. Later versions can train a dedicated follow-through model or feed follow-through scores into the mother model.
