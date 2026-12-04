const h=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');let js=h.split('<script>').pop().split('</script>')[0].trim();
const el=()=>new Proxy({value:'',dataset:{},contains:()=>false,addEventListener(){},scrollIntoView(){},blur(){}},{get:(o,k)=>k in o?o[k]:(k==='textContent'||k==='innerHTML'?'':undefined),set:(o,k,v)=>(o[k]=v,true)});
global.window={};global.document={addEventListener(){},activeElement:null,visibilityState:'visible'};global.localStorage={getItem:()=>null,setItem(){}};global.navigator={};
js=js.replace('const $=s=>document.querySelector(s);','const _els={};const $=s=>_els[s]??=el();');
js=js.replace(/render\(\);\n}$/,`render();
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
}`);
eval(js);
