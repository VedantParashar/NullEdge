# NullEdge

**Find out if you actually have an edge.** NullEdge is a paper-trading desk for US stocks and options that puts you in a live league table against four independent Claude AI investors, the S&P 500 and a set of simple strategies, all on the same money, the same days and after the same costs.

**[Open NullEdge in Claude →](https://claude.ai/artifact/NeHqXeidauvmKyBk7UcCDt)** · Paper trading only. Not investment advice.

Built by Vedant Parashar, AI-assisted with Claude ([how it was built](#how-it-was-built)).

| Board | Trade card | Trades | Chart |
|---|---|---|---|
| ![Board on a phone](docs/screenshots/board-phone.png) | ![Open option trade with payoff chart](docs/screenshots/trade-card-phone.png) | ![Trade history](docs/screenshots/trades-phone.png) | ![Chart with drawings](docs/screenshots/chart-phone.png) |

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

## How it was built

I built NullEdge with Claude as an AI pair programmer, which is why the commits are authored by Claude. Claude wrote most of the code. My part:

- **The idea.** I was learning options by paper trading on XTB, which has no options paper account, and wanted to know whether my trades beat simply buying the S&P 500, or beat an AI making its own picks.
- **Product and feature decisions.** What to build and in what order: four Claude bots with independent portfolios, a separate short-term bot, an S&P twin for every trade, a fixed bankroll per bot, logging trades from plain text or a broker screenshot, and onboarding for the market-data connector.
- **Design decisions.** The direction (a calm, dark fintech style), what goes on the first screen, and what to cut. I reviewed every version on phone and desktop and asked for changes.
- **Testing.** I used it with my own trades, reported what was wrong or unclear, and asked for research into similar apps and for independent reviews before each round of changes.

## Engineering highlights

- **Options pricing:** Black-Scholes with the USD interest rate, a volatility smile, volatility implied from each entry price, a bigger expected move before earnings, and a trading-hours clock (a session counts 0.75 of a day, each night 0.25).
- **Fair scoring:** each trade is compared with the same money in the S&P 500 over the same period; lanes are ranked by average excess return per trade, with a seeded bootstrap 90% range and no "skill" verdict before 30 trades.
- **Market-time correctness:** NYSE hours, holidays and early closes; expiry and settlement in New York time whatever the user's time zone; tests run in six time zones.
- **Data integrity:** bots trade only on same-session prices, late-logged trades are marked, non-USD listings are refused, and data migrations are tested to leave existing values unchanged.
- **Constraints:** one HTML file with no build step, running inside Claude, with adaptive pruning to keep each user's saved data under the platform's 256 KB limit.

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
for tz in Europe/Berlin America/New_York Asia/Tokyo; do TZ=$tz node tests/logic.test.js; done   # time-zone checks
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
