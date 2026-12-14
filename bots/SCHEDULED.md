# Scheduled bot run

Instructions for the Claude session that a scheduled task starts. One run reviews each bot's holdings and lets it add one idea, exactly as tapping **Run the Claude investors** does. The bots trade only during US regular hours; outside them the run ends at once.

NullEdge's artifact slug: `af44cead-6457-496b-890a-2a5627a6031f` (private). Prices, news and Alpaca paper orders go through the user's Mac; the link to it is saved inside NullEdge, so it never appears here.

1. **Get the code.** `rm -rf /tmp/ne && git clone --depth 1 https://github.com/VedantParashar/NullEdge.git /tmp/ne && mkdir -p /tmp/ne/work`
2. **Read the bots' data.** Call `db_whoami` with the slug to get the user id. `db_get` the document `data/users/<id>/botview`. If it does not exist, stop and report: "Open NullEdge once so it saves the bots' data." Otherwise write the document's data object (the one JSON line with `"at"` and `"json"`) to `/tmp/ne/work/botview.doc.json`, exactly as shown.
3. **Read the inbox.** `db_get` `data/users/<id>/inbox`. Note its version. If it exists, write its data object to `/tmp/ne/work/inbox.doc.json`.
4. **Run, answering the bots' questions** (at most 6 passes): `cd /tmp/ne && node bots/run.cjs work`
   - Exit **10**: read `work/needs.json`. For every entry, start a sub-agent with the Agent tool on the entry's `model` (`opus`, `sonnet` or `haiku`), all in the same message so they run together, with this prompt: *"Read the file /tmp/ne/work/<prompt>. It is a question for you as an independent trading bot in a paper-trading game. Answer it on your own judgement and reply with exactly one JSON object in the format it asks for, nothing else."* Write each reply, the JSON object only, to `/tmp/ne/work/<answer>`. Then run again.
   - Exit **0**: go on to step 5.
   - Exit **1**: stop and report the error the runner printed.
5. **Save the result.** Read `work/batch.json`. If `trades`, `closes`, `alp` or `runs` has anything in it, `db_write` one `merge` op on `data/users/<id>/inbox` with data `{"b<at>": <the batch object>}` (`<at>` is the batch's `at`), `ifVersion` from step 3 when the document exists, and `idempotencyKey` `"nebatch-<at>"`. If the write is refused because the document changed, read it again and retry once. In the same op, remove batches older than 14 days (keys `b<time>` whose time is more than 14 days before now) with `{"__delete__": true}`.
6. **Report** the runner's one-line `text`, and any Alpaca orders that failed.

Never place, change or cancel orders yourself, and never touch the `state` document: the runner and NullEdge do that.
