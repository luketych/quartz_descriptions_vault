---
possibly_derived_from:
  - source: "_0/prd_config_driven_catboost_playground.md"
    relationship: "Primary project PRD/root specification; most core docs in _1 appear to be structured expansions or extractions from this PRD."
  - source: "Local CatBoost research corpus cross-referenced before PRD expansion: /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/catboost_ensemble_market_intelligence_article.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost-identify_key_pieces-create_cards/adaptive_market_intelligence_longform_v2.md; /Users/luketych/_/Dev/Et/rebirth/catboost/catboost_features/suggested_features.md; /Users/luketych/_/Dev/Et/rebirth/catboost/jupyter--catboost/; /Users/luketych/_/Dev/Et/rebirth/catboost/rrr--catboost_ensemble_architecture-meta_labeling-purged_cross_validation/index.md"
    relationship: "Likely indirect influence through the PRD and prior Pi session: mother/meta CatBoost models, weak model ensembles, predictions as features, walk-forward/OOS prediction caches, purging and embargo, feature families, event clustering, leakage prevention, backtesting feedback, and model decay/retirement concepts."
  - source: "Pi/assistant-generated project documentation sessions in May 2026"
    relationship: "Docs were created or updated through Pi coding-agent conversations from the PRD and user prompts; this is synthesized project documentation rather than a copied public source."
  - source: "User request for data sourcing documentation"
    relationship: "Created after the user asked for a markdown file explaining what data to find/scrape; based on PRD data needs for analyst events, intraday OHLCV, market regime/context, ticker metadata, corporate actions, earnings, options, and news/sentiment."
  - source: "Subsequent user design decisions in project sessions"
    relationship: "Includes intraday-only holding, exit all positions by EOD, 5-minute bars, premarket data availability, cautious premarket execution with slippage/liquidity filters, the request for a data-sourcing guide, and follow-through/watchlist behavior where applicable."
  - source: "2026-05-09 follow-through confirmation discussion"
    relationship: "User scenario: do not trade immediately on an analyst upgrade; wait for market follow-through. Synthesized project assistant answer plus two comparison answers into a watchlist/state-machine design."
  - source: "User-provided CleanShot screenshot answers"
    relationship: "Screenshots supplied by the user framed the solution as (1) analyst model -> watchlist -> follow-through detector -> trade/no trade and (2) layered/state-machine architecture: event detection -> context evaluation -> follow-through confirmation -> execution/risk. Original screenshot paths recorded in socratic.md, but files were not present during provenance review."
  - source: "Provenance review of _1 markdown files"
    relationship: "No public URL, license notice, copyright header, author metadata, or explicit external attribution was found in these core markdown files; derivations are inferred from repo contents and Pi session history unless a Source note is present."
---

# Data Sourcing Guide

This document explains what data we need to find, buy, export, or scrape for the intraday CatBoost analyst-reaction playground.

The current modeling intent is:

> Analyst event occurs → model predicts intraday reaction → enter after the event → exit all positions by end-of-day. No overnight holds.

That means the most important data requirement is **timestamp correctness**.

## Source note

The follow-through data notes in this document were added on 2026-05-09 from a design discussion about waiting for market follow-through before trading analyst upgrades. The discussion synthesized the project assistant's answer with two comparison answers that described a two-stage watchlist/follow-through system and a layered/state-machine architecture. See [`followthrough_confirmation.md`](followthrough_confirmation.md) for the full sourced design.

---

## 1. Absolutely Required for MVP

### A. Analyst Recommendation Events

We need historical analyst upgrade/downgrade/reiteration events with timestamps.

Target file:

```text
data/sample/analyst_events.csv
```

Minimum columns:

| Column | Why Needed |
|---|---|
| `event_id` | Stable unique ID for joining, tracing, and backtests. |
| `event_time` | The time the market could have known the analyst event. Critical for no-leakage modeling. |
| `ticker` | Security being rated. |
| `sector` | Used for slicing, clustering, and regime/context analysis. |
| `analyst_name` | CatBoost categorical feature; analyst-specific influence may matter. |
| `analyst_firm` | Firm reputation/influence may matter. |
| `rating_action` | Upgrade, downgrade, initiation, reiteration, target raise, target cut, etc. |
| `previous_rating` | Needed to quantify magnitude/direction of change. |
| `new_rating` | Needed to quantify magnitude/direction of change. |
| `price_target_before` | Optional but useful for target-change features. |
| `price_target_after` | Optional but useful for target-change features. |
| `average_daily_dollar_volume` | Liquidity filter for backtest realism. |

Strongly recommended columns:

