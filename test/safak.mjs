// Görünmez Chrome'da dosyadan açar, gerçek tuşla sürer. node test/tarayici.mjs <çıktı klasörü> [tur]
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import os from 'node:os';
const cik = path.resolve(process.argv[2]), tur = process.argv[3] === 'tur', prof = fs.mkdtempSync(path.join(os.tmpdir(), 'firtina-')); fs.mkdirSync(cik, { recursive: true });
const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync), port = tur ? 9341 : 9342;
const c = spawn(exe, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1366,768', '--no-first-run', '--use-angle=d3d11', 'about:blank']), bek = (ms) => new Promise((r) => setTimeout(r, ms));
let hedef; for (let i = 0; i < 40 && !hedef; i++) { await bek(250); try { hedef = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((q) => q.type === 'page'); } catch {} }
const ws = new WebSocket(hedef.webSocketDebuggerUrl), wait = new Map(), hata = []; let no = 0; await new Promise((r) => (ws.onopen = r));
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { wait.get(m.id)?.(m.result ?? m.error); wait.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') hata.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); else if (m.method === 'Runtime.consoleAPICalled' && /error|warn/.test(m.params.type)) hata.push(m.params.args.map((a) => a.value).join(' ').slice(0, 300)); };
const g = (method, params = {}) => new Promise((r) => { const id = ++no; wait.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async (s) => { const r = await g('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) hata.push('js: ' + r.exceptionDetails.exception?.description); return r.result?.value; };
const foto = async (ad) => fs.writeFileSync(path.join(cik, ad + '.png'), Buffer.from((await g('Page.captureScreenshot')).data, 'base64'));
const tus = (code, key, tip) => g('Input.dispatchKeyEvent', { type: tip, code, key }), fps = () => js(`new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;const d=performance.now()-t;d>4000?r({kare:+(n/d*1000).toFixed(1),olcek:+__oyun.olcek.toFixed(2),gpu:+__oyun.gpu.toFixed(1)}):requestAnimationFrame(f)};requestAnimationFrame(f)})`);
const son = async () => { console.log('konsol:', hata.length ? hata : 'temiz'); ws.close(); c.kill(); await bek(800); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} process.exit(0); };
await g('Page.enable'); await g('Runtime.enable'); await g('Page.navigate', { url: pathToFileURL(path.resolve('oyun.html')).href + '?sessiz' + (tur ? '&bot' : '') });
for (let i = 0; i < 60; i++) { await bek(500); if (await js(`!!window.__oyun && document.querySelector('#menu').classList.contains('ac') || (window.__oyun && getComputedStyle(document.querySelector('#yuk')).opacity==='0')`)) break; }
await bek(2500); if (!tur) await foto('1-menu'); await js(`document.querySelector('#bs').click()`); await bek(1500);
const hal = () => js(`({d:__oyun.o.durum,s:__oyun.o.sefer,k:__oyun.o.kurtulan,g:Math.round(__oyun.o.tekne.govde??0),hiz:+__oyun.o.tekne.hiz.toFixed(1)})`);
const N = [[0, 74, 0], [-8, 70, 1.6], [8, 80, 3.1], [0, 84, -1.5]]; let n = 0;
for (const [x, z, y] of N) { await js(`__oyun.seferBasla(2); __oyun.git(${x},${z},${y}); __oyun.o.kisiler.forEach(k=>k.durum='kurtuldu'); __oyun.o.kurtulan=12;`); await bek(9500); console.log(n, JSON.stringify(await hal())); await foto('safak' + n++); }
await son();
