#!/usr/bin/env node
// NullEdge local data server: free US stock prices, news and earnings dates for NullEdge,
// run on your own computer by the Claude desktop app. No API keys, no dependencies (Node 18+).
// Sources: Yahoo Finance daily chart (Nasdaq's quote pages when Yahoo refuses), Google News and Yahoo Finance RSS, Nasdaq earnings calendar.
// Optional: with ALPACA_API_KEY and ALPACA_SECRET_KEY set, Alpaca is the first price source (all US exchanges, 15 minutes behind),
// plus live quotes, intraday bars and an Alpaca PAPER account (never a live one).
// These are public pages meant for personal use; keep it personal and non-commercial.
import { createInterface } from 'node:readline';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { timingSafeEqual } from 'node:crypto';
// settings for the always-on mode live next to this file in nulledge.env (KEY=value lines); real env vars win
try { for (const l of readFileSync(new URL('./nulledge.env', import.meta.url), 'utf8').split('\n')) { const m = l.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/); if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2'); } } catch { /* no file: the Claude desktop config supplies the env */ }

const VERSION = '1.6.0';
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';
const TICKER = /^[A-Z][A-Z0-9.\-^]{0,9}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const US_EXCHANGES = new Set(['NMS', 'NGM', 'NCM', 'NYQ', 'ASE', 'PCX', 'BTS', 'NAS', 'NYS', 'NIM', 'CXI', 'SNP', 'DJI', 'NSI']);

async function get(url, kind = 'json') {
  const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: kind === 'json' ? 'application/json, text/plain, */*' : '*/*' }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) { const e = new Error(`${new URL(url).host} answered ${r.status}`); e.status = r.status; throw e; }
  return kind === 'json' ? r.json() : r.text();
}
const day = (sec, off = 0) => new Date((sec + off) * 1000).toISOString().slice(0, 10);
const epoch = d => Math.floor(new Date(d + 'T00:00:00Z').getTime() / 1000);
const addDays = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const today = () => new Date().toISOString().slice(0, 10);

