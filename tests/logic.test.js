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
for(const [tk,d] of [['SPY',0],['SPY',6],['NVDA',0],['NVDA',3],['NVDA',7]]){const e=shortExp(tk,d);if(e<today()||e>addDays(7)||!tradingDay(e))throw new Error('bad expiry '+tk+d+e)}
// confidence scorecard + weekly facts
S.trades.push({id:'cb1',src:'c:opus',ticker:'NVDA',S0:140,stake:80,fx:1,opened:addDays(-3),openedAt:Date.now()-3*864e5,claude:{confidence:'high'},legs:[{kind:'stock',side:1,K:0,exp:addDays(200),prem:140,iv:0}]},
 {id:'cb2',src:'c:opus',ticker:'NVDA',S0:150,stake:50,fx:1,opened:addDays(-3),openedAt:Date.now()-3*864e5,claude:{confidence:'low'},legs:[{kind:'stock',side:1,K:0,exp:addDays(200),prem:150,iv:0}]});
const cs=confStats()['c:opus'];if(!(cs.high.n===1&&cs.low.n===1&&cs.high.ret>0&&cs.low.ret<0))throw new Error('conf '+JSON.stringify(cs));
const wf=weekFacts();if(!wf.lanes.some(l=>l.src==='c:opus'))throw new Error('week '+JSON.stringify(wf.lanes));console.log('conf+week ok', JSON.stringify(cs.high), wf.lanes.length+' lanes');
}`);
eval(js);
