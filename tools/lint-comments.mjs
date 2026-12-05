import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const skipDirs = new Set(['.git', 'node_modules', 'vendor', '.verify']);
const extensions = new Set(['.php', '.js', '.mjs', '.css']);
const terms = ['todo', 'hack', 'fixme', 'workaround'];

/**
 * Collect source files whose comments must stay free of debt markers.
 *
 * @param {string} dir Directory to walk.
 * @param {string[]} files Accumulator of absolute paths.
 */
function walk(dir, files) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (skipDirs.has(entry.name)) {
        continue;
      }
      walk(path.join(dir, entry.name), files);
      continue;
    }
    if (!entry.isFile()) {
      continue;
    }
    const ext = path.extname(entry.name).toLowerCase();
    if (extensions.has(ext)) {
      files.push(path.join(dir, entry.name));
    }
  }
}

/**
 * Return comment spans. Quoted text is skipped so string data is not a comment.
 *
 * @param {string} source File contents.
 * @param {string} ext Lowercase extension including the dot.
 * @returns {{ start: number, text: string }[]} Comment spans.
 */
function extractComments(source, ext) {
  const comments = [];
  const length = source.length;
  let i = 0;

  while (i < length) {
    const char = source[i];
    const next = source[i + 1];

    if (char === '"' || char === "'" || (ext !== '.css' && char === '`')) {
      const quote = char;
      i += 1;
      while (i < length) {
        if (source[i] === '\\') {
          i += 2;
          continue;
        }
        if (source[i] === '\n' && quote !== '`') {
          break;
        }
        if (source[i] === quote) {
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }

    if (char === '/' && next === '*') {
      const start = i;
      i += 2;
      while (i < length && !(source[i] === '*' && source[i + 1] === '/')) {
        i += 1;
      }
      i = Math.min(i + 2, length);
      comments.push({ start, text: source.slice(start, i) });
      continue;
    }

    if (char === '/' && next === '/') {
      const start = i;
      while (i < length && source[i] !== '\n') {
        i += 1;
      }
      comments.push({ start, text: source.slice(start, i) });
      continue;
    }

    if (ext === '.php' && char === '#' && next !== '[') {
      const start = i;
      while (i < length && source[i] !== '\n') {
        i += 1;
      }
      comments.push({ start, text: source.slice(start, i) });
      continue;
    }

    i += 1;
  }

  return comments;
}

/**
 * @param {string} source File contents.
 * @param {number} index Byte offset.
 * @returns {number} 1-based line number.
 */
function lineOf(source, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (source[i] === '\n') {
      line += 1;
    }
  }
  return line;
}

const files = [];
walk(root, files);

const hits = [];
for (const file of files) {
  const ext = path.extname(file).toLowerCase();
  const source = readFileSync(file, 'utf8');
  for (const comment of extractComments(source, ext)) {
    for (const term of terms) {
      const matcher = new RegExp(`\\b${term}\\b`, 'i');
      if (matcher.test(comment.text)) {
        hits.push(`${path.relative(root, file)}:${lineOf(source, comment.start)} ${term}`);
        break;
      }
    }
  }
}

if (hits.length) {
  console.error('Forbidden comment markers (todo, hack, fixme, workaround):');
  for (const hit of hits) {
    console.error(`  ${hit}`);
  }
  process.exit(1);
}