// ---- prices: daily candles plus dividends and splits, one ticker per Yahoo request ----
async function pricesOne(tk, from, to) {
  const sym = tk.replace(/\./g, '-');
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?period1=${epoch(from)}&period2=${epoch(addDays(to, 1))}&interval=1d&events=div%2Csplit&includePrePost=false`;
  const j = await get(url);
  const res = j?.chart?.result?.[0];
  if (!res) throw new Error(j?.chart?.error?.description || 'no data');
  const m = res.meta || {}, off = m.gmtoffset || 0, q = res.indicators?.quote?.[0] || {}, rows = [];
  (res.timestamp || []).forEach((t, i) => {
    const c = q.close?.[i];
    if (c == null) return;
    const r2 = v => (v == null ? null : Math.round(v * 1e4) / 1e4);
    rows.push({ d: day(t, off), o: r2(q.open?.[i] ?? c), h: r2(q.high?.[i] ?? c), l: r2(q.low?.[i] ?? c), c: r2(c) });
  });
  const dedup = [...new Map(rows.map(r => [r.d, r])).values()];
  const ev = res.events || {};
  return {
    currency: m.currency || '', exchange: m.exchangeName || '', us: US_EXCHANGES.has(m.exchangeName), type: m.instrumentType || '',
    name: m.longName || m.shortName || '', rows: dedup,
    dividends: Object.values(ev.dividends || {}).map(x => ({ d: day(x.date, off), amt: x.amount })).sort((a, b) => (a.d < b.d ? -1 : 1)),
    splits: Object.values(ev.splits || {}).map(x => ({ d: day(x.date, off), ratio: x.numerator / x.denominator })),
  };
}
// ---- fallback prices from Nasdaq's quote pages (US listings only, so always USD) ----
const num = v => { const x = parseFloat(String(v ?? '').replace(/[$,\s]/g, '')); return Number.isFinite(x) ? x : null; };
const mdy = s => { const m = String(s || '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/); return m ? `${m[3]}-${m[1]}-${m[2]}` : ''; };
const nqClass = new Map();
async function nq(tk, path, extra = '') {
  const sym = encodeURIComponent(tk.replace(/-/g, '.'));
  for (const cls of nqClass.has(tk) ? [nqClass.get(tk)] : ['stocks', 'etf']) {
    const j = await get(`https://api.nasdaq.com/api/quote/${sym}/${path}?assetclass=${cls}${extra}`);
    if (j?.data) { nqClass.set(tk, cls); return j.data; }
  }
  throw new Error('not found on Nasdaq');
}
async function pricesNasdaq(tk, from, to) {
  const h = await nq(tk, 'historical', `&fromdate=${from}&todate=${to}&limit=400`);
  const rows = (h.tradesTable?.rows || []).map(r => ({ d: mdy(r.date), o: num(r.open), h: num(r.high), l: num(r.low), c: num(r.close) })).filter(r => r.d && r.c > 0).sort((a, b) => (a.d < b.d ? -1 : 1));
  let info = null; try { info = await nq(tk, 'info'); } catch { /* history alone is still useful */ }
  // today's session is not in the history yet: add the live price, flagged so it is never used as an opening fill
  const pd = info?.primaryData, last = num(pd?.lastSalePrice), ts = new Date(String(pd?.lastTradeTimestamp || '').replace(/ ET$/, '').replace(/ (AM|PM)$/, ' $1'));
  const tday = isNaN(ts) ? '' : `${ts.getFullYear()}-${String(ts.getMonth() + 1).padStart(2, '0')}-${String(ts.getDate()).padStart(2, '0')}`;
  if (last > 0 && tday && tday <= to && tday > (rows.at(-1)?.d || '')) {
    const [lo, hi] = String(info.keyStats?.dayrange?.value || '').split(' - ').map(num), prev = rows.at(-1)?.c ?? last;
    rows.push({ d: tday, o: prev, h: Math.max(hi || last, last, prev), l: Math.min(lo || last, last, prev), c: last, live: true });
  }
  return { currency: 'USD', exchange: info?.exchange || 'US', us: true, type: info?.stockType || '', name: String(info?.companyName || '').replace(/\s+/g, ' ').replace(/\s+(Common Stock|Class [A-C] .*|Ordinary Shares.*|American Depositary Shares.*)$/i, ''), rows, dividends: [], splits: [], via: 'nasdaq' };
}
let yahooPausedUntil = process.env.NULLEDGE_NO_YAHOO ? Infinity : 0; // set NULLEDGE_NO_YAHOO=1 to use Nasdaq only
async function priceOne(tk, from, to) {
  if (Date.now() > yahooPausedUntil) {
    try { return { ...(await pricesOne(tk, from, to)), via: 'yahoo' }; }
    catch (e) { if (e.status === 429 || e.status === 401 || e.status === 403) yahooPausedUntil = Date.now() + 30 * 6e4; else if (e.status !== 404) throw e; }
  }
  return pricesNasdaq(tk, from, to);
}

