import fs from 'node:fs';
import path from 'node:path';

const CATEGORIES_PATH = path.resolve('data/categories.json');

export function loadCategories() {
  const raw = fs.readFileSync(CATEGORIES_PATH, 'utf-8');
  const data = JSON.parse(raw);
  return data.categories;
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}