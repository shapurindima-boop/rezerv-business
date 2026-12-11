import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';

const staticFiles = (await readdir('out/_next/static', { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => '/' + (entry.parentPath + '/' + entry.name).replaceAll('\\', '/').replace(/^out\//, ''))
  .sort();
const assets = ['/', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', ...staticFiles];
const worker = await readFile('public/sw.js', 'utf8');
const hash = createHash('sha256');
hash.update(worker);
for (const asset of assets) hash.update(await readFile(asset === '/' ? 'out/index.html' : 'out' + asset));
const cache = 'rezerv-' + hash.digest('hex').slice(0, 12);
await writeFile('out/sw.js', 'const REZERV_CACHE = ' + JSON.stringify(cache)
  + ';\nconst REZERV_ASSETS = ' + JSON.stringify(assets) + ';\n' + worker);
console.log('PWA: ' + assets.length + ' ресурсов в ' + cache);
