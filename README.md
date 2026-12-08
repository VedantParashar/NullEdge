# NullEdge

NullEdge is a paper-trading options tracker that runs as a Claude artifact. Log trades in plain words and find out whether you have an edge, or none (a null edge), by comparing your results with Claude's picks, a coin flip, cash, and simple rules, all on the same paper money and after costs.

**Paper trading only. Not investment advice.**

## What it does
Full feature list and how NullEdge compares with other services: [FEATURES.txt](FEATURES.txt)

- **Words → trades:** Claude parses "SNDK 90 put expiring 11 Dec, paid 7.42, stock at 89.66, €20" into a structured preview. You see warnings for guesses, non-Friday expiries and premium-vs-stake mix-ups before anything is saved.
- **Screenshot reader:** upload a screenshot of a broker order ticket or position (XTB, Trade Republic, IBKR...). Claude reads it into the same preview, works out the per-share premium from the break-even if needed, and flags every guess.
- **News tab:** headlines for a ticker or the whole market on any day, a "Why did it move?" explanation from Claude based only on those headlines and that day's economic releases (with numbered sources, saved to your journal), and a "Before you trade" calendar of high- and medium-impact US releases plus earnings dates for your tickers.
- **Claude investors (Opus vs Sonnet vs Haiku):** each model runs its own long-term paper portfolio and never sees your trades. On each run, every model reviews its holdings (hold or sell, with a reason) and may add one position: shares, or long-dated options (21–365 days, snapped to monthly expiries). It shortlists ideas from today's market news, researches 3-month trends, volatility, headlines, earnings and macro events, and can pass. Each model only learns from its own record. Up to 6 positions per model. The app records which model actually answered.
- **Tabs and trade history:** Board, Trades, News and More. The Trades tab lists every trade by date for you, Opus, Sonnet and Haiku (comparison copies hidden by default). Each card opens to a plain-English explanation built from the trade's own numbers, with the full details one tap further.
- **Market hours:** the Claude investors only trade during the regular US session (09:30–16:00 New York, with 2026–27 holidays and early closes), using prices from that session. A decision made while the market is closed becomes a pending order that fills at the next session's opening price.
- **S&P 500 benchmark:** every trade by you or a Claude investor gets a twin that puts the same money into SPY on the same day and closes with it. Score cards and trade explanations say whether you are beating or behind the market.
- **Portfolio over time:** a Board chart of each trader's total profit or loss per market day. Pick one trader to add the S&P line.
- **Chart tab:** daily candlesticks with SMA 20/50, your and the bots' trades marked, and drawing tools (trend lines, horizontal lines, Fibonacci), saved per ticker. Uses TradingView Lightweight Charts (Apache-2.0).
- **Confidence scorecard and weekly review** (Trades tab): see whether each bot's high-confidence trades beat its low ones, and get a 5-bullet summary of the week.
- **Opus Short-term:** a fourth Claude investor (Claude Opus) that only takes trades lasting 7 days at most: shares or options, same-day (0DTE) included. SPY, QQQ and IWM get daily expiries; other stocks expire on this or next Friday.
- **Bot stakes:** each Claude investor sizes a position between a min and max you set (default €50–100, More → Costs and limits), based on its conviction.
- **Dividends and splits:** cash dividends with an ex-date while you hold the shares are added to P&L (from the Bigdata.com tearsheet; SPY uses a yield setting). A stock split after entry is detected from price history and rescales the entry price and strikes.
- **Real option prices:** type the current price of an option from your broker on its trade card. The app backs out the volatility from it and uses it for every open trade holding that same contract, so the value matches the market at that moment. Between updates it estimates from there.
- **Comparison lanes:** every trade you log is copied by Coin flip, Cash, Just own the stock, Straddle, Do the opposite, Momentum, Fade the move, Your trade with exits (take-profit/stop), and The house (sells what you bought, Reg-T style margin).
- **Custom rules in words:** triggers on daily moves or on each of your trades. Each rule gets a dry run, a cooldown, a max number of open trades, and a freshness check on prices.
- **Valuation:** Black-Scholes with implied vol backed out of the entry premium (5–300% clamps, minimum one trading hour before expiry). A per-ticker "vol now" setting applies to every lane. P&L is split into stock price, time decay, volatility and costs.
- **Leaderboard:** rank lanes by net €, return %, win rate or profit factor. Realized and marked P&L are shown separately.
- **Data:** stored as one JSON doc per user (private, synced through Claude), with JSON export/import (versioned and validated) and a CSV of closed trades.
- **Prices:** pulled from the Bigdata.com connector in batches of 10, with a per-ticker "as of" stamp. If the connector isn't available, you can type or paste prices instead.

## Files
- `index.html`: the whole app (HTML, CSS and JS in one file)
- `tests/logic.test.js`: Node check of the pricing, strategy, rule and settlement logic (`node tests/logic.test.js`)

## Known shortcuts
- Expiry is assumed at 22:00 Berlin time (the US close). Interest rates are ignored; option values are model estimates unless you type a real price.
- One EUR/USD rate per trade (from the screenshot or the setting); P&L in €.
- Margin is Reg-T style. Long legs inside a credit trade get no margin offset.
