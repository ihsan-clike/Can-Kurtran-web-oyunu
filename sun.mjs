import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises';
createServer(async (q, s) => { s.setHeader('content-type', 'text/html; charset=utf-8'); s.setHeader('cache-control', 'no-store'); s.end(await readFile(new URL('./oyun.html', import.meta.url))); }).listen(4173, '127.0.0.1');
