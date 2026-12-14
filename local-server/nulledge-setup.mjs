#!/usr/bin/env node
// NullEdge: make the data server on this Mac always on, so Claude on your phone can use it.
// Run it with:  node ~/Documents/CLAUDE/nulledge-setup.mjs   (safe to run again; it keeps your secret link)
// It (1) writes nulledge.env next to the server with your Alpaca keys and a secret token,
// (2) starts the server at login with launchd, and (3) asks Tailscale Funnel to give it an https address.
// Your keys never leave this Mac. Undo: node nulledge-setup.mjs --remove
import { readFileSync, writeFileSync, existsSync, mkdirSync, chmodSync, rmSync, copyFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';

// macOS blocks background programs from Documents, Desktop and Downloads, so the always-on copy runs from Application Support
const HERE = dirname(fileURLToPath(import.meta.url)), SRC = join(HERE, 'nulledge-data.mjs');
const APP = join(homedir(), 'Library/Application Support/NullEdge'), SERVER = join(APP, 'nulledge-data.mjs'), ENV = join(APP, 'nulledge.env');
const LABEL = 'com.nulledge.data', PLIST = join(homedir(), 'Library/LaunchAgents', LABEL + '.plist'), LOG = join(homedir(), 'Library/Logs/nulledge-data.log');
const PORT = 8787, UID = process.getuid(), say = (...a) => console.log(...a);
// stdout and stderr together; a command that waits (Tailscale asking for approval) is stopped after 45 s
const run = (cmd, args) => { const r = spawnSync(cmd, args, { encoding: 'utf8', timeout: 45000 }); return (r.stdout || '') + (r.stderr || ''); };

if (process.platform !== 'darwin') { say('This setup is for macOS.'); process.exit(1); }
if (process.argv.includes('--remove')) {
  run('launchctl', ['bootout', `gui/${UID}/${LABEL}`]); if (existsSync(PLIST)) rmSync(PLIST);
  say(`Stopped the always-on server and removed it from login. Its copy and settings stay in ${APP}; delete that folder if you like.`);
  say('To close the Tailscale address too: tailscale funnel --https=443 off'); process.exit(0);
}
if (!existsSync(SRC)) { say(`nulledge-data.mjs is not next to this file (${HERE}). Put both in the same folder.`); process.exit(1); }
mkdirSync(APP, { recursive: true });
copyFileSync(SRC, SERVER); // running setup again also installs a newer server

// 1) settings: keep an existing token, take the Alpaca keys from the Claude desktop config
const env = {};
for (const f of [join(HERE, 'nulledge.env'), ENV]) if (existsSync(f)) for (const l of readFileSync(f, 'utf8').split('\n')) { const m = l.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/); if (m) env[m[1]] = m[2]; }
try {
  const cfg = JSON.parse(readFileSync(join(homedir(), 'Library/Application Support/Claude/claude_desktop_config.json'), 'utf8'));
  const e = Object.values(cfg.mcpServers || {}).find(s => String(s?.args || '').includes('nulledge-data'))?.env || {};
  for (const k of ['ALPACA_API_KEY', 'ALPACA_SECRET_KEY']) if (e[k] && !env[k]) env[k] = e[k];
} catch { say('Note: could not read the Claude desktop config, so Alpaca keys were not copied (add them to nulledge.env if you want Alpaca).'); }
if (!env.NULLEDGE_TOKEN || env.NULLEDGE_TOKEN.length < 32) env.NULLEDGE_TOKEN = randomBytes(24).toString('base64url');
env.NULLEDGE_PORT ||= String(PORT);
writeFileSync(ENV, '# NullEdge data server settings. Secret: do not share or commit this file.\n' + Object.entries(env).map(([k, v]) => `${k}=${v}`).join('\n') + '\n');
chmodSync(ENV, 0o600);
say(`✓ Settings saved in ${ENV}${env.ALPACA_API_KEY ? ' (Alpaca keys included)' : ' (no Alpaca keys)'}`);

