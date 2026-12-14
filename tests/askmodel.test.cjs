// askModel: retries one Claude upstream_error, and never blames Bigdata.com for a Claude failure
const src=require('fs').readFileSync(__dirname+'/../index.html','utf8');
const code=src.match(/^async function askModel[^\n]*(?:\n(?!const |function |async |let )[^\n]*)*/m)[0];
const run=async fails=>{let n=0;const sample=async()=>{if(n++<fails)throw {code:'upstream_error'};return {text:'{"ok":1}'}};
  const askModel=new Function('sample','MODELS',code+';return askModel')(sample,{opus7:['Opus Short-term','claude-opus-5-5','opus']});
  try{return await askModel('opus7','x')}catch(e){return e}};
(async()=>{const a=await run(1);if(!a.j?.ok)throw new Error('one upstream_error should be retried');
  const b=await run(2);if(b.code||!/Claude \(Opus Short-term\)/.test(b.message)||/Bigdata/.test(b.message))throw new Error('second failure must name Claude: '+JSON.stringify(b));
  console.log('askModel ok:',b.message)})().catch(e=>{console.error(e);process.exit(1)});
