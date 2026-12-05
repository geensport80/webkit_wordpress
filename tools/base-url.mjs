/**
 * Origin Playwright should open.
 *
 * A non-blank VERIFY_BASE_URL replaces feature-map.json baseUrl.
 * Continuous integration leaves the variable unset, so the map value
 * http://localhost:8888 stays in effect. The value must be an absolute
 * http or https URL (scheme, //, and a host). Trailing slashes are
 * removed so a LocalWP origin copied from the browser still joins with "/".
 *
 * @param {{ baseUrl?: string }} map Parsed feature-map.json.
 * @returns {string} Absolute http(s) URL with no trailing slash.
 */
export function resolveBaseUrl(map) {
  const fromEnv = process.env.VERIFY_BASE_URL;
  const usingEnv = typeof fromEnv === 'string' && fromEnv.trim() !== '';
  const chosen = usingEnv ? fromEnv : map.baseUrl;
  const source = usingEnv ? 'VERIFY_BASE_URL' : 'feature-map.json baseUrl';

  if (typeof chosen !== 'string' || chosen.trim() === '') {
    throw new Error('Set VERIFY_BASE_URL or feature-map.json baseUrl.');
  }

  const trimmed = chosen.trim();
  return normalizeAbsoluteHttpUrl(trimmed, source);
}

/**
 * @param {string} value Trimmed candidate URL.
 * @param {string} source Label used in the error.
 * @returns {string} Absolute http(s) URL with no trailing slash.
 */
function normalizeAbsoluteHttpUrl(value, source) {
  let parsed = null;
  try {
    parsed = new URL(value);
  } catch {
    parsed = null;
  }

  const absolute = parsed !== null
    && (parsed.protocol === 'http:' || parsed.protocol === 'https:')
    && parsed.hostname !== ''
    && /^https?:\/\//i.test(value);

  if (!absolute) {
    throw new Error(
      `${source} must be an absolute http(s) URL. Received ${JSON.stringify(value)}.`,
    );
  }

  return value.replace(/\/+$/, '');
}
