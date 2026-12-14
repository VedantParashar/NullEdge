const fs=require('fs'),w=process.argv[2];for(const n of JSON.parse(fs.readFileSync(w+'/needs.json'))){const p=fs.readFileSync(w+'/'+n.prompt,'utf8');let a;
 if(p.includes('"decisions"'))a={decisions:[]};else if(p.includes('"candidates"'))a={candidates:[{ticker:'KO',why:'steady'},{ticker:'XOM',why:'oil'}]};
 else a={ticker:'KO',legs:[p.includes('Options only')?{kind:'call',side:'long',strikePct:100,days:5}:{kind:'stock',side:'long',days:5}],thesis:'Test thesis.',trend:'up',news:[1],risks:'r',exit:'e',confidence:'low',stake:60};
 fs.writeFileSync(w+'/'+n.answer,JSON.stringify(a))}
