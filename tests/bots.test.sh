#!/bin/bash
# End-to-end check of the scheduled bot runner: a fake Mac server, canned model answers, a market-hours moment.
# Needs a saved NullEdge state as JSON (an export works): bash tests/bots.test.sh path/to/export.json
set -e; cd "$(dirname "$0")/.."; W=$(mktemp -d); trap 'kill $FAKE 2>/dev/null; rm -rf $W' EXIT
node tests/bots/fake-mac.cjs 2>$W/orders.log & FAKE=$!; sleep 0.5
node tests/bots/mkview.cjs $W/bv.json "$1" >/dev/null
node -e "const f=require('fs'),d=JSON.parse(f.readFileSync('$W/bv.json'));const v=JSON.parse(d.json);v.macUrl='http://127.0.0.1:18899/mcp/'+'x'.repeat(36);f.mkdirSync('$W/w');f.writeFileSync('$W/w/botview.doc.json',JSON.stringify({at:1,json:JSON.stringify(v)}));f.writeFileSync('$W/w/run.json','{\"at\":1797264000000,\"seed\":7}')"
for i in 1 2 3 4 5 6; do set +e; node bots/run.cjs $W/w 2>/dev/null; c=$?; set -e; [ $c = 10 ] && node tests/bots/answer.cjs $W/w || break; done
[ $c = 0 ] && node -e "const b=require('$W/w/batch.json');if(!b.trades.length||!b.runs.length)throw new Error('no trades');console.log('bots ok:',b.text)"
grep -c ORDER $W/orders.log | xargs echo "paper orders sent:"
