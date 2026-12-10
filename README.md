# NullEdge

**Find out if you actually have an edge.** NullEdge is a paper-trading desk for US stocks and options that puts you in a live league table against four independent Claude AI investors, the S&P 500 and a set of simple strategies, all on the same money, the same days and after the same costs.

**[Open NullEdge in Claude →](https://claude.ai/artifact/NeHqXeidauvmKyBk7UcCDt)** · Paper trading only. Not investment advice.

| Board | Trades | Chart |
|---|---|---|
| ![Board on a phone](docs/screenshots/board-phone.png) | ![Trade history](docs/screenshots/trades-phone.png) | ![Chart with drawings](docs/screenshots/chart-phone.png) |

![Board on desktop](docs/screenshots/board-desktop.png)

## Before you start: connect Bigdata.com

NullEdge gets live prices, charts, news and the bots' research from the **Bigdata.com connector** in Claude. It isn't added automatically:

1. Sign in to [claude.ai](https://claude.ai).
2. Go to **Settings → Connectors**, find **Bigdata.com** and connect it.
3. Open **[NullEdge](https://claude.ai/artifact/NeHqXeidauvmKyBk7UcCDt)** and tap **Check connection** on the welcome card. Allow access when Claude asks.

Without it you can still log trades and type prices in by hand, but the chart, news and Claude bots won't have market data. Each person who opens the link gets their own private, empty board.

## Why it exists

Most paper trading happens in a vacuum: you see a profit or a loss but never whether doing something simpler would have done better. NullEdge answers that for every trade. Each one gets an S&P 500 twin and a set of counterfactual copies, and four Claude bots trade their own portfolios alongside you without ever seeing your trades.

## Key features

- **Log trades your way:** plain words ("SNDK 90 put expiring 11 Dec, paid 7.42, €20"), a screenshot from any broker (XTB, Trade Republic, IBKR...), or a form. You always confirm a preview first.
- **Four Claude investors:** Opus, Sonnet and Haiku invest long-term; Opus Short-term trades 0–7 day positions, 0DTE included. They research news, trends and earnings, trade only while the US market is open, and size €50–100 by conviction. Each has its own bankroll (default €500): open trades tie up cash, so a bot that's fully spent has to sell something before it can buy.
- **Fair comparison:** an S&P 500 twin for every trade, plus coin flip, cash, just own the stock, straddle, do the opposite, fade the move and fixed exits. Write your own rules in words.
- **Board:** whether you are ahead of or behind the S&P at a glance, and a league ranked by average return per trade against each trade's S&P twin (or return %, net €, win rate, € won per € lost). Each lane shows a 90% luck range and only counts as skill after 30 trades. One tap saves the league as a share image (percentages only, no euro amounts).
- **Risk card before you save:** payoff chart, breakevens, the most you can lose (with a warning when a short leg is not covered), chance of profit, time decay per trading day, and an earnings warning when a report lands before expiry.
- **Chart:** daily candlesticks with SMA 20/50, trade markers, strike lines, and drawing tools (trend lines, horizontals, Fibonacci) saved per ticker.
- **Honest accounting:** Black-Scholes with a volatility smile, a trading-hours clock (nights and weekends count less), the USD interest rate and a bigger move priced in before earnings; slippage and fees, dividends, stock splits, settlement at the 4pm New York close, and real option prices you can type in from your broker. Non-US listings are refused rather than mispriced.
- **Review:** a plain-English explanation on every trade, a bot confidence scorecard, post-mortem tags and a one-tap weekly review, a journal of every bot decision (including passes), and a "logged late" mark on trades entered more than 2 hours after their price.
- **News:** headlines for any ticker or day, "why did it move?" explanations, and an earnings and economic calendar.

Full feature list and comparison with similar services: [docs/FEATURES.txt](docs/FEATURES.txt).

## Tech stack

- **One self-contained HTML file** (`index.html`): vanilla JavaScript, no framework, no build step, no backend.
- **Runs as a Claude artifact**, using Claude's platform for storage (one private JSON document per user), AI calls (trade parsing, screenshot reading, the bots, explanations) and connectors.
- **Market data:** the [Bigdata.com](https://bigdata.com) connector (prices, news, calendars, dividends).
- **Charts:** [TradingView Lightweight Charts](https://github.com/tradingview/lightweight-charts) v4.2.3 (Apache-2.0), bundled inline; the portfolio chart is hand-drawn SVG.
- **Tests:** a Node script covering pricing, strategies, rules, market hours, settlement, benchmarks and expiries.

## Running it

**In Claude (full app):** connect Bigdata.com first (see [Before you start](#before-you-start-connect-bigdatacom)), then open **[NullEdge on Claude](https://claude.ai/artifact/NeHqXeidauvmKyBk7UcCDt)** on the web, desktop or the iPhone/Android app. You need a Claude account; AI features run on your own Claude usage.

**Locally (UI only):**

```bash
git clone https://github.com/VedantParashar/NullEdge.git
cd NullEdge
python3 -m http.server 8000   # then open http://localhost:8000
```

Outside Claude, the AI features and live prices are unavailable, but you can fill in trades by hand, type prices, and import `docs/sample-data.json` under More → Your data to explore the interface.

**Tests:**

```bash
node tests/logic.test.js
```

## Project layout

```
index.html              the whole app: markup, styles, logic
CLAUDE.md               design system and working rules for changes
docs/FEATURES.txt       full feature list and competitive comparison
docs/sample-data.json   sample trades and prices to import
docs/screenshots/       images used in this README
tests/logic.test.js     logic tests (Node)
```

## Known limits

- Option values are model estimates unless you type a real price; there is no live options feed.
- Charts use daily candles; no intraday data.
- The bots act when you tap "Run the Claude investors", not in the background.
- One EUR/USD rate is used per trade; currency moves are ignored.
- Chance of profit is the risk-neutral figure implied by option prices, not a forecast.
- Margin for short options is Reg-T style, with no offset for long legs.
