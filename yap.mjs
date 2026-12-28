import { build } from 'esbuild'; import { readFileSync, writeFileSync } from 'node:fs';
const r = await build({ entryPoints: ['src/ana.js'], bundle: true, minify: true, format: 'iife', target: 'es2022', charset: 'utf8', write: false });
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script');
const s = readFileSync('src/sayfa.html', 'utf8'); writeFileSync('oyun.html', s.replace('/*OYUN*/', () => js));
console.log('oyun.html', (js.length / 1024).toFixed(0) + ' KB');
