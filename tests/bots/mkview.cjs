// build a botview doc from a saved state using the app's own botView()
const fs=require('fs');const html=fs.readFileSync(require('path').join(__dirname,'..','..','index.html'),'utf8');let js=html.split('<script>').pop().split('</script>')[0].trim();
const el=()=>new Proxy({value:'',dataset:{},contains:()=>false,addEventListener(){},scrollIntoView(){},blur(){}},{get:(o,k)=>k in o?o[k]:(k==='textContent'||k==='innerHTML'?'':undefined),set:(o,k,v)=>(o[k]=v,true)});
Object.assign(global,{window:{},location:{hash:''},history:{replaceState(){}},addEventListener(){},scrollTo(){},ResizeObserver:class{observe(){}},document:{addEventListener(){},activeElement:null,visibilityState:'visible',querySelectorAll:()=>[]},localStorage:{getItem:()=>null,setItem(){}}});
js=js.replace('const $=s=>document.querySelector(s);','const _els={};const $=s=>_els[s]??=el();');js=js.replace(/\}\s*$/,'\n;globalThis.__ne={adopt,botView,get S(){return S}};\n}');
setTimeout(()=>{},0);(async()=>{eval(js);await new Promise(r=>setTimeout(r,50));const s=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));const d=typeof s.data==='string'?JSON.parse(s.data):s.data;
 __ne.adopt(d);__ne.S.alpOk=true;const bv=__ne.botView();fs.writeFileSync(process.argv[2],JSON.stringify({at:1,json:bv}));console.log('botview bytes',bv.length,'trades',JSON.parse(bv).trades.length);process.exit(0)})();