// ---- Alpaca (optional): free IEX market data and a PAPER trading account; the trading address is fixed to paper ----
const ALPACA = process.env.ALPACA_API_KEY && process.env.ALPACA_SECRET_KEY ? { 'APCA-API-KEY-ID': process.env.ALPACA_API_KEY, 'APCA-API-SECRET-KEY': process.env.ALPACA_SECRET_KEY } : null;
const PAPER = 'https://paper-api.alpaca.markets', ADATA = 'https://data.alpaca.markets';
async function alpaca(url, init = {}) {
  if (!ALPACA) throw new Error('Alpaca is not set up: add ALPACA_API_KEY and ALPACA_SECRET_KEY to this server in claude_desktop_config.json, then restart Claude');
  const r = await fetch(url, { ...init, headers: { ...ALPACA, Accept: 'application/json', ...(init.body ? { 'Content-Type': 'application/json' } : {}) }, signal: AbortSignal.timeout(15000) });
  const txt = await r.text();
  let j = null; try { j = txt ? JSON.parse(txt) : null; } catch { /* plain-text error */ }
  if (!r.ok) throw new Error(`Alpaca answered ${r.status}${r.status === 401 || r.status === 403 ? ' (check the keys are your PAPER keys)' : ''}: ${j?.message || txt.slice(0, 200)}`);
  return j;
}
const tickList = (tickers, max) => [...new Set((Array.isArray(tickers) ? tickers : [tickers]).map(t => String(t || '').toUpperCase().trim()))].filter(t => TICKER.test(t)).slice(0, max);
const BAR_TF = new Set(['1Min', '5Min', '15Min', '30Min', '1Hour', '1Day']);
async function alpacaBars(tks, tf, start, end, feed = 'iex', adjustment = 'all') {
  const out = {}; let token = '';
  for (let page = 0; page < 20; page++) {
    const j = await alpaca(`${ADATA}/v2/stocks/bars?symbols=${encodeURIComponent(tks.join(','))}&timeframe=${tf}&start=${encodeURIComponent(start)}${end ? `&end=${encodeURIComponent(end)}` : ''}&feed=${feed}&adjustment=${adjustment}&limit=10000${token ? `&page_token=${token}` : ''}`);
    for (const [s, bars] of Object.entries(j?.bars || {})) (out[s] ||= []).push(...bars.map(b => ({ t: b.t, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v })));
    if (!(token = j?.next_page_token)) break;
  }
  return out;
}
// daily candles from every US exchange (SIP). The free plan serves SIP only up to 15 minutes ago, so today's candle trails a little.
// Split-adjusted closes and cash dividends, the same shape as Yahoo's, so the app cannot tell the sources apart.
const assetCache = new Map();
async function alpacaDaily(tks, from, to) {
  const sym = tk => tk.replace(/-/g, '.'), wanted = tks.filter(tk => !tk.includes('^'));
  if (!wanted.length) return {};
  const end = new Date(Math.min(Date.parse(addDays(to, 1) + 'T00:00:00Z'), Date.now() - 16 * 6e4)).toISOString();
  const [bars, divs] = await Promise.all([alpacaBars(wanted.map(sym), '1Day', from, end, 'sip', 'split'), alpacaDividends(wanted.map(sym), from, to)]);
  await pool(wanted.filter(tk => bars[sym(tk)]?.length && !assetCache.has(tk)), 6, async tk => {
    try { const a = await alpaca(`${PAPER}/v2/assets/${encodeURIComponent(sym(tk))}`); assetCache.set(tk, { name: a?.name || '', exchange: a?.exchange || 'US' }); } catch { /* a name is only a nicety */ }
  });
  const r4 = v => Math.round(v * 1e4) / 1e4, out = {};
  for (const tk of wanted) {
    const b = bars[sym(tk)];
    if (!b?.length) continue;
    const a = assetCache.get(tk) || {};
    out[tk] = { currency: 'USD', exchange: a.exchange || 'US', us: true, type: '', name: String(a.name || '').replace(/\s+(Common Stock|Class [A-C] .*|Ordinary Shares.*|American Depositary Shares.*)$/i, ''), rows: b.map(x => ({ d: x.t.slice(0, 10), o: r4(x.o), h: r4(x.h), l: r4(x.l), c: r4(x.c) })), dividends: divs[sym(tk)] || [], splits: [], via: 'alpaca' };
  }
  return out;
}
async function alpacaDividends(syms, from, to) {
  const out = {}; let token = '';
  // Alpaca filters by the pay date, which comes up to ~3 months after the ex-date that matters here: ask wide, keep ex-dates in range
  for (let page = 0; page < 10; page++) {
    const j = await alpaca(`${ADATA}/v1/corporate-actions?symbols=${encodeURIComponent(syms.join(','))}&types=cash_dividend&start=${from}&end=${addDays(to, 100)}&limit=1000${token ? `&page_token=${token}` : ''}`);
    for (const d of j?.corporate_actions?.cash_dividends || []) if (d.ex_date >= from && d.ex_date <= to && d.rate > 0) (out[d.symbol] ||= []).push({ d: d.ex_date, amt: d.rate });
    if (!(token = j?.next_page_token)) break;
  }
  for (const k in out) out[k].sort((a, b) => (a.d < b.d ? -1 : 1));
  return out;
}
async function bars({ tickers, timeframe, from, to }) {
  const tks = tickList(tickers, 30), tf = BAR_TF.has(timeframe) ? timeframe : '5Min';
  if (!tks.length) throw new Error('give tickers, e.g. ["AAPL"]');
  // free data ends 15 minutes ago for history requests; the latest bar comes from quotes
  return { feed: 'iex', timeframe: tf, bars: await alpacaBars(tks, tf, DATE.test(from) ? from : today(), DATE.test(to) ? addDays(to, 1) : '') };
}
async function quotes({ tickers }) {
  const tks = tickList(tickers, 120);
  if (!tks.length) throw new Error('give tickers, e.g. ["AAPL","SPY"]');
  const j = await alpaca(`${ADATA}/v2/stocks/snapshots?symbols=${encodeURIComponent(tks.join(','))}&feed=iex`), out = {};
  for (const tk of tks) {
    const s = j?.[tk];
    out[tk] = s ? { price: s.latestTrade?.p ?? null, time: s.latestTrade?.t || '', bid: s.latestQuote?.bp ?? null, ask: s.latestQuote?.ap ?? null, open: s.dailyBar?.o ?? null, high: s.dailyBar?.h ?? null, low: s.dailyBar?.l ?? null, day: s.dailyBar?.t?.slice(0, 10) || '', prevClose: s.prevDailyBar?.c ?? null } : { error: 'no data' };
  }
  return { feed: 'iex', quotes: out };
}
const pick = (o, ks) => Object.fromEntries(ks.filter(k => o?.[k] != null).map(k => [k, o[k]]));
const ORDER_KEYS = ['id', 'client_order_id', 'symbol', 'side', 'type', 'time_in_force', 'qty', 'notional', 'filled_qty', 'filled_avg_price', 'limit_price', 'stop_price', 'status', 'submitted_at', 'filled_at', 'canceled_at'];
async function paperAccount() {
  const [a, pos, ord] = await Promise.all([alpaca(`${PAPER}/v2/account`), alpaca(`${PAPER}/v2/positions`), alpaca(`${PAPER}/v2/orders?status=all&limit=100&direction=desc`)]);
  return {
    account: pick(a, ['currency', 'cash', 'equity', 'buying_power', 'status']),
    positions: (pos || []).map(p => pick(p, ['symbol', 'qty', 'avg_entry_price', 'current_price', 'market_value', 'unrealized_pl'])),
    orders: (ord || []).map(o => pick(o, ORDER_KEYS)),
  };
}
async function paperOrder({ symbol, side, qty, notional, type, limit_price, stop_price, time_in_force, client_order_id }) {
  const sym = String(symbol || '').toUpperCase();
  if (!TICKER.test(sym)) throw new Error('symbol is not a ticker');
  if (side !== 'buy' && side !== 'sell') throw new Error('side must be buy or sell');
  const ty = type || 'market';
  if (!['market', 'limit', 'stop', 'stop_limit'].includes(ty)) throw new Error('type must be market, limit, stop or stop_limit');
  const pos = v => v != null && Number.isFinite(+v) && +v > 0;
  if (pos(qty) === pos(notional)) throw new Error('give qty or notional (dollars), not both');
  if (ty.includes('limit') && !pos(limit_price)) throw new Error('a limit order needs limit_price');
  if (ty.startsWith('stop') && !pos(stop_price)) throw new Error('a stop order needs stop_price');
  const body = { symbol: sym, side, type: ty, time_in_force: ['day', 'gtc'].includes(time_in_force) ? time_in_force : 'day', ...(pos(qty) ? { qty: String(qty) } : { notional: String(notional) }), ...(pos(limit_price) ? { limit_price: String(limit_price) } : {}), ...(pos(stop_price) ? { stop_price: String(stop_price) } : {}), ...(client_order_id ? { client_order_id: String(client_order_id).slice(0, 48) } : {}) };
  return { order: pick(await alpaca(`${PAPER}/v2/orders`, { method: 'POST', body: JSON.stringify(body) }), ORDER_KEYS) };
}
async function paperCancel({ id }) {
  if (!/^[0-9a-f-]{36}$/i.test(String(id || ''))) throw new Error('give the order id');
  await alpaca(`${PAPER}/v2/orders/${id}`, { method: 'DELETE' });
  return { canceled: id };
}
async function prices({ tickers, from, to }) {
  const tks = [...new Set((Array.isArray(tickers) ? tickers : [tickers]).map(t => String(t || '').toUpperCase().trim()))].filter(t => TICKER.test(t)).slice(0, 120);
  if (!tks.length) throw new Error('give tickers, e.g. ["AAPL","SPY"]');
  const f = DATE.test(from) ? from : addDays(today(), -90), t = DATE.test(to) ? to : today();
  let out = {};
  if (ALPACA) try { out = await alpacaDaily(tks, f, t); } catch (e) { process.stderr.write(`alpaca prices failed, using Yahoo/Nasdaq: ${e.message}\n`); }
  // anything Alpaca did not cover (a non-US listing, an index, an outage) goes to Yahoo, then Nasdaq
  await pool(tks.filter(tk => !out[tk]), 3, async tk => { try { out[tk] = await priceOne(tk, f, t); } catch (e) { out[tk] = { error: String(e.message || e) }; } });
  return { tickers: out };
}

