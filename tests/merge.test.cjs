// self-check: two open copies saving over each other keep both copies' trades; closed beats open; deleted stays deleted
const fs=require("fs"),src=fs.readFileSync(__dirname+"/../index.html","utf8");
const pick=n=>src.match(new RegExp('^(?:const|function) '+n+'[^\\n]*(?:\\n(?!const |function |async |let |//)[^\\n]*)*','m'))[0];
const f=new Function('S',['rankT','mergeIn'].map(pick).join('\n')+';return mergeIn');
const T=(id,x={})=>({id,src:'c:opus7',ticker:'X',legs:[{side:1}],...x});
// phone copy (B): AVGO still open, NKE bought later. Laptop copy (A): AVGO sold, MSTR and JPM bought.
const S={trades:[T('mu'),T('avgo'),T('nke'),T('del')],runs:[{run:2,src:'c:opus7',tk:'NKE',act:'buy',at:2}],watch:['NKE'],inboxDone:['b2'],gone:['del']};
const A={trades:[T('mu'),T('avgo',{closed:{at:1,V:5}}),T('mstr'),T('jpm290'),T('mstrTwin',{parent:'mstr',src:'spy'}),T('del'),T('old',{parent:'del'})],runs:[{run:1,src:'c:opus7',tk:'MSTR',act:'buy',at:1}],watch:['MSTR'],inboxDone:['b1']};
const n=f(S)(A),id=x=>S.trades.find(t=>t.id===x);
const ok=(c,m)=>{if(!c)throw new Error(m)};
ok(id('mstr')&&id('jpm290')&&id('mstrTwin'),'trades only the other copy had are kept');
ok(id('nke'),'our own new trade stays');
ok(id('avgo').closed?.V===5,'a sale on the other copy closes our open copy');
ok(!id('del')&&!id('old'),'a deleted trade and its copies stay deleted');
ok(S.runs.length===2&&S.inboxDone.length===2&&S.watch.includes('MSTR'),'runs, inbox and watchlist merged');
ok(f(S)(A)===0,'merging the same copy again changes nothing');
console.log('merge ok:',n,'changes;',S.trades.map(t=>t.id).join(','));
// a bot sale whose batch was already marked done still closes a trade that is open in this copy
{const code=['FREEBOTS','notBuyOnly','BUYONLY_AT','voidSpreads','applyInbox'].map(pick).join('\n'),S={trades:[T('qqq',{S0:1,stake:1,legs:[{side:1,kind:'call'}]})],inboxDone:['b1'],watch:[]};
 const box={b1:{closes:[{id:'qqq',closed:{date:'2026-12-16',at:1,S:1,V:2,why:'sold'}}]}},r=new Function('S',code+';return applyInbox')(S)(box);
 ok(S.trades[0].closed?.V===2&&r.n===1,'a done batch still closes an open trade');}
// the saved copy round-trips through gzip and is small enough
(async()=>{const P=new Function(['pack','unpack'].map(n=>src.match(new RegExp('^async function '+n+'[^\\n]*(?:\\n(?!const |function |async |let |//)[^\\n]*)*','m'))[0]).join('\n')+';return {pack,unpack}')();
  const big=JSON.stringify({trades:Array.from({length:400},(_,i)=>T('t'+i,{why:'Opus Short-term: the relief rally has played out — €'+i}))});
  const d=await P.pack(big,1),back=await P.unpack(d);ok(d.z&&back===big,'gzip round-trip');ok(await P.unpack({json:'{"a":1}'})==='{"a":1}','old plain copies still read');
  console.log('pack ok:',big.length,'→',JSON.stringify(d).length)})().catch(e=>{console.error(e);process.exit(1)});
// trades that arrive through the inbox can be closed later, even though the store hands back frozen objects
{const code=['FREEBOTS','notBuyOnly','BUYONLY_AT','voidSpreads','applyInbox'].map(pick).join('\n'),S={trades:[],inboxDone:[],watch:[]};
 const freeze=o=>{if(o&&typeof o==='object'){Object.values(o).forEach(freeze);Object.freeze(o)}return o};
 const box=freeze({b9:{trades:[T('amzn',{S0:259,stake:50,legs:[{side:1,kind:'call',K:260}]})]}});
 new Function('S',code+';return applyInbox')(S)(box);const t=S.trades.find(x=>x.id==='amzn');t.closed={V:1};t.void=true;
 ok(t.closed?.V===1&&t.void===true,'an inbox trade can be closed and voided');}
// a withdrawal lowers a bot's free cash only, and reaches the other device
{const S={cfg:{botBank:500},trades:[T('w1',{src:'c:opus',stake:60}),T('w2',{src:'c:opus',stake:40,closed:{V:0}})],flows:[{id:'f1',src:'c:opus',at:1,amt:-200}],inboxDone:[],watch:[],runs:[],gone:[]};
 const cash=new Function('S','pl',pick('botCash')+';return botCash')(S,t=>({net:t.id==='w2'?-40:0}));
 ok(cash('c:opus')===500-200-60-40&&cash('c:sonnet')===500,'withdrawal comes off free cash');
 const B={...S,flows:[],trades:[]},m=new Function('S',['rankT','mergeIn'].map(pick).join('\n')+';return mergeIn')(B);m({trades:[],flows:S.flows});m({trades:[],flows:S.flows});
 ok(B.flows.length===1,'withdrawals merge once');}
// whole contracts: units follow the contract count, and an iron condor risks its width minus the credit
{const f=new Function('S',['net','units','riskPS'].map(pick).join('\n')+'\nconst bs=(k,x,K)=>k==="call"?Math.max(x-K,0):Math.max(K-x,0),fxOf=t=>t.fx,marginPS=()=>99;return {units,riskPS}')({cfg:{}});
 const ic={S0:64,fx:1,stake:95,contracts:1,legs:[{kind:'put',side:-1,K:62,prem:.07},{kind:'put',side:1,K:61,prem:.02},{kind:'call',side:-1,K:66,prem:0},{kind:'call',side:1,K:67,prem:0}]};
 ok(f.units(ic)===100,'1 contract = 100 units');ok(Math.abs(f.riskPS(ic)-0.95)<1e-9,'condor risk = width - credit');
 ok(f.riskPS({S0:64,legs:[{kind:'call',side:-1,K:66,prem:1}]})===Infinity,'naked call has open risk');}