// 2) start at login, restart if it stops
const x = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
mkdirSync(dirname(PLIST), { recursive: true });
writeFileSync(PLIST, `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>${LABEL}</string>
  <key>ProgramArguments</key><array><string>${x(process.execPath)}</string><string>${x(SERVER)}</string><string>--http</string></array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>StandardErrorPath</key><string>${x(LOG)}</string>
  <key>StandardOutPath</key><string>${x(LOG)}</string>
</dict></plist>
`);
// stop an older copy and wait until launchd has really let it go; starting again too early fails quietly
run('launchctl', ['bootout', `gui/${UID}/${LABEL}`]);
const loaded = () => !/Could not find service|not find/i.test(run('launchctl', ['print', `gui/${UID}/${LABEL}`]));
for (let i = 0; i < 20 && loaded(); i++) await new Promise(r => setTimeout(r, 500));
const boot = run('launchctl', ['bootstrap', `gui/${UID}`, PLIST]).trim();
let up = false;
for (let i = 0; i < 40 && !up; i++) { await new Promise(r => setTimeout(r, 500)); try { up = (await fetch(`http://127.0.0.1:${env.NULLEDGE_PORT}/health`)).ok; } catch { /* still starting */ } }
if (!up) {
  let tail = ''; try { tail = readFileSync(LOG, 'utf8').trim().split('\n').slice(-8).join('\n'); } catch { /* no log yet */ }
  const st = run('launchctl', ['print', `gui/${UID}/${LABEL}`]).split('\n').filter(l => /state =|pid =|last exit/.test(l)).map(l => l.trim()).join(', ');
  say(`✗ The server did not answer on 127.0.0.1:${env.NULLEDGE_PORT}.${boot ? '\nlaunchctl: ' + boot : ''}${st ? '\nlaunchd: ' + st : ''}\nLast lines of ${LOG}:\n${tail || '(empty)'}`); process.exit(1);
}
const t = await (await fetch(`http://127.0.0.1:${env.NULLEDGE_PORT}/mcp/${env.NULLEDGE_TOKEN}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }) })).json().catch(() => null);
say(`✓ Server running at login on this Mac (${t?.result?.tools?.length || 0} tools)`);

// 3) a private https address through Tailscale Funnel
const TS = [join('/Applications/Tailscale.app/Contents/MacOS/Tailscale'), '/opt/homebrew/bin/tailscale', '/usr/local/bin/tailscale'].find(existsSync);
if (!TS) {
  say('\nNext: install Tailscale (free) from https://tailscale.com/download/mac, open it and sign in, then run this setup again.');
  process.exit(0);
}
let host = '';
try { host = JSON.parse(run(TS, ['status', '--json']).trim() || '{}')?.Self?.DNSName?.replace(/\.$/, '') || ''; } catch { /* not signed in */ }
if (!host) { say('\nNext: open the Tailscale app and sign in, then run this setup again.'); process.exit(0); }
say('\nTurning on Tailscale Funnel for the server (the first time, Tailscale may print a link to approve Funnel; open it, approve, then run this setup again)...');
const f = run(TS, ['funnel', '--bg', String(env.NULLEDGE_PORT)]);
if (/enable|approve|https:\/\/login\.tailscale\.com/i.test(f) && !/Available on the internet/i.test(f)) { say(f.trim()); say('\nApprove Funnel at the link above, then run this setup again.'); process.exit(0); }
let ok = false;
try { ok = (await fetch(`https://${host}/health`, { signal: AbortSignal.timeout(15000) })).ok; } catch { /* DNS for a new Funnel can take a minute */ }
say(`\n${ok ? '✓ Reachable from the internet' : '… Funnel is on; the address can take a minute to work'}`);
say('\nYour connector URL (keep it secret, it works like a password):\n');
say(`  https://${host}/mcp/${env.NULLEDGE_TOKEN}\n`);
say('In Claude: Settings → Connectors → Add custom connector. Name it exactly:  NullEdge Data   and paste the URL above.');
