// Writes THIRD_PARTY_LICENSES.txt for every library bundled into the application.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const bundled = ['react', 'react-dom', 'chess.js', '@ghostery/adblocker'];
const seen = new Map();
const visit = (name) => {
  if (seen.has(name)) return;
  const dir = join('node_modules', name);
  if (!existsSync(dir)) throw new Error(`missing dependency ${name}`);
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  const file = readdirSync(dir).find((f) => /^(licen[cs]e|copying)/i.test(f));
  seen.set(name, { version: pkg.version, license: pkg.license, text: file ? readFileSync(join(dir, file), 'utf8') : `Licensed under ${pkg.license}.`, repo: pkg.repository?.url ?? pkg.homepage ?? '' });
  Object.keys(pkg.dependencies ?? {}).forEach(visit);
};
bundled.forEach(visit);
const out = [...seen].sort().map(([n, d]) => `${'='.repeat(70)}\n${n} ${d.version} (${d.license})\nSource: ${d.repo}\n\n${d.text.trim()}\n`).join('\n');
writeFileSync('THIRD_PARTY_LICENSES.txt', `MIN-HAPI OS bundles the following libraries, unmodified. Electron and Chromium ship their own notices.\n\n${out}`);
console.log([...seen].map(([n, d]) => `${n}: ${d.license}`).join('\n'));