| Column | Why Useful |
|---|---|
| `published_at` | Original publication timestamp if available. |
| `received_at` | Timestamp from the feed/scrape system. Useful if publication timestamps are unreliable. |
| `source` | Benzinga, Yahoo, MarketWatch, broker feed, etc. |
| `headline` | Can later support text/sentiment features. |
| `url` | Traceability and de-duplication. |
| `rating_scale_raw` | Raw provider wording before normalization. |
| `price_target_currency` | Needed if non-USD names appear. |

Potential sources to investigate:

- Benzinga analyst ratings calendar/API,
- MarketBeat analyst ratings pages,
- TipRanks analyst ratings,
- Yahoo Finance analyst/recommendation pages,
- Finnhub analyst recommendations / price targets,
- Alpha Vantage analyst/earnings endpoints,
- Nasdaq analyst research pages,
- broker/exported datasets if available.

Key scraping concern:

> We need the timestamp when the event became publicly knowable, not merely the date it appears on a website.

If only dates are available, the data can still be used for a weaker demo, but intraday entry timing becomes approximate.

---

### B. Intraday OHLCV Price Bars

Because we only hold intraday and exit by EOD, we need intraday bars to enter after the event.

Target file:

```text
data/sample/prices.csv
```

Minimum columns:

| Column | Why Needed |
|---|---|
| `timestamp` | Intraday bar timestamp. |
| `ticker` | Join key. |
| `open` | Possible entry/exit approximation. |
| `high` | Future diagnostics and optional volatility features. |
| `low` | Future diagnostics and optional drawdown features. |
| `close` | Exit and mark-to-market price. |
| `volume` | Liquidity/volume features, including post-event follow-through confirmation. |

Recommended bar size:

```text
1-minute or 5-minute bars
```

Minimum viable approximation:

```text
15-minute bars
```

Daily bars are only acceptable if all sample events are generated as premarket and the strategy is simplified to:

```text
enter same-day open → exit same-day close
```

Potential sources to investigate:

- Polygon.io intraday aggregates,
- Alpaca market data,
- Nasdaq Data Link,
- Tiingo intraday,
- IEX Cloud if available,
- Interactive Brokers historical bars,
- yfinance for recent intraday only, limited history,
- Stooq or other free sources for daily-only fallback.

Important requirements:

- timestamps must be consistently timezone-handled,
- bars must cover market open through close,
- bars must be granular enough to detect follow-through windows such as 15m or 30m after an analyst event,
- missing bars should be detectable,
- prices should be adjusted or corporate actions should be handled separately.

---

### C. Market Regime / Market Context Data

Target file:

```text
data/sample/market_regime.csv
```

Minimum columns:

| Column | Why Needed |
|---|---|
| `date` | Join key to event/price rows. |
| `market_regime` | Context slice: bullish, sideways, fear, mania, etc. |
| `vix_regime` | Volatility context. |
| `spy_1d_return` | Broad market movement. |

Recommended raw inputs to create regime labels:

| Input | Why Useful |
|---|---|
| SPY OHLCV | Market trend and same-day context. |
| QQQ OHLCV | Growth/tech context. |
| VIX close/intraday | Volatility regime. |
| sector ETF returns | Sector-relative context. |
| realized volatility | Quantitative regime feature. |

Potential sources:

- Yahoo Finance / yfinance for SPY, QQQ, VIX daily data,
- Stooq daily market data,
- Polygon/Alpaca/Tiingo for intraday market context,
- CBOE VIX historical downloads.

For MVP, regime labels can be simple deterministic buckets, for example:

```text
VIX < 15 → low_vol
15 <= VIX < 25 → normal_vol
VIX >= 25 → high_vol
SPY above 20-day MA → bullish
SPY below 20-day MA → bearish
```

---

## 2. Strongly Recommended Data

These are not strictly required for the first run, but they will make the playground much more realistic.

### A. Ticker Master / Security Metadata

Target file could be:

```text
data/sample/ticker_metadata.csv
```

Useful columns:

| Column | Why Useful |
|---|---|
| `ticker` | Join key. |
| `company_name` | Human readability. |
| `sector` | Slicing and clustering. |
| `industry` | Finer grouping. |
| `exchange` | Market calendar and liquidity assumptions. |
| `market_cap_bucket` | Context feature. |
| `is_etf` | Avoid mixing ETFs and stocks unless intentional. |
| `active_from` / `active_to` | Survivorship-bias control later. |

Potential sources:

- Nasdaq symbol directory,
- Polygon reference tickers,
- Alpaca assets endpoint,
- yfinance ticker info,
- SEC company tickers JSON.

### B. Corporate Actions

Needed if price data is not already adjusted.

Useful columns:

```text
ticker
action_date
action_type
split_ratio
dividend_amount
```

