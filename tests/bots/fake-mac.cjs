// fake Mac server: any ticker gets 90 days of prices; paper orders are accepted
const http=require('http');let orders=[];
const days=[];for(let i=120;i>=0;i--){const d=new Date(Date.UTC(2026,11,14)-i*864e5);if(d.getUTCDay()%6)days.push(d.toISOString().slice(0,10))}
const rows=tk=>{let p=50+(tk.charCodeAt(0)%20)*5;return days.map((d,i)=>{p*=1+Math.sin(i+tk.length)*0.01;return {d,o:p,h:p*1.01,l:p*.99,c:+p.toFixed(2)}})};
const tools={prices:a=>({tickers:Object.fromEntries(a.tickers.map(t=>[t,{currency:'USD',exchange:'NYSE',us:true,name:t+' Inc.',rows:rows(t),dividends:[],splits:[],via:'alpaca'}]))}),
 news:a=>a.tickers?{byTicker:Object.fromEntries(a.tickers.map(t=>[t,[{title:t+' rises',url:'https://example.com/'+t,source:'Wire',published:'2026-12-14 14:00',summary:'s'}]]))}:{items:[{title:'Market flat',url:'https://example.com/m',source:'Wire',published:'2026-12-14 13:00',summary:'s'}]},
 earnings:a=>({earnings:[]}),quotes:a=>({quotes:{}}),
 paper_account:()=>({account:{equity:'100000',cash:'100000'},positions:[],orders}),
 paper_order:a=>{const o={id:require('crypto').randomUUID(),client_order_id:a.client_order_id,symbol:a.symbol,side:a.side,status:'accepted'};orders.push(o);return {order:o}}};
http.createServer((q,r)=>{let b='';q.on('data',c=>b+=c);q.on('end',()=>{const m=JSON.parse(b),f=tools[m.params.name];const out=f(m.params.arguments||{});
 if(m.params.name==='paper_order')console.error('ORDER',JSON.stringify(m.params.arguments));
 r.end(JSON.stringify({jsonrpc:'2.0',id:m.id,result:{structuredContent:out,content:[{type:'text',text:JSON.stringify(out)}]}}))})}).listen(18899);
