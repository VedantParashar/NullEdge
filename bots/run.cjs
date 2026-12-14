// NullEdge scheduled bot runner: runs the app's own bot code from index.html without a browser, so the bots
// behave exactly as when you tap "Run the Claude investors".
//
//   node bots/run.cjs <workdir>      (the link to your Mac comes from the botview; MAC=<url> overrides it)
//
// <workdir> holds what the scheduled Claude session copied from NullEdge's saved data:
//   botview.doc.json   the data/users/<id>/botview document ({"at":..,"json":"..."})
//   inbox.doc.json     optional: the data/users/<id>/inbox document (batches from earlier runs)
//   answers/<key>.json the models' answers to earlier questions
// Exit 10: needs.json lists questions for the models (prompt files in needs/); answer them, then run again.
// Exit 0:  batch.json holds this run's trades, closes, Alpaca order states and journal (an empty batch is fine).
// Prices, news and Alpaca orders go through your Mac's server at MAC; answers are cached so reruns replay the same run.

const fs = require('fs'), path = require('path'), crypto = require('crypto');
const dir = path.resolve(process.argv[2] || '.');
const P = f => path.join(dir, f), readJ = (f, d) => { try { return JSON.parse(fs.readFileSync(P(f), 'utf8')); } catch { return d; } };
const writeJ = (f, v) => fs.writeFileSync(P(f), JSON.stringify(v, null, 1));
const bvDoc = readJ('botview.doc.json');
if (!bvDoc?.json) { console.error('botview.doc.json is missing or has no "json" field. Open NullEdge once so it saves one.'); process.exit(1); }
// the link to your Mac: saved privately in NullEdge (More → Prices → Bots that run on their own), or MAC for testing
const MAC = process.env.MAC || JSON.parse(bvDoc.json).macUrl || '';
if (!/^https?:\/\/[^/]+\/mcp\/[A-Za-z0-9_-]{32,}$/.test(MAC)) { console.error('No link to your Mac: paste the NullEdge Data connector link in NullEdge under More → Prices → Bots that run on their own.'); process.exit(1); }

// one run = one fixed moment and one random seed, so every pass sees the same prompts and the same trade ids
const run = readJ('run.json') || { at: Date.now(), seed: crypto.randomInt(1, 2 ** 31) };
writeJ('run.json', run);
const RD = Date;
global.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(run.at); } static now() { return run.at; } };
let seed = run.seed; Math.random = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// the page, with a do-nothing DOM
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
let js = html.split('<script>').pop().split('</script>')[0].trim();
const el = () => new Proxy({ value: '', dataset: {}, style: {}, classList: { add() {}, remove() {}, toggle() {} }, contains: () => false, addEventListener() {}, scrollIntoView() {}, blur() {}, setAttribute() {}, querySelectorAll: () => [], querySelector: () => null }, { get: (o, k) => k in o ? o[k] : (k === 'textContent' || k === 'innerHTML' ? '' : undefined), set: (o, k, v) => (o[k] = v, true) });
Object.assign(global, { window: {}, location: { hash: '' }, history: { replaceState() {} }, addEventListener() {}, scrollTo() {}, ResizeObserver: class { observe() {} },
  document: { addEventListener() {}, activeElement: null, visibilityState: 'visible', querySelectorAll: () => [], querySelector: () => null, createElement: el },
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, matchMedia: () => ({ matches: true, addEventListener() {} }) });
js = js.replace('const $=s=>document.querySelector(s);', 'const _els={};const $=s=>_els[s]??=el();');
// the page's code sits in one block; hand its parts out from inside it
js = js.replace(/\}\s*$/, '\n;globalThis.__ne={get S(){return S},adopt,applyInbox,botRunAll,alpQueue,alpSend,fillPending,autoClose,marketOpen,setMcp:v=>{mcp=v},setSample:v=>{sample=v}};\n}');

