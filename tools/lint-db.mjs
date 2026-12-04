import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve('template-parts');
const bad = [];

/**
 * Collect PHP templates that reference the database handle.
 *
 * @param {string} dir Directory to walk.
 */
function walk(dir) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      console.error('template-parts/ is required and must exist.');
      process.exit(1);
    }
    throw err;
  }

  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.isFile() && entry.name.endsWith('.php')) {
      const text = readFileSync(full, 'utf8');
      if (text.includes('$wpdb')) {
        bad.push(path.relative(process.cwd(), full));
      }
    }
  }
}

walk(root);

if (bad.length) {
  console.error('ห้ามเรียก $wpdb ใน template-parts:', bad.join(', '));
  process.exit(1);
}