// ---- news: Google News search (date range) and Yahoo Finance RSS (recent, with summaries) ----
const dec = s => s.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&amp;/g, '&');
// feeds escape their HTML, so decode, strip tags, then decode what is left
const ent = s => dec(dec(String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const tag = (x, t) => x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`))?.[1] || '';
function rss(xml) {
  return [...String(xml).matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, x]) => {
    const src = ent(tag(x, 'source'));
    let title = ent(tag(x, 'title'));
    if (src && title.endsWith(' - ' + src)) title = title.slice(0, -(src.length + 3));
    const pub = new Date(ent(tag(x, 'pubDate')));
    const summary = ent(tag(x, 'description'));
    // Google's description only repeats the headline and source
    return { title, url: ent(tag(x, 'link')), source: src, published: isNaN(pub) ? '' : pub.toISOString().slice(0, 16).replace('T', ' '), summary: summary.startsWith(title) ? '' : summary.slice(0, 600) };
  }).filter(x => x.title && /^https:\/\//.test(x.url));
}
// many tickers at once: a few Google searches of several names each, items matched back to their company by name or ticker
const shortName = n => String(n || '').replace(/["()]/g, '').replace(/,?\s+(Inc\.?|Incorporated|Corporation|Corp\.?|Company|Co\.?|Ltd\.?|Limited|plc|Holdings?|Group|N\.V\.|S\.A\.|SE|AG|Trust|ETF.*|Series.*)$/i, '').replace(/^The\s+/i, '').trim().slice(0, 50);
// headlines say "Costco", not "Costco Wholesale": use a distinctive first word when there is one
const GENERIC = new Set(['bank', 'general', 'united', 'american', 'first', 'international', 'home', 'advanced', 'applied', 'global', 'state', 'national', 'invesco', 'ishares', 'spdr', 'vanguard']);
const keyName = n => { const sn = shortName(n), w = sn.split(/\s+/)[0].replace(/\.com$/i, ''); return w.length >= 4 && !GENERIC.has(w.toLowerCase()) ? w : sn; };
async function newsMany(tickers, names, d, per) {
  const tks = [...new Set(tickers.map(t => String(t).toUpperCase()))].filter(t => TICKER.test(t)).slice(0, 120), byTicker = {};
  const groups = []; for (let i = 0; i < tks.length; i += 6) groups.push(tks.slice(i, i + 6));
  await pool(groups, 2, async g => {
    const terms = g.map(tk => { const n = keyName(names?.[tk]); return n ? `"${n}"` : `"${tk}"`; });
    let items = [];
    try { items = rss(await get(`https://news.google.com/rss/search?q=${encodeURIComponent(`(${terms.join(' OR ')}) stock after:${addDays(d, -2)} before:${addDays(d, 1)}`)}&hl=en-US&gl=US&ceid=US:en`, 'text')); } catch { /* this group gets no headlines */ }
    for (const tk of g) {
      const n = keyName(names?.[tk]).toLowerCase(), re = new RegExp(`(^|[^A-Z])${tk.replace(/[.\-^]/g, '\\$&')}([^A-Z]|$)`);
      byTicker[tk] = items.filter(x => (n && x.title.toLowerCase().includes(n)) || re.test(x.title)).sort((a, b) => (a.published < b.published ? 1 : -1)).slice(0, per);
    }
  });
  return { byTicker };
}
async function news({ ticker, tickers, names, name, date, limit }) {
  if (Array.isArray(tickers) && tickers.length) return newsMany(tickers, names || {}, DATE.test(date) ? date : today(), Math.min(10, Math.max(1, +limit || 4)));
  const tk = ticker && TICKER.test(String(ticker).toUpperCase()) ? String(ticker).toUpperCase() : '';
  const d = DATE.test(date) ? date : today(), n = Math.min(20, Math.max(1, +limit || 12));
  // a short company name finds far more than a ticker that is also a word (COST, NOW, ALL)
  const short = shortName(name);
  const q = tk ? (short ? `"${short}" (stock OR shares OR ${tk})` : `"${tk}" stock`) : '"stock market" OR "Wall Street" stocks';
  const lists = [];
  if (tk && d >= addDays(today(), -2)) lists.push(get(`https://feeds.finance.yahoo.com/rss/2.0/headline?s=${encodeURIComponent(tk)}&region=US&lang=en-US`, 'text').then(rss).then(l => l.map(x => ({ ...x, source: x.source || 'Yahoo Finance' }))).catch(() => []));
  lists.push(get(`https://news.google.com/rss/search?q=${encodeURIComponent(`${q} after:${addDays(d, -2)} before:${addDays(d, 1)}`)}&hl=en-US&gl=US&ceid=US:en`, 'text').then(rss).catch(() => []));
  const all = (await Promise.all(lists)).flat(), seen = new Set(), items = [];
  for (const x of all) {
    const k = x.title.toLowerCase().slice(0, 80);
    if (seen.has(k) || (x.published && (x.published.slice(0, 10) > d || x.published.slice(0, 10) < addDays(d, -2)))) continue;
    seen.add(k); items.push(x);
  }
  items.sort((a, b) => (a.published < b.published ? 1 : -1));
  return { items: items.slice(0, n) };
}

