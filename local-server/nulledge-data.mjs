#!/usr/bin/env node
// NullEdge local data server: free US stock prices, news and earnings dates for NullEdge,
// run on your own computer by the Claude desktop app. No API keys, no dependencies (Node 18+).
// Sources: Yahoo Finance daily chart (Nasdaq's quote pages when Yahoo refuses), Google News and Yahoo Finance RSS, Nasdaq earnings calendar.
// These are public pages meant for personal use; keep it personal and non-commercial.
import { createInterface } from 'node:readline';

const VERSION = '1.3.0';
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
async function prices({ tickers, from, to }) {
  const tks = [...new Set((Array.isArray(tickers) ? tickers : [tickers]).map(t => String(t || '').toUpperCase().trim()))].filter(t => TICKER.test(t)).slice(0, 120);
  if (!tks.length) throw new Error('give tickers, e.g. ["AAPL","SPY"]');
  const f = DATE.test(from) ? from : addDays(today(), -90), t = DATE.test(to) ? to : today();
  const out = {};
  await pool(tks, 3, async tk => { try { out[tk] = await priceOne(tk, f, t); } catch (e) { out[tk] = { error: String(e.message || e) }; } });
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
const TOOLS = [
  { name: 'prices', description: 'Daily OHLC prices for US stocks and ETFs, with dividends, splits, currency and exchange. Returns {tickers:{TICKER:{currency,exchange,us,name,rows:[{d,o,h,l,c}],dividends,splits}|{error}}}.',
    inputSchema: { type: 'object', properties: { tickers: { type: 'array', items: { type: 'string' }, description: 'Up to 120 tickers, e.g. ["AAPL","SPY"]' }, from: { type: 'string', description: 'YYYY-MM-DD, default 90 days ago' }, to: { type: 'string', description: 'YYYY-MM-DD, default today' } }, required: ['tickers'] }, run: prices },
  { name: 'news', description: 'Headlines for one ticker, many tickers, or the whole US market around a date (that day and the two before). One ticker or market: {items:[{title,url,source,published,summary}]}. With tickers: {byTicker:{TICKER:[items]}}.',
    inputSchema: { type: 'object', properties: { ticker: { type: 'string', description: 'One ticker; omit (and tickers) for market news' }, tickers: { type: 'array', items: { type: 'string' }, description: 'Many tickers at once (up to 120)' }, name: { type: 'string', description: 'Company name for ticker, improves matching' }, names: { type: 'object', description: 'Company names by ticker, for tickers' }, date: { type: 'string', description: 'YYYY-MM-DD, default today' }, limit: { type: 'number', description: 'Items, per ticker when using tickers' } } }, run: news },
  { name: 'earnings', description: 'Upcoming earnings dates for the given tickers over the next N days (default 45; the first call takes a few seconds, later calls are cached). Returns {earnings:[{ticker,date,time}]}.',
    inputSchema: { type: 'object', properties: { tickers: { type: 'array', items: { type: 'string' } }, days: { type: 'number' } }, required: ['tickers'] }, run: earnings },
];
// every tool only reads public web pages, so tell Claude: the desktop app then runs them without asking each time
const ANNOTATIONS = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true };
const send = msg => process.stdout.write(JSON.stringify(msg) + '\n');
async function handle(msg) {
  const { id, method, params } = msg;
  if (id === undefined) return; // notifications need no answer
  try {
    if (method === 'initialize') return send({ jsonrpc: '2.0', id, result: { protocolVersion: params?.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'nulledge-data', version: VERSION } } });
    if (method === 'ping') return send({ jsonrpc: '2.0', id, result: {} });
    if (method === 'tools/list') return send({ jsonrpc: '2.0', id, result: { tools: TOOLS.map(({ run, ...t }) => ({ ...t, annotations: ANNOTATIONS })) } });
    if (method === 'tools/call') {
      const tool = TOOLS.find(t => t.name === params?.name);
      if (!tool) return send({ jsonrpc: '2.0', id, error: { code: -32602, message: 'unknown tool ' + params?.name } });
      try { const out = await tool.run(params.arguments || {}); return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(out) }], structuredContent: out } }); }
      catch (e) { return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: String(e.message || e) }], isError: true } }); }
    }
    send({ jsonrpc: '2.0', id, error: { code: -32601, message: 'method not found: ' + method } });
  } catch (e) { send({ jsonrpc: '2.0', id, error: { code: -32603, message: String(e.message || e) } }); }
}
createInterface({ input: process.stdin }).on('line', line => { if (!line.trim()) return; let m; try { m = JSON.parse(line); } catch { return send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } }); } handle(m); });
process.stderr.write(`nulledge-data ${VERSION} ready\n`);