Potential sources:

- Polygon corporate actions,
- Nasdaq corporate actions,
- yfinance actions,
- broker data exports.

### C. Earnings Calendar

Analyst events near earnings behave differently.

Useful columns:

```text
ticker
earnings_date
earnings_time_before_or_after_market
days_until_earnings
```

Potential sources:

- Nasdaq earnings calendar,
- Finnhub earnings calendar,
- Alpha Vantage earnings calendar,
- yfinance calendar where available.

---

## 3. Nice-to-Have / Later Data

### Analyst Metadata

Useful for analyst-quality features.

Columns:

```text
analyst_name
analyst_firm
sector_specialty
historical_accuracy_rank
historical_avg_post_event_return
coverage_count
```

Important leakage warning:

> Analyst accuracy metrics must be computed walk-forward using only past events available before `prediction_time`.

### Consensus / Coverage Data

Useful for surprise and crowding features.

Columns:

```text
ticker
date
coverage_count
consensus_rating
consensus_price_target
rating_dispersion
```

### Options / Volatility Data

Useful later for regime and positioning features.

Columns:

```text
ticker
timestamp_or_date
implied_volatility
iv_percentile
call_put_volume_ratio
options_skew
open_interest
```

Potential sources:

- ORATS,
- OptionMetrics,
- Polygon options,
- Tradier,
- CBOE where available.

### News / Sentiment Data

Useful later for rebroadcast and narrative features.

Columns:

```text
timestamp
ticker
headline
source
url
sentiment_score
is_rebroadcast
```

Potential sources:

- Benzinga news,
- Finnhub news,
- NewsAPI,
- GDELT,
- Nasdaq news pages,
- Yahoo Finance news pages.

---

## 4. Minimum Data for First Working Demo

If you want the smallest possible real/scraped dataset, prioritize:

```text
1. analyst_events.csv with event_time, ticker, analyst_name, analyst_firm, action, old/new rating
2. intraday prices.csv with timestamp, ticker, OHLCV
3. market_regime.csv with date, market_regime, SPY return or VIX bucket
```

Minimum date range:

```text
2–5 years if possible
```

Minimum universe:

```text
50–200 liquid US equities
```

Minimum event count:

```text
1,000+ analyst events is useful
5,000+ is much better
```

For a tiny proof-of-concept, fewer rows are acceptable, but results should be treated as demonstration only.

---

## 5. Data Quality Checklist

Before modeling, check:

- Are event timestamps present, not just dates?
- Are timestamps in a consistent timezone?
- Can every event be mapped to a valid intraday price bar after the event?
- Can every trade exit by same-day close?
- Are there duplicate analyst events from multiple scraped sources?
- Are ratings normalized across firms/providers?
- Are tickers mapped through symbol changes?
- Are prices adjusted for splits, or are corporate actions handled?
- Are missing bars detectable?
- Are illiquid names filtered out?
- Are events after `latest_entry_time` excluded or marked non-tradable?

---

## 6. Timestamp Rules

Use these conventions unless the implementation decides otherwise:

```text
market timezone: America/New_York
regular session open: 09:30
regular session close: 16:00
latest_entry_time default: 15:30
```

Event handling:

| Event Time | MVP Handling |
|---|---|
| Premarket | Enter at same-day open or first regular-session bar. |
| During session before `latest_entry_time` | Enter at next available intraday bar, or for follow-through strategies enter after confirmation. |
| During session after `latest_entry_time` | Skip or mark non-tradable. |
| After close | Skip for this intraday target, unless a separate next-day strategy is explicitly defined. |

---

## 7. Scraping Priorities

Suggested order:

1. Find a source for analyst events with timestamps.
2. Get intraday OHLCV for the same tickers and dates.
3. Add SPY/VIX/sector context.
4. Add ticker metadata and liquidity filters.
5. Add earnings calendar.
6. Add analyst metadata / consensus / options / news later.

The hardest part is likely analyst event timestamps. If a source only provides event dates, the first demo should either:

- restrict to premarket assumptions, or
- use synthetic timestamps, clearly marked as demo-only.

---

## 8. Output Files We Ultimately Want

Raw/source-like files:

```text
data/raw/analyst_events_raw.csv
data/raw/intraday_prices_raw.csv
data/raw/market_context_raw.csv
```

Cleaned files:

```text
data/sample/analyst_events.csv
data/sample/prices.csv
data/sample/market_regime.csv
```

Optional supporting files:

```text
data/sample/ticker_metadata.csv
data/sample/earnings_calendar.csv
data/sample/corporate_actions.csv
```

Each cleaned file should have a short data dictionary and source notes so future runs are reproducible.
