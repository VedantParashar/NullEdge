// screenshot import: an XTB closed-position screen (no matching open trade) logs the trade with its
// exact open time, a stake worked out from Volume, and closes it at the close price, in one save
const h=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');let js=h.split('<script>').pop().split('</script>')[0].trim();
const el=()=>new Proxy({value:'',dataset:{},contains:()=>false,addEventListener(){},scrollIntoView(){},blur(){},click(){}},{get:(o,k)=>k in o?o[k]:(k==='textContent'||k==='innerHTML'?'':undefined),set:(o,k,v)=>(o[k]=v,true)});
global.window={};global.document={addEventListener(){},activeElement:null,visibilityState:'visible',querySelectorAll:()=>[]};global.location={hash:''};global.ResizeObserver=class{observe(){}};global.history={replaceState(){}};global.addEventListener=()=>{};global.scrollTo=()=>{};global.localStorage={getItem:()=>null,setItem(){}};global.navigator={};
js=js.replace('const $=s=>document.querySelector(s);','const _els={};const $=s=>_els[s]??=el();');
const before=js.length;
js=js.replace(/render\(\);view\(location.hash.slice\(1\)\);\n}$/,`render();loaded=true;
(async()=>{await new Promise(r=>setTimeout(r,50));const od=addDays(-1);S.px.JPM={c:301,prev:302,d:today()};
  const oT=new Date(od+'T16:34:28').getTime(),bar=(c,dt)=>({t:new Date(oT-dt).toISOString(),o:c,h:c,l:c,c});
  mcp={callTool:async()=>({structuredContent:{bars:{JPM:[bar(296,6e4),bar(297.5,2e4),bar(299,-6e4)],SPY:[bar(701,2e4)]}}})};
  let seen=0;sample={json:async(p,o)=>(seen=o.images.length,{ticker:'JPM',underlying:null,stake:null,contracts:0.05,openDate:od,openTime:'16:34:28',fx:0.93027,thesis:'',
    legs:[{kind:'put',side:'long',strike:300,expiry:addDays(3),premium:4.812}],closed:{price:6.484,date:od,time:'18:14:05'},account:null,warnings:[]}),limits:async()=>({images:true})};
  await $('#shotIn').onchange({target:{files:[{},{}],value:''}});
  $('#save').onclick();
  const t=S.trades.find(x=>x.src==='me'&&x.ticker==='JPM');
  if(seen!==2)throw new Error('both screenshots should be sent, got '+seen);
  if(!t)throw new Error('not logged: '+$('#nlNote').textContent+' | '+$('#fSum').textContent);
  const want=new Date(od+'T16:34:28').getTime();
  if(t.openedAt!==want)throw new Error('open time '+new Date(t.openedAt).toISOString());
  if(t.S0!==297.5)throw new Error('entry price should be the minute price at 16:34, got '+t.S0);
  const tw=S.trades.find(x=>x.parent===t.id&&x.src==='spy');if(tw.S0!==701||tw.pending)throw new Error('SPY twin '+JSON.stringify(tw));
  if(Math.abs(t.stake-22.38)>0.01)throw new Error('stake '+t.stake);
  if(t.closed?.S==null&&t.closed?.V==null||t.closed.at!==new Date(od+'T18:14:05').getTime())throw new Error('not closed '+JSON.stringify(t.closed));
  console.log('shot ok: stake',t.stake,'closed',JSON.stringify(t.closed),'net',pl(t).net.toFixed(2));
})().catch(e=>{console.error(e);process.exit(1)});
}`);
if(js.length===before)throw new Error('harness hook not found');
eval(js);