// ---- earnings: Nasdaq's calendar, one request per weekday, cached for 12 hours ----
const calCache = new Map();
async function calDay(d) {
  const hit = calCache.get(d);
  if (hit && Date.now() - hit.at < 12 * 36e5) return hit.rows;
  const j = await get(`https://api.nasdaq.com/api/calendar/earnings?date=${d}`);
  const rows = (j?.data?.rows || []).map(r => ({ ticker: String(r.symbol || '').toUpperCase(), date: d, time: String(r.time || '').replace('time-', '').replace('not-supplied', '') }));
  calCache.set(d, { at: Date.now(), rows });
  return rows;
}
async function earnings({ tickers, days }) {
  const want = new Set((Array.isArray(tickers) ? tickers : []).map(t => String(t).toUpperCase().replace(/-/g, '.')));
  const n = Math.min(90, Math.max(1, +days || 45)), dates = [];
  for (let i = 0; i <= n; i++) { const d = addDays(today(), i), w = new Date(d + 'T12:00:00Z').getUTCDay(); if (w && w < 6) dates.push(d); }
  const found = [];
  await pool(dates, 6, async d => { try { for (const r of await calDay(d)) if (!want.size || want.has(r.ticker)) found.push(r); } catch (e) { /* a missing day is skipped */ } });
  found.sort((a, b) => (a.date < b.date ? -1 : 1));
  return { earnings: want.size ? found : found.slice(0, 200) };
}

