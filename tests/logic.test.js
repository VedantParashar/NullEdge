const h=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');let js=h.split('<script>').pop().split('</script>')[0].trim();
const el=()=>new Proxy({value:'',dataset:{},contains:()=>false,addEventListener(){},scrollIntoView(){},blur(){}},{get:(o,k)=>k in o?o[k]:(k==='textContent'||k==='innerHTML'?'':undefined),set:(o,k,v)=>(o[k]=v,true)});
global.window={};global.document={addEventListener(){},activeElement:null,visibilityState:'visible',querySelectorAll:()=>[]};global.location={hash:''};global.ResizeObserver=class{observe(){}};global.history={replaceState(){}};global.addEventListener=()=>{};global.scrollTo=()=>{};global.localStorage={getItem:()=>null,setItem(){}};global.navigator={};
js=js.replace('const $=s=>document.querySelector(s);','const _els={};const $=s=>_els[s]??=el();');
js=js.replace(/render\(\);view\(location.hash.slice\(1\)\);\n}$/,`render();
// --- test scenario ---
S.px.SNDK={c:89.66,prev:85.36,d:'2026-11-30'};
const t={id:'u1',src:'me',ticker:'SNDK',S0:89.66,stake:20,opened:'2026-11-30',openedAt:Date.now()-864e5,legs:[{kind:'put',side:1,K:90,exp:'2026-12-11',prem:7.42,iv:impliedVol('put',7.42,89.66,90,yrsAt('2026-12-11',Date.now()-864e5))}]};
S.trades.push(t,...shadows(t));
console.log('lanes', S.trades.map(x=>x.src).join(','));
S.px.SNDK={c:80,prev:89.66,d:today()};
for(const x of S.trades){const r=pl(x),a=attrib(x);console.log(x.src.padEnd(9), r?r.net.toFixed(2):'-', r?.state, a?['p',a.p.toFixed(2),'t',a.t.toFixed(2),'v',a.v.toFixed(2)].join(' '):'')}
S.cfg.margin=20;console.log('house maxloss', maxLoss(S.trades.find(x=>x.src==='house')).toFixed(2), 'units', units(S.trades.find(x=>x.src==='house')).toFixed(3));
autoClose();console.log('stops closed?', S.trades.find(x=>x.src==='stops').closed?.why);
const r={id:'r1',on:true,name:'dip',trigger:{type:'daily_move',ticker:'*',pct:-5},legs:[{kind:'call',side:'long',strikePct:100,days:7}],stake:20};
S.watch=['SNDK'];S.px.SNDK.manual=false;S.rules.push(r);console.log('fire', fireCheck(r,'SNDK'));runRules();console.log('fire again', fireCheck(r,'SNDK'));
console.log('validate', (()=>{try{validate({trades:[{}]})}catch(e){return e.message}})());
render();console.log('render ok');
console.log('iv deepITM below intrinsic', impliedVol('put',9,80,90,.02), 'floor', impliedVol('call',0.0001,100,100,.1).toFixed(3), 'ceil', impliedVol('call',60,100,100,.1));
console.log('yrs 0dte', yrsAt(today(), Date.now()));
S.metric='pf';render();S.metric='win';render();console.log('metrics ok');
const me=S.trades.find(x=>x.src==='me');S.trades.find(x=>x.src==='me').closed=null;
console.log(csv().split(String.fromCharCode(10)).length,'csv lines');
S.hist.SNDK=[{d:'2026-12-10',c:70},{d:'2026-12-11',c:72},{d:'2026-12-14',c:75}];
const old={...me,id:'old',legs:[{...me.legs[0],exp:'2026-12-01'}],closed:null};S.trades.push(old);autoClose();console.log('expired settle no hist cover ->', old.closed?old.closed.S:'needsClose='+old.needsClose);
const late={...me,id:'late',legs:[{...me.legs[0],exp:'2026-12-12'}],closed:null};S.trades.push(late);
console.log('nv', neutralVol('SNDK').toFixed(3));
S.names.SNDK='SanDisk Corp.';for(const x of S.trades.filter(x=>['me','straddle','hold','house','cash'].includes(x.src)).slice(0,5))console.log('PLAIN',x.src,'|',plain(x));
S.tv.stat='open';renderHistory();console.log('history ok');
// off-hours bot trade → pending → filled at next open
const sun=Date.parse('2026-12-06T19:27:00Z'),fri=Date.parse('2026-12-04T16:39:00Z');
console.log('open fri 11:39 NY', marketOpen(fri), '| open sun', marketOpen(sun), '| next', nextSession(sun), '| mon 9:29 NY', marketOpen(Date.parse('2026-12-07T14:29:00Z')), '| mon 9:30', marketOpen(Date.parse('2026-12-07T14:30:00Z')), '| xmas', marketOpen(Date.parse('2026-12-25T16:00:00Z')), '| xmas eve 13:30', marketOpen(Date.parse('2026-12-24T18:30:00Z')));
const g={id:'g1',src:'c:opus',ticker:'GOOGL',S0:285.39,stake:20,fx:.92,opened:'2026-12-06',openedAt:sun,thesis:'x',legs:[{kind:'stock',side:1,K:0,exp:'2027-06-04',prem:285.39,iv:0}]};
S.trades.push(g);g.pending=nextSession(sun);console.log('pending pl', pl(g), '|', plain(g).slice(0,90));
S.hist.GOOGL=[{d:'2026-12-04',o:290,c:285.39},{d:'2026-12-07',o:281.1,c:283}];S.px.GOOGL={c:283,prev:285.39,d:'2026-12-07'};fillPending();
console.log('filled', g.S0, g.opened, new Date(g.openedAt).toISOString(), 'pnl', pl(g).net.toFixed(2));
// benchmark copy, dividends, split, chart maths
S.hist.SPY=[{d:'2026-12-04',o:734.11,c:728.08},{d:'2026-12-07',o:724.86,c:725.37}];S.px.SPY={c:725.37,prev:728.08,d:'2026-12-07'};
const j={id:'j1',src:'c:sonnet',ticker:'JPM',S0:319.18,stake:20,fx:.92,opened:'2026-12-04',openedAt:Date.parse('2026-12-04T16:39:00Z'),thesis:'x',legs:[{kind:'stock',side:1,K:0,exp:'2027-06-02',prem:319.18,iv:0}]};
S.trades.push(j);const sc=spyCopy(j);S.trades.push(sc);console.log('spy pending', sc.pending);fillPending();console.log('spy filled', sc.S0, 'pl', pl(sc).net.toFixed(3));
S.px.JPM={c:317.85,prev:320.91,d:'2026-12-07'};S.divs.JPM={list:[{d:'2027-01-06',amt:1.5},{d:'2026-12-05',amt:1.4}]};console.log('jpm div', divOf(j).toFixed(4), 'pl', pl(j).net.toFixed(3));
const sp={id:'s1',src:'me',ticker:'ABC',S0:400,stake:20,fx:1,opened:'2026-12-01',openedAt:0,legs:[{kind:'stock',side:1,K:0,exp:'2027-01-01',prem:400,iv:0}]};S.trades.push(sp);S.hist.ABC=[{d:'2026-12-01',o:100,c:101}];splitFix();console.log('split', sp.split, sp.S0);
S.eq=['c:sonnet'];console.log('markAt', markAt(j,'2026-12-04').toFixed(3), markAt(j,'2026-12-07').toFixed(3));
console.log('plain spy:', plain(j).slice(-160));
// real option price typed in: vol backed out, value matches the typed price, same contract in a copy gets it too
const o1={id:'o1',src:'me',ticker:'NVDA',S0:140,stake:20,fx:1,opened:'2026-12-07',openedAt:Date.now()-3600e3,legs:[{kind:'call',side:1,K:145,exp:'2027-01-15',prem:5,iv:.5}]},o2={...o1,id:'o2',src:'flip',legs:[{...o1.legs[0]}]};
S.trades.push(o1,o2);S.px.NVDA={c:142,prev:140,d:today(),at:Date.now()};console.log('mark err', setMark(o1,0,.5));const mErr=setMark(o1,0,6.4);
const v=bs('call',142,145,yrsAt('2027-01-15'),ivN(o1.legs[0],o1));if(mErr||Math.abs(v-6.4)>.02||o2.legs[0].ivNow!==o1.legs[0].ivNow)throw new Error('mark failed '+mErr+' '+v);console.log('mark ok', v.toFixed(2), (o1.legs[0].ivNow*100).toFixed(0)+'%');
// short-term expiries (run relative to the real today)
console.log('shortExp', today(), shortExp('SPY',0), shortExp('SPY',5), shortExp('NVDA',0), shortExp('NVDA',5), shortExp('NVDA',7));
for(const [tk,d] of [['SPY',0],['SPY',6],['NVDA',0],['NVDA',3],['NVDA',7]]){const e=shortExp(tk,d);if(e<today()||e>addDays(d+4)||!tradingDay(e))throw new Error('bad expiry '+tk+d+e)}
// Opus Short-term: up to 21 days, a Friday (or a daily-expiry ETF day) never past the limit
for(const [tk,d] of [['NVDA',10],['NVDA',14],['NVDA',21],['SPY',14],['SPY',21]]){const e=shortExp(tk,d,21);if(e<today()||e>addDays(21)||!tradingDay(e)||(tk==='NVDA'&&!['Friday','Thursday'].includes(dow(e))))throw new Error('bad 21-day expiry '+tk+d+e)}
// confidence scorecard + weekly facts
S.trades.push({id:'cb1',src:'c:opus',ticker:'NVDA',S0:140,stake:80,fx:1,opened:addDays(-3),openedAt:Date.now()-3*864e5,claude:{confidence:'high'},legs:[{kind:'stock',side:1,K:0,exp:addDays(200),prem:140,iv:0}]},
 {id:'cb2',src:'c:opus',ticker:'NVDA',S0:150,stake:50,fx:1,opened:addDays(-3),openedAt:Date.now()-3*864e5,claude:{confidence:'low'},legs:[{kind:'stock',side:1,K:0,exp:addDays(200),prem:150,iv:0}]});
const cs=confStats()['c:opus'];if(!(cs.high.n===1&&cs.low.n===1&&cs.high.ret>0&&cs.low.ret<0))throw new Error('conf '+JSON.stringify(cs));
const wf=weekFacts();if(!wf.lanes.some(l=>l.src==='c:opus'))throw new Error('week '+JSON.stringify(wf.lanes));console.log('conf+week ok', JSON.stringify(cs.high), wf.lanes.length+' lanes');
// currency guard: Bigdata.com prices foreign companies on their home exchange
const NL=String.fromCharCode(10),tbl=(id,c,row)=>['### '+id+' ('+c+')','','| Date | Open | High | Low | Close | Volume | Change % |','|---|---|---|---|---|---|---|',row].join(NL);
const ph=parseHist({payload:tbl('9417FE','TWD','| 2026-12-09 | 2110 | 2135 | 2100 | 2120 | 1 | 0 |')+NL+NL+tbl('672082','USD','| 2026-12-09 | 722.22 | 727.64 | 714.55 | 724.75 | 1 | 0 |')});
if(ph['9417FE'].ccy!=='TWD'||ph['672082'].ccy!=='USD'||ph['672082'][0].c!==724.75)throw new Error('ccy parse '+JSON.stringify(ph));
S.px.TSM={c:2120};S.hist.TSM=[{d:'2026-12-09',c:2120}];const tsmBot={id:'tb',src:'c:haiku',ticker:'TSM',S0:2130,stake:40,fx:.92,opened:'2026-12-08',openedAt:Date.now()-864e5,thesis:'x',legs:[{kind:'stock',side:1,K:0,exp:'2027-06-06',prem:2130,iv:0}]};S.trades.push(tsmBot,spyCopy(tsmBot));
if(!foreign('TSM',ph['9417FE'])||S.px.TSM||S.hist.TSM||S.bad.TSM!=='TWD')throw new Error('foreign flag');voidForeign('TSM');
if(!tsmBot.void||!S.trades.filter(x=>x.parent==='tb').every(x=>x.void))throw new Error('void foreign');if(foreign('SPY',ph['672082']))throw new Error('usd flagged');
console.log('ccy guard ok |',tsmBot.voidWhy);
console.log('clip', JSON.stringify(clip('The bounce played out. With two days left the position is closed to lock it in.',40)), JSON.stringify(clip('one two three four five six',12)));
// strict lookup: GOLD must not resolve to a foreign company that merely matched the search
mcp={callTool:async(sv,tool,a)=>({payload:[{results:a.query==='GOLD'?[{id:'1E0598',name:'Gold by Gold SA',listing_values:['XPAR:ALGLD'],listing_type:'PUBLIC'}]:[{id:'5FJWA4',name:'Invesco QQQ Trust',listing_values:['XNAS:QQQ']}]}]})};
delete S.ids.GOLD;delete S.ids.QQQ;Promise.all([lookupId('GOLD'),lookupId('QQQ')]).then(([g,q])=>{if(g!==null||q!=='5FJWA4')throw new Error('lookup '+g+' '+q);console.log('strict lookup ok')});
// breakevens and spread wording
const mkT=(legs,S0=100)=>({id:'b'+Math.random(),src:'me',ticker:'XYZ',S0,stake:20,fx:1,opened:today(),openedAt:Date.now(),legs:legs.map(l=>({iv:.4,...l}))});
const be=t=>breakevens(t).map(x=>+x.S.toFixed(2)+(x.up?'u':'d')).join(',');
const call=mkT([{kind:'call',side:1,K:100,exp:'2027-01-15',prem:5}]),strad=mkT([{kind:'call',side:1,K:100,exp:'2027-01-15',prem:5},{kind:'put',side:1,K:100,exp:'2027-01-15',prem:4}]);
const cspr=mkT([{kind:'call',side:1,K:100,exp:'2027-01-15',prem:5},{kind:'call',side:-1,K:110,exp:'2027-01-15',prem:2}]),sput=mkT([{kind:'put',side:-1,K:95,exp:'2027-01-15',prem:3}]);
const ironfly=mkT([{kind:'call',side:-1,K:100,exp:'2027-01-15',prem:5},{kind:'put',side:-1,K:100,exp:'2027-01-15',prem:5},{kind:'call',side:1,K:110,exp:'2027-01-15',prem:1},{kind:'put',side:1,K:90,exp:'2027-01-15',prem:1}]);
console.log('BE call',be(call),'| straddle',be(strad),'| call spread',be(cspr),'| short put',be(sput),'| iron fly',be(ironfly));
if(be(call)!=='105u'||be(strad)!=='91d,109u'||be(cspr)!=='103u'||be(sput)!=='92u'||be(ironfly)!=='92u,108d')throw new Error('breakevens wrong');
S.px.XYZ={c:100,prev:100,d:today()};
const ps=plain(strad),pi=plain(ironfly),pc=plain(cspr);console.log('PLAIN straddle |',ps);console.log('PLAIN ironfly |',pi);console.log('PLAIN spread |',pc);
if(!ps.includes('loses money at expiry if XYZ closes between '+String.fromCharCode(36)+'91.00')||!pi.includes('makes money at expiry only if XYZ closes between '+String.fromCharCode(36)+'92.00')||!pc.includes('call spread')||pc.includes('other legs'))throw new Error('plain spread/breakeven wording');
// expiry is the New York close whatever the device timezone; intraday rows never settle a trade
const iso=x=>new Date(x).toISOString();console.log('expAt', iso(expAt('2026-12-11')), iso(expAt('2027-07-09')), iso(expAt('2026-12-24')));
if(iso(expAt('2026-12-11'))!=='2026-12-11T21:00:00.000Z'||iso(expAt('2027-07-09'))!=='2027-07-09T20:00:00.000Z'||iso(expAt('2026-12-24'))!=='2026-12-24T18:00:00.000Z')throw new Error('expAt');
const ex='2026-12-04',intr={id:'intr',src:'me',ticker:'ZZZ',S0:100,stake:20,fx:1,opened:'2026-12-01',openedAt:Date.parse('2026-12-01T15:00:00Z'),legs:[{kind:'call',side:1,K:100,exp:ex,prem:3,iv:.4}]};S.trades.push(intr);
S.hist.ZZZ=[{d:'2026-12-03',c:101},{d:ex,c:104}];S.px.ZZZ={c:104,prev:101,d:ex,at:Date.parse('2026-12-04T19:00:00Z')};autoClose();
if(intr.closed||!intr.needsClose)throw new Error('settled on an intraday row');
S.px.ZZZ={c:106,prev:101,d:ex,at:Date.parse('2026-12-04T21:30:00Z')};S.hist.ZZZ=[{d:'2026-12-03',c:101},{d:ex,c:106}];autoClose();
if(intr.closed?.S!==106||intr.closed.date!==ex||Math.abs(intr.closed.V-6)>1e-9)throw new Error('settle after close '+JSON.stringify(intr.closed));console.log('settle ok', JSON.stringify(intr.closed));
// trading clock: a same-day option keeps losing value through the session; a weekend is one overnight
const ny=(d,h,m)=>nyAt(d,h*60+m),T10=yrsAt('2026-12-11',ny('2026-12-11',10,0)),T1555=yrsAt('2026-12-11',ny('2026-12-11',15,55)),Tfri=yrsAt('2026-12-14',ny('2026-12-11',15,0)),Tmon=yrsAt('2026-12-14',ny('2026-12-14',9,0));
const v10=bs('call',600,600,T10,.2),v1555=bs('call',600,600,T1555,.2);console.log('0DTE ATM 10:00',v10.toFixed(2),'15:55',v1555.toFixed(2),'| fri->mon days',(Tfri*252).toFixed(3),'mon pre-open',(Tmon*252).toFixed(3));
if(!(v1555<v10*.25)||Math.abs(Tfri*252-(.75/6.5+.25+.75))>1e-6||Math.abs(Tmon*252-1)>1e-6)throw new Error('trading clock');
// migration keeps today's value of an open option exactly
const mg={id:'mg',src:'me',ticker:'MGX',S0:100,stake:20,fx:1,opened:today(),openedAt:Date.now()-36e5,legs:[{kind:'call',side:1,K:102,exp:addDays(9),prem:2.5,iv:.45}]};S.px.MGX={c:101,prev:100,d:today()};S.trades.push(mg);
const T0=Math.max((expAt(mg.legs[0].exp)-Date.now())/31557600000,1/(252*6.5)),before=bsOld('call',101,102,T0,.45);S.clockV2=0;migrateClock(Date.now());const after=bs('call',101,102,yrsAt(mg.legs[0].exp),mg.legs[0].iv);
console.log('migration value',before.toFixed(4),'->',after.toFixed(4),'iv',mg.legs[0].iv.toFixed(3));if(Math.abs(before-after)>.002)throw new Error('migration moved the value');
// chance of profit = risk-neutral probability of finishing past the breakeven(s); time decay is negative for a long option
S.px.ODX={c:100,prev:100,d:today()};const oc={id:'oc',src:'me',ticker:'ODX',S0:100,stake:20,fx:1,opened:today(),openedAt:Date.now(),legs:[{kind:'call',side:1,K:100,exp:addDays(30),prem:4,iv:.3}]};
const os={...oc,id:'os',legs:[{kind:'call',side:1,K:100,exp:addDays(30),prem:4,iv:.3},{kind:'put',side:1,K:100,exp:addDays(30),prem:5,iv:.3}]};
const Tod=yrsAt(addDays(30)),ab=x=>N((Math.log(100/x)+(RATE-.045)*Tod)/(.3*Math.sqrt(Tod))),xc=odds(oc),xs2=odds(os);
console.log('odds call',xc.p.toFixed(4),'decay/day',xc.dec.toFixed(3),'| straddle',xs2.p.toFixed(4),'|',oddsText(oc));
if(Math.abs(xc.p-ab(104))>1e-3||!(xc.dec<0)||Math.abs(xs2.p-(1-(ab(91)-ab(109))))>1e-3||!oddsText(oc).includes('%'))throw new Error('odds');
// earnings: the earliest future date per ticker; warns only when it lands before expiry
S.earn={OLD:'2020-01-01'};keepEarn([{ticker:'ERN','release date':addDays(5)+' 08:00'},{ticker:'ERN','release date':addDays(2)},{ticker:'PAST','release date':'2020-01-01'}]);
if(S.earn.ERN!==addDays(2)||S.earn.PAST||S.earn.OLD)throw new Error('keepEarn '+JSON.stringify(S.earn));
const et=d=>({ticker:'ERN',legs:[{kind:'call',side:1,K:100,exp:d,prem:1,iv:.3}]});if(earnBefore(et(addDays(3)))!==addDays(2)||earnBefore(et(addDays(1))))throw new Error('earnBefore');
const one=mdRows(['## Apple Inc. (AAPL)','','| RELEASE DATE | EARNINGS CALL TIME | PERIOD |','|---|---|---|','| 2027-01-28 | 22:00 | Q1 2027 |'].join(String.fromCharCode(10))),many=mdRows(['## Earnings','| TICKER | COMPANY NAME | RELEASE DATE |','|-|-|-|','| MSFT | Microsoft | 2027-01-27 |'].join(String.fromCharCode(10)));
console.log('earnings rows',JSON.stringify(one),JSON.stringify(many));if(one[0].ticker!=='AAPL'||one[0]['release date']!=='2027-01-28'||many[0].ticker!=='MSFT')throw new Error('earnings table parse');
// data sources: the computer's server first; a missing one is skipped, an out-of-credits one is reported plainly
setTimeout(async()=>{const calls=[];let localUp=false;
  mcp={callTool:async(sv,tool,a)=>{calls.push(sv+':'+tool);
    if(sv==='host:nulledge-data'){if(!localUp)throw {code:'server_not_connected',message:'not here'};
      if(tool==='prices')return {structuredContent:{tickers:{KO:{currency:'USD',exchange:'NYQ',us:true,name:'The Coca-Cola Company',rows:[{d:'2026-12-09',o:96,h:97,l:95,c:96.08},{d:'2026-12-10',o:96,h:96,l:94,c:94.91}],dividends:[{d:'2026-12-01',amt:.53}]},SAPX:{currency:'EUR',exchange:'GER',us:false,name:'x',rows:[{d:'2026-12-10',o:1,h:1,l:1,c:200}]},BAD:{error:'404'}}},content:[]};
      if(tool==='news')return {content:[{type:'text',text:JSON.stringify({items:[{title:'Coke rises',url:'https://example.com/a',source:'Wire',published:'2026-12-10 14:00',summary:'s'}]})}]};
      if(tool==='earnings')return {payload:{earnings:[{ticker:'KO',date:'2027-02-10',time:'pre-market'}]}}}
    if(sv==='NullEdge Data')throw {code:'server_not_connected',message:'no connector'};
    if(tool==='find_securities')throw {code:'tool_error',message:"You've used up your credits. Go to Bigdata"};
    throw {code:'tool_error',message:'unexpected '+tool}}};
  S.dsrc='auto';srcDown={};let e0=null;try{await getHist(['KO'],'2026-12-01')}catch(e){e0=e}
  if(e0?.src!=='local'||calls.some(c=>c.includes('find_securities')))throw new Error('default must not touch Bigdata '+calls);
  S.dsrc='both';srcDown={};let err=null;try{await getHist(['KO'],'2026-12-01')}catch(e){err=e}
  if(!err||err.src!=='bigdata'||!srcDown.local||!srcDown.bigdata||!mcpMsg(err).includes('out of credits'))throw new Error('fallback '+JSON.stringify(err)+' '+calls);
  console.log('sources: local missing, bigdata out of credits ->',mcpMsg(err).slice(0,60));
  localUp=true;S.dsrc='auto';srcDown={};const h=await getHist(['KO','SAPX','BAD'],'2026-12-01');
  if(lastSrc!=='local'||h.KO.length!==2||h.KO.ccy!=='USD'||!foreign('SAPX',h.SAPX)||h.BAD||S.names.KO!=='The Coca-Cola Company'||S.divs.KO.list[0].amt!==.53)throw new Error('local prices '+JSON.stringify(h));
  const nw=await loadNews('KO','2026-12-10'),er=await getEarn(['KO']);
  if(nw[0].h!=='Coke rises'||nw[0].url!=='https://example.com/a'||er[0]['release date']!=='2027-02-10'||er[0].ticker!=='KO')throw new Error('local news/earnings');
  S.dsrc='bigdata';srcDown={};let e2=null;try{await getHist(['KO'],'2026-12-01')}catch(e){e2=e}if(e2?.src!=='bigdata')throw new Error('bigdata only');S.dsrc='auto';
  console.log('sources ok: local prices, news, earnings; choice respected');
  // bot runs: every call to the computer's server starts at the click, before anything is awaited
  const seen=[];mcp={callTool:async(sv,tool,a)=>{seen.push(tool);if(tool==='prices')return {payload:{tickers:Object.fromEntries(a.tickers.map(tk=>[tk,{currency:'USD',us:true,rows:Array.from({length:8},(_,i)=>({d:dAdd(today(),i-7),o:10,h:11,l:9,c:10+i}))}]))}};
    if(tool==='news')return a.tickers?{payload:{byTicker:{NVDA:[{title:'Nvidia up',url:'https://x.com/n',source:'W',published:today()+' 10:00'}]}}}:{payload:{items:[]}};if(tool==='earnings')return {payload:{earnings:[{ticker:'NVDA',date:addDays(9)}]}}}};
  srcDown={};const pf=botPrefetch();const started=[...seen];await pf;
  if(['prices','news','earnings'].some(x=>!started.includes(x))||S.px.NVDA?.c!==17||newsCache['NVDA|'+today()]?.[0]?.h!=='Nvidia up'||S.earn.NVDA!==addDays(9))throw new Error('prefetch '+started+' '+JSON.stringify(S.px.NVDA));
  mcp={callTool:async()=>{throw {code:'tool_error',message:'This tool only runs right after you act in this Artifact — click into the Artifact'}}};srcDown={};let ge=null;try{await getHist(['ZZZ'],addDays(-5))}catch(e){ge=e}
  if(!gestureErr(ge)||!srcDown.local)throw new Error('gesture');
  let ns=null;try{await getHist(['ZZZ'],addDays(-5))}catch(e){ns=e}if(ns?.code!=='no_source'||!ns.message.includes('your computer: needed a fresh tap'))throw new Error('no-source message '+ns?.message);console.log('all sources out ->',ns.message);console.log('bot prefetch ok: calls started at click',started.join(','))},50);
// your real exit: XTB AVGO 330 call, 0.03 contracts bought at 6.015, sold at 14.863 → +24.62 EUR at the broker
{const fee0=S.cfg.fee;S.cfg.fee=0;const op=new Date('2026-12-10T17:11').getTime(),cl=new Date('2026-12-11T16:59').getTime();
 const av={id:'avx',src:'me',ticker:'AVGX',S0:320,stake:+(0.03*100*6.015*0.9266).toFixed(2),fx:.9266,opened:'2026-12-10',openedAt:op,legs:[{kind:'call',side:1,K:330,exp:'2026-12-11',prem:6.015,iv:.4}]},
   tw={id:'avx-tw',src:'spy',parent:'avx',ticker:'SPY',S0:600,stake:av.stake,fx:.9266,opened:'2026-12-10',openedAt:op,legs:[{kind:'stock',side:1,K:0,exp:'2026-12-11',prem:600,iv:0}]};
 S.hist.AVGX=[{d:'2026-12-11',o:330,h:346,l:329,c:344.9}];S.hist.SPY=[...(S.hist.SPY||[]),{d:'2026-12-11',o:600,h:606,l:599,c:604}];S.trades.push(av,tw);
 closeMine(av,14.863,cl);console.log('your exit',JSON.stringify(av.closed),'net',pl(av).net.toFixed(2),'twin closed',!!tw.closed);
 if(!av.closed?.manual||av.closed.V!==14.863||Math.abs(pl(av).net-24.62)>.06||!tw.closed||sellForm(av)!=='')throw new Error('closeMine');
 // the same trade wrongly settled at expiry (intrinsic 20.55): your real exit replaces it, and the twin and copies settle again at that moment
 const av2={...av,id:'avy',closed:{date:'2026-12-11',at:cl+5*36e5,S:350.55,V:20.55,auto:true,why:'expiry'}},tw2={...tw,id:'avy-tw',parent:'avy',closed:{date:'2026-12-11',at:cl+5*36e5,S:706.5,V:706.5,auto:true,why:'expiry'}},
   st2={...av,id:'avy-st',src:'stops',parent:'avy',closed:{date:'2026-12-11',at:cl-6*36e5,S:318,V:1.7,why:'stop'}},ho2={...av,id:'avy-ho',src:'hold',parent:'avy',legs:[{kind:'stock',side:1,K:0,exp:'2026-12-11',prem:320,iv:0}],closed:{date:'2026-12-11',at:cl+5*36e5,S:350.55,V:350.55,auto:true,why:'expiry'}};
 S.trades.push(av2,tw2,st2,ho2);if(!sellForm(av2).includes('Correct the exit'))throw new Error('fix form');closeMine(av2,14.863,cl);
 console.log('corrected',av2.closed.V,pl(av2).net.toFixed(2),'twin',tw2.closed.why,'stops kept',st2.closed.why,'hold',ho2.closed.why);
 if(av2.closed.V!==14.863||av2.closed.auto||tw2.closed.auto||tw2.closed.at!==cl||st2.closed.why!=='stop'||ho2.closed.at!==cl)throw new Error('correct expiry exit');
 S.trades=S.trades.filter(x=>!x.id.startsWith('avx')&&!x.id.startsWith('avy'));S.cfg.fee=fee0}
// Alpaca mirror: a bot's stock buy is sent at the tap, its fill replaces the estimate, and its sale follows
setTimeout(async()=>{const sent=[];S.alpOk=true;
  const bt={id:'alp1',src:'c:opus',ticker:'KOX',S0:95,stake:92,fx:.92,opened:today(),openedAt:Date.now(),thesis:'',legs:[{kind:'stock',side:1,K:0,exp:addDays(60),prem:95,iv:0}]};
  bt.alp={buy:{cid:'ne-alp1-b',usd:+(bt.stake/fxOf(bt)).toFixed(2),st:'queued'}};S.trades.push(bt);
  const opt={...bt,id:'alp2',legs:[{kind:'call',side:1,K:100,exp:addDays(30),prem:2,iv:.3}]};if(alpStock(opt)||!alpStock(bt))throw new Error('alpStock');
  mcp={callTool:async(sv,tool,a)=>{sent.push(tool+':'+(a.side||'')+':'+(a.notional||a.qty||''));if(tool==='paper_order')return {structuredContent:{order:{id:'id-'+a.side,client_order_id:a.client_order_id,status:'accepted'}}}}};
  let r=await alpSend();if(r.ok!==1||bt.alp.buy.st!=='sent'||sent[0]!=='paper_order:buy:100')throw new Error('alp send '+sent+JSON.stringify(bt.alp));
  alpSync({account:{equity:'100000',cash:'99900'},orders:[{id:'id-buy',client_order_id:'ne-alp1-b',status:'filled',filled_avg_price:'96.50',filled_qty:'1.036',filled_at:new Date().toISOString()}]});
  if(bt.legs[0].prem!==96.5||bt.S0!==96.5||bt.alp.buy.qty!==1.036)throw new Error('alp buy fill '+JSON.stringify(bt));
  S.px.KOX={c:99,d:today(),at:Date.now()};const at=Date.now();bt.closed={date:today(),at,S:99,V:valAt(bt,99,at),why:'sold'};alpQueue();
  if(bt.alp.sell?.qty!==1.036||alpTodo().length!==1)throw new Error('alp queue sell');
  mcp={callTool:async()=>{throw {code:'tool_error',message:'Alpaca answered 403'}}};r=await alpSend();if(bt.alp.sell.st!=='failed'||alpTodo().length!==1)throw new Error('failed sale must be retried');
  mcp={callTool:async(sv,tool,a)=>{sent.push(tool+':'+a.side+':'+a.qty+':'+a.client_order_id);return {structuredContent:{order:{id:'id-s',client_order_id:a.client_order_id}}}}};r=await alpSend();
  alpSync({account:{equity:'100002',cash:'100002'},orders:[{id:'id-s',client_order_id:'ne-alp1-s-1',status:'filled',filled_avg_price:'98.80',filled_qty:'1.036',filled_at:new Date().toISOString()}]});
  console.log('alpaca mirror',sent.join(' '),'net',pl(bt).net.toFixed(2),alpChip(bt));
  if(bt.closed.S!==98.8||!bt.closed.fill||alpTodo().length||!alpChip(bt).includes('98.80'))throw new Error('alp sale fill '+JSON.stringify(bt));
  // a buy never sent before the bot sold is dropped, not sent late
  const b2={...bt,id:'alp3',alp:{buy:{cid:'ne-alp3-b',usd:50,st:'queued'}},closed:{...bt.closed}};S.trades.push(b2);alpQueue();if(b2.alp.buy.st!=='dropped'||alpTodo().length)throw new Error('alp drop');
  S.trades=S.trades.filter(x=>!x.id.startsWith('alp'));S.alpOk=false},80);
// minute candles: the latest session only for 1m, times shifted to the device's timezone
setTimeout(async()=>{const calls=[];mcp={callTool:async(sv,tool,a)=>{calls.push(tool+':'+a.timeframe);return {structuredContent:{bars:{NVDA:[{t:'2026-12-10T20:59:00Z',o:1,h:1,l:1,c:1},{t:'2026-12-11T14:30:00Z',o:125,h:126,l:124,c:125.5},{t:'2026-12-11T14:31:00Z',o:125.5,h:127,l:125,c:126.8}]}}}}};
  chRange='m1';const r1=await chBars('NVDA','m1'),r5=await chBars('NVDA','m5');chRange=3;
  const exp=Date.parse('2026-12-11T14:30:00Z')/1e3-new Date(Date.parse('2026-12-11T14:30:00Z')).getTimezoneOffset()*60;
  console.log('minute candles',calls.join(','),r1.length,r5.length);if(r1.length!==2||r5.length!==3||r1[0].d!==exp||r1[1].c!==126.8||calls[0]!=='bars:1Min'||calls[1]!=='bars:5Min')throw new Error('chBars '+JSON.stringify(r1))},90);
// chart search: a ticker, or a company name NullEdge has seen
{const n0=S.names;S.names={...n0,AAPL:'Apple Inc.',KO:'Coca-Cola Company'};const r=['apple','Coca','nvda','brk-b','MSFT','  aapl  '].map(chFind);console.log('chart search',r.join(','));
 if(r.join(',')!=='AAPL,KO,NVDA,BRK-B,MSFT,AAPL')throw new Error('chFind '+r);S.names=n0}
// phone: with no desktop server, calls go to the NullEdge Data connector and stay there
setTimeout(async()=>{const seen=[];const m0=mcp;mcp={callTool:async(sv,tool)=>{seen.push(sv);if(sv==='host:nulledge-data')throw {code:'server_not_connected'};return {structuredContent:{ok:tool}}}};lxVia='';
  const a=await callL('quotes',{}),b=await callL('bars',{});console.log('remote route',seen.join(','));
  if(a.structuredContent.ok!=='quotes'||seen.join(',')!=='host:nulledge-data,NullEdge Data,NullEdge Data'||lxVia!=='remote')throw new Error('remote route '+seen);
  seen.length=0;mcp={callTool:async(sv)=>{seen.push(sv);throw {code:'tool_error',message:'boom'}}};lxVia='';let er=null;try{await callL('quotes',{})}catch(e){er=e}
  if(er?.code!=='tool_error'||seen.join(',')!=='host:nulledge-data')throw new Error('a real tool error must not fall through '+seen);mcp=m0;lxVia=''},95);
// scheduled bots: their batches land in the inbox and are applied once; the bot view stays small and secret-free in backups
{const t0=S.trades.length,nb={id:'ib1',src:'c:opus',ticker:'IBX',S0:50,stake:60,fx:.92,opened:today(),openedAt:Date.now(),thesis:'t',legs:[{kind:'stock',side:1,K:0,exp:addDays(90),prem:50,iv:0}]},tw={...nb,id:'ib2',src:'spy',parent:'ib1',ticker:'SPY',S0:700,legs:[{kind:'stock',side:1,K:0,exp:addDays(90),prem:700,iv:0}]};
 const box={probe:1,b100:{trades:[nb,tw,{id:'bad',ticker:'X'}],runs:[{src:'c:opus',act:'buy',tk:'IBX'}],watch:['IBX']},b200:JSON.stringify({closes:[{id:'ib1',closed:{date:today(),at:Date.now(),S:55,V:55}}]})};
 const r1=applyInbox(box),r2=applyInbox(box);console.log('inbox applied',r1.n,'then',r2.n,'done',S.inboxDone.join(','));
 if(r1.n!==3||r2.n!==0||S.trades.length!==t0+2||!S.trades.find(x=>x.id==='ib1').closed||!S.watch.includes('IBX'))throw new Error('applyInbox');
 S.macUrl='https://mac.example.ts.net/mcp/'+'k'.repeat(32);const bv=JSON.parse(botView());if(bv.macUrl!==S.macUrl||!bv.trades.some(x=>x.id==='ib1')||'hist' in bv||exportObj().data.macUrl)throw new Error('botView '+Object.keys(bv));
 S.trades=S.trades.filter(x=>!x.id.startsWith('ib'));S.watch=S.watch.filter(x=>x!=='IBX');delete S.macUrl;S.inboxDone=[]}
// accounts: the Real money view counts only your real trades and their twins and copies; the bots always count
{const mk=(id,acct)=>({id,src:'me',acct,ticker:'ACX',S0:100,stake:20,fx:1,opened:today(),openedAt:Date.now()-36e5,legs:[{kind:'stock',side:1,K:0,exp:addDays(30),prem:100,iv:0}]});
 S.px.ACX={c:110,prev:100,d:today()};const r1=mk('ac1','real'),p1=mk('ac2'),c1={...p1,id:'ac2c',src:'hold',parent:'ac2'},b1={...p1,id:'ac3',src:'c:opus'};S.trades.push(r1,p1,c1,b1);
 const n=v=>{S.acctView=v;const st=stats();return [st.me?.n||0,st.hold?.n||0,st['c:opus']?.n||0].join('/')};const all=n('all'),real=n('real'),prac=n('practice');S.acctView='all';
 console.log('accounts me/hold/opus  all',all,'real',real,'practice',prac);const A=all.split('/').map(Number),R=real.split('/').map(Number),P=prac.split('/').map(Number);if(R[0]!==1||P[0]!==A[0]-1||R[1]!==0||P[1]!==A[1]||R[2]!==A[2]||P[2]!==A[2]||acctOf(c1)!=='practice'||acctOf(b1)!==null)throw new Error('accounts');
 S.trades=S.trades.filter(x=>!x.id.startsWith('ac'))}
// a bot's cash: bankroll + realised P&L - stakes tied up in open trades; voided trades don't count
S.cfg.botBank=500;const bo={id:'bo',src:'c:test',ticker:'ODX',S0:100,stake:120,fx:1,opened:today(),legs:[{kind:'stock',side:1,K:0,exp:addDays(30),prem:100,iv:0}]},
  bc={...bo,id:'bc',stake:50,closed:{date:today(),at:Date.now(),S:110,V:110}},bv={...bo,id:'bv',stake:300,void:true};S.trades.push(bo,bc,bv);
console.log('bot cash',botCash('c:test').toFixed(2),'closed pnl',pl(bc).net.toFixed(2));if(Math.abs(botCash('c:test')-(500-120+pl(bc).net))>1e-9||!(pl(bc).net>0))throw new Error('botCash');
S.trades=S.trades.filter(x=>x.src!=='c:test');
// the S&P twin fills at the open or the close of its day, whichever is nearer the trade
S.hist.SPY=[{d:'2026-12-03',o:600,h:612,l:598,c:610}];const tw=f=>({id:'tw'+f,src:'spy',ticker:'SPY',S0:1,stake:20,fx:1,opened:'2026-12-03',pending:'2026-12-03',fillAt:nyAt('2026-12-03',f),legs:[{kind:'stock',side:1,K:0,exp:'2026-12-10',prem:0,iv:0}]});
const twA=tw(600),twB=tw(900);S.trades.push(twA,twB);fillPending();console.log('twin fills',twA.S0,twB.S0,twB.filledAtClose);
if(twA.S0!==600||twB.S0!==610||!twB.filledAtClose||twB.openedAt!==nyAt('2026-12-03',900)||twA.pending||twB.fillAt)throw new Error('twin fill time');
}`);
eval(js);