// your Mac's server through the connector URL; every answer is cached in the workdir for the replays
const cache = readJ('cache.json', {});
async function rpc(tool, args) {
  const r = await fetch(MAC, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: tool, arguments: args } }), signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw { code: 'server_not_connected', message: `your Mac's server answered ${r.status}` };
  const j = await r.json(), res = j.result || {};
  if (j.error) return { isError: true, text: j.error.message };
  return { sc: res.structuredContent, text: res.content?.[0]?.text || '', isError: !!res.isError };
}
const mcpStub = { callTool: async (server, tool, args) => {
  if (server !== 'NullEdge Data') throw { code: 'server_not_connected', message: 'not available in the scheduled run' };
  const k = tool + ' ' + JSON.stringify(args);
  if (!(k in cache)) { cache[k] = await rpc(tool, args); writeJ('cache.json', cache); }
  const c = cache[k];
  if (c.isError) throw { code: 'tool_error', message: c.text };
  return { structuredContent: c.sc, content: [{ type: 'text', text: c.text }] };
} };

// the models: answered by the scheduled session (one sub-agent per question, on the matching model)
const needs = [], AGENT = { 'claude-opus-5-5': 'opus', 'claude-sonnet-5-5': 'sonnet', 'claude-haiku-5-5': 'haiku' };
const sampleStub = async (prompt, opts = {}) => {
  const key = crypto.createHash('sha256').update(String(opts.model) + '\n' + prompt).digest('hex').slice(0, 16);
  const f = P(`answers/${key}.json`);
  if (fs.existsSync(f)) return { text: fs.readFileSync(f, 'utf8'), modelApplied: opts.model };
  if (!needs.some(n => n.key === key)) needs.push({ key, model: AGENT[opts.model] || 'sonnet', modelId: opts.model, prompt });
  throw { code: 'need', message: 'waiting for an answer' };
};

(async () => {
  eval(js); // eslint-disable-line no-eval
  await new Promise(r => setTimeout(r, 50)); // the page's own start-up finishes first
  const ne = globalThis.__ne;
  ne.adopt(JSON.parse(bvDoc.json));
  const box = readJ('inbox.doc.json'); if (box) ne.applyInbox(box); // trades from earlier runs the page hasn't merged yet
  const S = () => ne.S, before = new Map(S().trades.map(t => [t.id, JSON.stringify(t)])), wasOpen = new Set(S().trades.filter(t => !t.closed).map(t => t.id)), watch0 = new Set(S().watch);
  ne.setMcp(mcpStub); ne.setSample(sampleStub);
  ne.fillPending(); ne.autoClose();
  let text = 'The US market is closed, so no run.';
  if (ne.marketOpen()) text = (await ne.botRunAll({ step: t => console.error('· ' + t) })).text;
  if (needs.length) {
    fs.mkdirSync(P('needs'), { recursive: true }); fs.mkdirSync(P('answers'), { recursive: true });
    for (const n of needs) fs.writeFileSync(P(`needs/${n.key}.txt`), n.prompt);
    writeJ('needs.json', needs.map(({ key, model, modelId }) => ({ key, model, modelId, prompt: `needs/${key}.txt`, answer: `answers/${key}.json` })));
    console.log(JSON.stringify({ status: 'needs', count: needs.length, models: needs.map(n => n.model) }));
    process.exit(10);
  }
  try { fs.rmSync(P('needs.json')); } catch { /* none */ }
  ne.alpQueue();
  let orders = null; if (S().alpOk) orders = await ne.alpSend(); // paper orders through your Mac; cached, so a rerun can't send twice
  const s = S(), batch = { at: run.at, text,
    trades: s.trades.filter(t => !before.has(t.id)),
    closes: s.trades.filter(t => wasOpen.has(t.id) && t.closed).map(t => ({ id: t.id, closed: t.closed })),
    alp: s.trades.filter(t => before.has(t.id) && t.alp && JSON.stringify(t.alp) !== JSON.stringify(JSON.parse(before.get(t.id)).alp)).map(t => ({ id: t.id, alp: t.alp })),
    runs: (s.runs || []).filter(r => r.run === run.at),
    watch: s.watch.filter(tk => !watch0.has(tk)) };
  writeJ('batch.json', batch);
  console.log(JSON.stringify({ status: 'done', text, newTrades: batch.trades.length, closes: batch.closes.length, alpaca: orders, bytes: JSON.stringify(batch).length }));
  process.exit(0);
})().catch(e => { console.error('runner failed:', e?.message || e?.code || e); process.exit(1); });