async function pool(items, n, fn) { let i = 0; await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) await fn(items[i++]); })); }

// ---- MCP over stdio: newline-delimited JSON-RPC ----
const RO = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true };
const TOOLS = [
  { name: 'prices', description: 'Daily OHLC prices for US stocks and ETFs (Alpaca first when set up, then Yahoo, then Nasdaq), with dividends, splits, currency and exchange. Returns {tickers:{TICKER:{currency,exchange,us,name,rows:[{d,o,h,l,c}],dividends,splits}|{error}}}.',
    inputSchema: { type: 'object', properties: { tickers: { type: 'array', items: { type: 'string' }, description: 'Up to 120 tickers, e.g. ["AAPL","SPY"]' }, from: { type: 'string', description: 'YYYY-MM-DD, default 90 days ago' }, to: { type: 'string', description: 'YYYY-MM-DD, default today' } }, required: ['tickers'] }, run: prices },
  { name: 'news', description: 'Headlines for one ticker, many tickers, or the whole US market around a date (that day and the two before). One ticker or market: {items:[{title,url,source,published,summary}]}. With tickers: {byTicker:{TICKER:[items]}}.',
    inputSchema: { type: 'object', properties: { ticker: { type: 'string', description: 'One ticker; omit (and tickers) for market news' }, tickers: { type: 'array', items: { type: 'string' }, description: 'Many tickers at once (up to 120)' }, name: { type: 'string', description: 'Company name for ticker, improves matching' }, names: { type: 'object', description: 'Company names by ticker, for tickers' }, date: { type: 'string', description: 'YYYY-MM-DD, default today' }, limit: { type: 'number', description: 'Items, per ticker when using tickers' } } }, run: news },
  { name: 'earnings', description: 'Upcoming earnings dates for the given tickers over the next N days (default 45; the first call takes a few seconds, later calls are cached). Returns {earnings:[{ticker,date,time}]}.',
    inputSchema: { type: 'object', properties: { tickers: { type: 'array', items: { type: 'string' } }, days: { type: 'number' } }, required: ['tickers'] }, run: earnings },
  { name: 'quotes', description: 'Live US stock quotes from Alpaca (IEX feed; needs Alpaca keys). Returns {quotes:{TICKER:{price,time,bid,ask,open,high,low,day,prevClose}|{error}}}.',
    inputSchema: { type: 'object', properties: { tickers: { type: 'array', items: { type: 'string' }, description: 'Up to 120 tickers' } }, required: ['tickers'] }, run: quotes },
  { name: 'bars', description: 'Intraday price bars from Alpaca (IEX feed; needs Alpaca keys). Returns {bars:{TICKER:[{t,o,h,l,c,v}]}}, t in UTC.',
    inputSchema: { type: 'object', properties: { tickers: { type: 'array', items: { type: 'string' }, description: 'Up to 30 tickers' }, timeframe: { type: 'string', enum: [...BAR_TF], description: 'Default 5Min' }, from: { type: 'string', description: 'YYYY-MM-DD, default today' }, to: { type: 'string', description: 'YYYY-MM-DD, default now' } }, required: ['tickers'] }, run: bars },
  { name: 'paper_account', description: 'Your Alpaca PAPER account: cash, equity, positions and the last 100 orders. Returns {account,positions,orders}.',
    inputSchema: { type: 'object', properties: {} }, run: paperAccount },
  { name: 'paper_order', description: 'Place an order in your Alpaca PAPER account (simulated money only; this server never trades a live account). Returns {order}.',
    inputSchema: { type: 'object', properties: { symbol: { type: 'string' }, side: { type: 'string', enum: ['buy', 'sell'] }, qty: { type: 'number', description: 'Shares; or use notional' }, notional: { type: 'number', description: 'Dollars, market orders only' }, type: { type: 'string', enum: ['market', 'limit', 'stop', 'stop_limit'] }, limit_price: { type: 'number' }, stop_price: { type: 'number' }, time_in_force: { type: 'string', enum: ['day', 'gtc'] }, client_order_id: { type: 'string', description: 'Your tag, e.g. which bot placed it' } }, required: ['symbol', 'side'] },
    run: paperOrder, annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true } },
  { name: 'paper_cancel', description: 'Cancel an open order in your Alpaca PAPER account. Returns {canceled}.',
    inputSchema: { type: 'object', properties: { id: { type: 'string', description: 'Order id from paper_account or paper_order' } }, required: ['id'] },
    run: paperCancel, annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true } },
];
// one JSON-RPC message in, its answer out (null for notifications); shared by the stdio and the web mode
async function reply(msg) {
  const { id, method, params } = msg || {};
  if (id === undefined) return null; // notifications need no answer
  const send = m => m;
  try {
    if (method === 'initialize') return send({ jsonrpc: '2.0', id, result: { protocolVersion: params?.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'nulledge-data', version: VERSION } } });
    if (method === 'ping') return send({ jsonrpc: '2.0', id, result: {} });
    if (method === 'tools/list') return send({ jsonrpc: '2.0', id, result: { tools: TOOLS.map(({ run, annotations, ...t }) => ({ ...t, annotations: annotations || RO })) } });
    if (method === 'tools/call') {
      const tool = TOOLS.find(t => t.name === params?.name);
      if (!tool) return send({ jsonrpc: '2.0', id, error: { code: -32602, message: 'unknown tool ' + params?.name } });
      try { const out = await tool.run(params.arguments || {}); return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(out) }], structuredContent: out } }); }
      catch (e) { return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: String(e.message || e) }], isError: true } }); }
    }
    return send({ jsonrpc: '2.0', id, error: { code: -32601, message: 'method not found: ' + method } });
  } catch (e) { return send({ jsonrpc: '2.0', id, error: { code: -32603, message: String(e.message || e) } }); }
}

