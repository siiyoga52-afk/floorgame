import fs from 'node:fs';
import path from 'node:path';

const src = path.resolve('client/dist');
const dest = path.resolve('public');

if (!fs.existsSync(src)) {
  console.error('client/dist не найден — сначала собери клиент');
  process.exit(1);
}

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const s = path.join(from, entry.name);
    const d = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

copyDir(src, dest);
console.log('client/dist скопирован в public');