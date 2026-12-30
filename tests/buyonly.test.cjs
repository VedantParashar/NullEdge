// self-check: a scheduled-run spread is refused with its SPY twin; an existing post-rule spread is voided, an older one kept
const fs=require("fs"),src=fs.readFileSync(__dirname+"/../index.html","utf8");
const pick=n=>src.match(new RegExp('^(?:const|function) '+n+'[^\\n]*(?:\\n(?!const |function |async |let )[^\\n]*)*','m'))[0];
const code=['FREEBOTS','notBuyOnly','BUYONLY_AT','voidSpreads','applyInbox'].map(pick).join('\n');
const S={trades:[{id:'old',src:'c:opus7',openedAt:Date.UTC(2026,11,14,10),legs:[{side:1},{side:-1}]},{id:'nke',src:'c:opus',openedAt:Date.UTC(2026,11,14,14,50),legs:[{side:1},{side:-1}]},{id:'tw',parent:'nke',src:'spy',legs:[{side:1}]}],runs:[],watch:[],inboxDone:[]};
const f=new Function('S',code+';return applyInbox');
const ap=f(S);
const r=ap({b1:{trades:[{id:'sp',src:'c:opus',ticker:'X',S0:1,stake:1,legs:[{side:1},{side:-1}]},{id:'sp2',parent:'sp',src:'spy',ticker:'SPY',S0:1,stake:1,legs:[{side:1}]},{id:'ok',src:'c:opus',ticker:'Y',S0:1,stake:1,legs:[{side:1,kind:'call'}]},{id:'st',src:'c:opus7',ticker:'Z',S0:1,stake:1,legs:[{side:1,kind:'call'},{side:-1,kind:'call'}]}]}});
const by=id=>S.trades.find(t=>t.id===id);
if(!(!by('sp')&&!by('sp2')))throw new Error('spread from inbox refused');
if(!(by('ok')))throw new Error('single call accepted');
if(!(by('nke').void&&by('tw').void))throw new Error('post-rule spread voided');
if(!(!by('old').void))throw new Error('older spread kept');
if(!(by('st')&&!by('st').void))throw new Error('Opus Short-term spread accepted');
console.log('voidSpreads ok',r);
