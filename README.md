# NullEdge

**Find out if you actually have an edge.** NullEdge is a paper-trading desk for US stocks and options that puts you in a live league table against four independent Claude AI investors, the S&P 500 and a set of simple strategies, all on the same money, the same days and after the same costs.

**[Open NullEdge in Claude →](https://claude.ai/artifact/NeHqXeidauvmKyBk7UcCDt)** · Paper trading only. Not investment advice.

Built by Vedant Parashar, AI-assisted with Claude ([how it was built](#how-it-was-built)).

| Board | Trade card | Trades | Chart |
|---|---|---|---|
| ![Board on a phone](docs/screenshots/board-phone.png) | ![Open option trade with payoff chart](docs/screenshots/trade-card-phone.png) | ![Trade history](docs/screenshots/trades-phone.png) | ![Chart with drawings](docs/screenshots/chart-phone.png) |

![Board on desktop](docs/screenshots/board-desktop.png)

## Before you start: market data

Logging trades works straight away. Live prices, the chart, news and the Claude bots need a market data source. There are two, and NullEdge uses whichever works (Settings: More → Prices → "Market data from"):

1. **Free, on your computer:** the small NullEdge data server in this repo, used through the Claude desktop app. No account, no API key, no credits. See [Free market data on your computer](#free-market-data-on-your-computer).
2. **Bigdata.com connector:** works everywhere, including the phone app. In claude.ai go to **Settings → Connectors** and connect **Bigdata.com**. New accounts get free credits; after that it is paid.

Then open **[NullEdge](https://claude.ai/artifact/NeHqXeidauvmKyBk7UcCDt)** and tap **Check connection** on the welcome card. Without either, you can still type prices in by hand. Each person who opens the link gets their own private, empty board.

## Free market data on your computer

`local-server/nulledge-data.mjs` is a single file with no dependencies. The Claude desktop app runs it on your computer, and NullEdge asks it for:

- **prices:** daily candles, dividends and splits (Yahoo Finance; when Yahoo refuses your connection, it switches to Nasdaq's quote pages for 30 minutes)
- **news:** headlines for a ticker or the market on any day (Google News and Yahoo Finance)
- **earnings:** upcoming earnings dates (Nasdaq's calendar)

**Setup (about 10 minutes):**

1. Install the [Claude desktop app](https://claude.ai/download) and [Node.js](https://nodejs.org) 18 or newer.
2. Download this repo (green **Code** button → **Download ZIP**, then unzip it), or `git clone` it.
3. In the Claude desktop app open **Settings → Developer → Edit Config**. That opens `claude_desktop_config.json`. Add this, with the real path to the file:

   ```json
   {
     "mcpServers": {
       "nulledge-data": {
         "command": "node",
         "args": ["/full/path/to/NullEdge/local-server/nulledge-data.mjs"]
       }
     }
   }
   ```

   On Windows the path looks like `"C:\\Users\\you\\Downloads\\NullEdge\\local-server\\nulledge-data.mjs"`. Keep the name `nulledge-data` exactly, since that is the name NullEdge looks for. If the file already has other servers, add this one inside the same `"mcpServers"` block.
4. Quit and reopen the Claude desktop app, open NullEdge in it, and tap **Check connection** (or **Refresh prices** under More). Allow the data server when Claude asks.

**Good to know:**

- It only works while NullEdge is open in the Claude desktop app on that computer, and Claude lets the page use it only right after you tap something. So NullEdge fetches everything a bot run needs (prices for about 60 stocks, their headlines and earnings dates) in one go the moment you tap **Run the Claude investors**. Prices it fetches are saved, so your phone shows them after they sync.
- The sources are public pages meant for personal use, not official APIs. Keep it personal and non-commercial, and expect a source to break now and then.
- For now Claude lets only an artifact's owner use a server on their own computer. Visitors to the shared NullEdge link need Bigdata.com; to use your own server, publish your own copy of `index.html` (ask Claude in the desktop app to publish it as an artifact).
- The server's data tools are marked read-only, so Claude runs them without asking each time.
- **Optional, Alpaca paper account (free, works outside the US):** sign up at alpaca.markets, open the Paper account and generate paper API keys. Add them to the `nulledge-data` entry in `claude_desktop_config.json` as `"env": { "ALPACA_API_KEY": "...", "ALPACA_SECRET_KEY": "..." }` and restart Claude. The server then takes daily prices and dividends from Alpaca first (all US exchanges; the free plan trails by 15 minutes), falling back to Yahoo and then Nasdaq per ticker, adds live quotes and intraday bars (IEX feed, so they can differ from the full market by cents), and can read and place orders in your **paper** account (`paper_account`, `paper_order`, `paper_cancel`). The trading address is fixed to Alpaca's paper server, so it can never trade a live account. Order tools are not read-only, so Claude asks before each one.
- **Bots on Alpaca:** once NullEdge has seen your Alpaca account (tap **Refresh prices**), every new stock trade a Claude bot makes is also queued for your Alpaca paper account. After a run, tap **Send N orders to Alpaca** (Claude asks you to approve each order). On the next **Refresh prices**, the real fill replaces NullEdge's estimate for the entry, and when a bot sells, the sale is queued the same way and its fill becomes the exit. Option trades stay simulated. Each order carries the trade's id, so NullEdge always knows which bot it belongs to.
- **Minute charts:** with Alpaca set up, the Chart tab adds **1m** and **5m** candles. They load when you tap; tap again to update.

Bots are **buy-only**, like XTB for retail clients: one leg per trade, shares or a single bought call or put, never a spread or a sold option, so you can copy any bot trade on XTB. Opus Short-term is the exception (since 30 Dec 2026): options only but no other structure limits: 1–4 option legs, each bought or sold (spreads, straddles, iron condors, calendars), held up to 3 weeks (21 days, extended from 7 on 30 Dec 2026); its trades can't always be copied on XTB. It trades whole contracts only (at least 1, never fractional): the stake rounds down to whole contracts, and an idea whose single contract costs more than its stake limit is skipped. A credit spread's stake is its worst loss (width minus credit). NullEdge also refuses a spread that arrives from a scheduled run, and cancels any bot spread opened after the rule started.

### Bots that run on their own

A scheduled Claude task runs the four bots three times each US trading day (15:47, 18:47 and 20:47 Berlin time), with nobody tapping anything. It uses the app's own bot code through `bots/run.cjs`, so the bots behave exactly as when you tap **Run the Claude investors**:

- NullEdge keeps a small private copy of what the bots need (`botview`) next to your saved data. It includes the NullEdge Data link, which you paste once under More → Prices → **Bots that run on their own**. It never goes into backups.
- The scheduled session (instructions in `bots/SCHEDULED.md`) runs the runner, answers each bot's questions with a sub-agent on that bot's model (Opus, Sonnet, Haiku), lets the runner place the stock trades as Alpaca paper orders through your Mac, and saves the run as a batch in an `inbox` document.
- NullEdge adds inbox batches when you open it or tap Refresh prices; each batch is applied once.
- This only works while NullEdge is private, because Claude doesn't allow scheduled writes to a public page. The Mac must be awake with Tailscale on. Each run uses your Claude plan's usage.
- `bash tests/bots.test.sh <export.json>` checks the whole loop against a fake Mac server.

### Use it from your phone (Mac stays on)

The desktop-only server can't be reached from the Claude iPhone app. `nulledge-setup.mjs` makes the same server always on and gives it a private https address:

1. Put `nulledge-setup.mjs` next to `nulledge-data.mjs` and run `node ~/Documents/CLAUDE/nulledge-setup.mjs` in Terminal. It copies the server to `~/Library/Application Support/NullEdge` (macOS doesn't let background programs read Documents), writes `nulledge.env` there (your Alpaca keys, copied from the Claude desktop config, plus a random secret token; it stays on your Mac and is git-ignored) and starts the server at login with launchd, on 127.0.0.1:8787 only. Run it again after updating `nulledge-data.mjs` to install the new version.
2. Install Tailscale (free), sign in, and run the setup again. It turns on Tailscale Funnel and prints your connector URL, `https://<your-mac>.<tailnet>.ts.net/mcp/<secret>`. The first time, Tailscale asks you to approve Funnel with a link.
3. In Claude: Settings → Connectors → Add custom connector, name it exactly **NullEdge Data**, paste the URL.
4. Keep the Mac awake: System Settings → Battery → Options → "Prevent automatic sleeping when the display is off" (on power).

NullEdge uses the desktop server when it runs in the desktop app and the **NullEdge Data** connector everywhere else. Through the connector, data calls don't need a fresh tap. The URL works like a password: anyone with it can read prices and use your **paper** account (never real money). To stop it: `node nulledge-setup.mjs --remove` and `tailscale funnel --https=443 off`.
- The economic calendar (CPI, Fed and so on) is only available through Bigdata.com.
- To check the server on its own: `node local-server/nulledge-data.mjs` should print `nulledge-data 1.6.0 ready` (with `(Alpaca paper on)` when the keys are set) (stop it with Ctrl+C).

## Why it exists

Most paper trading happens in a vacuum: you see a profit or a loss but never whether doing something simpler would have done better. NullEdge answers that for every trade. Each one gets an S&P 500 twin and a set of counterfactual copies, and four Claude bots trade their own portfolios alongside you without ever seeing your trades.

## Key features

- **Log trades your way:** plain words ("SNDK 90 put expiring 11 Dec, paid 7.42, €20"), a screenshot from any broker (XTB, Trade Republic, IBKR...), or a form. You always confirm a preview first. Each of your trades sits in **Practice** or **Real money**, and the Board can count either or both. Closed early? Type your broker's close price and time on the trade, or drop the screenshot of the closed position: it closes the matching trade, or logs and closes it in one step if you never logged the opening. From an XTB screen it reads Volume (contracts) to work out the stake, and the exact open time. It takes the stock's minute price at that open time as the entry price. Pick up to 3 screenshots at once: parts of the same position (for example the top with strike and expiry, and the bottom with the open time) are combined, and different positions are read as separate trades. Closes of trades you already logged apply straight away, and each new trade gets its own preview, one after another. It reads XTB's closed-trade header (“Buy Put, 15.12.2026, 255.00, 1.00 @ 0.109” = expiry, strike, volume and close price) and opens and closes each trade at the times on the screen.
- **Four Claude investors:** Opus, Sonnet and Haiku invest long-term; Opus Short-term trades options from 0DTE up to 3 weeks. They research news, trends and earnings, trade only while the US market is open, and size €50–100 by conviction. Each has its own bankroll (default €500): open trades tie up cash, so a bot that's fully spent has to sell something before it can buy. You can withdraw from (or top up) a bot's cash at any time; that changes only what it can spend, not its results.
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
- **Runs as a Claude artifact**, using Claude's platform for storage (one private, gzip-compressed JSON document per user), AI calls (trade parsing, screenshot reading, the bots, explanations) and connectors. Two devices open at once merge their changes on every save instead of overwriting each other.
- **Market data:** the free NullEdge data server on your computer (`local-server/`, a zero-dependency Node MCP server: Yahoo Finance prices, Google News and Yahoo headlines, Nasdaq earnings dates), or the [Bigdata.com](https://bigdata.com) connector. NullEdge tries your computer first and falls back automatically when a source is missing or out of credits.
- **Charts:** [TradingView Lightweight Charts](https://github.com/tradingview/lightweight-charts) v4.2.3 (Apache-2.0), bundled inline; the portfolio chart is hand-drawn SVG.
- **Tests:** a Node script covering pricing, strategies, rules, market hours, settlement, benchmarks and expiries.

## Running it

**In Claude (full app):** set up a market data source first (see [Before you start](#before-you-start-market-data)), then open **[NullEdge on Claude](https://claude.ai/artifact/NeHqXeidauvmKyBk7UcCDt)** on the web, desktop or the iPhone/Android app. You need a Claude account; AI features run on your own Claude usage.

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
local-server/           free market data server for the Claude desktop app
CLAUDE.md               design system and working rules for changes
docs/FEATURES.txt       full feature list and competitive comparison
docs/sample-data.json   sample trades and prices to import
docs/screenshots/       images used in this README
tests/logic.test.js     logic tests (Node)
```

## Known limits

- Option values are model estimates unless you type a real price; there is no live options feed.
- Charts use daily candles; no intraday data.
- The free data server works only in the Claude desktop app; the economic calendar needs Bigdata.com.
- The bots act when you tap "Run the Claude investors", not in the background.
- One EUR/USD rate is used per trade; currency moves are ignored.
- Chance of profit is the risk-neutral figure implied by option prices, not a forecast.
- Margin for short options is Reg-T style, with no offset for long legs.