if (process.argv.includes('--http')) {
  // Always-on web mode for Claude on your phone: an MCP server (Streamable HTTP, JSON answers) on this Mac only (127.0.0.1).
  // A tunnel such as Tailscale Funnel makes it reachable; the secret token in the path is the only key, so keep the URL private.
  const TOKEN = process.env.NULLEDGE_TOKEN || '', PORT = +process.env.NULLEDGE_PORT || 8787;
  if (TOKEN.length < 32) { process.stderr.write('Set NULLEDGE_TOKEN (32+ random characters) in nulledge.env first; run nulledge-setup.mjs to make one.\n'); process.exit(1); }
  const want = Buffer.from('/mcp/' + TOKEN), okPath = p => { const b = Buffer.from(p.split('?')[0]); return b.length === want.length && timingSafeEqual(b, want); };
  createServer((req, res) => {
    const out = (code, body, type = 'application/json') => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(body); };
    if (req.url === '/health') return out(200, 'ok', 'text/plain');
    if (!okPath(req.url || '')) return out(404, 'not found', 'text/plain');
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return out(405, 'POST only', 'text/plain'); }
    let size = 0; const parts = [];
    req.on('data', c => { size += c.length; if (size > 1e6) { out(413, 'too large', 'text/plain'); req.destroy(); } else parts.push(c); });
    req.on('end', async () => {
      if (res.writableEnded) return;
      let m; try { m = JSON.parse(Buffer.concat(parts).toString('utf8')); } catch { return out(400, JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } })); }
      const answers = (await Promise.all((Array.isArray(m) ? m : [m]).map(reply))).filter(Boolean);
      if (!answers.length) { res.writeHead(202); return res.end(); }
      out(200, JSON.stringify(Array.isArray(m) ? answers : answers[0]));
    });
  }).listen(PORT, '127.0.0.1', () => process.stderr.write(`nulledge-data ${VERSION} web mode on 127.0.0.1:${PORT}${ALPACA ? ' (Alpaca paper on)' : ''}\n`));
} else {
  const send = msg => msg && process.stdout.write(JSON.stringify(msg) + '\n');
  createInterface({ input: process.stdin }).on('line', async line => { if (!line.trim()) return; let m; try { m = JSON.parse(line); } catch { return send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } }); } send(await reply(m)); });
  process.stderr.write(`nulledge-data ${VERSION} ready${ALPACA ? ' (Alpaca paper on)' : ''}\n`);
}
