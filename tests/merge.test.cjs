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
