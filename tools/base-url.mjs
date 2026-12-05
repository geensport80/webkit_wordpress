/**
 * Origin Playwright should open.
 *
 * A non-blank VERIFY_BASE_URL replaces feature-map.json baseUrl.
 * Continuous integration leaves the variable unset, so the map value
 * http://localhost:8888 stays in effect. Trailing slashes are removed
 * so a LocalWP origin copied from the browser still joins with "/".
 *
 * @param {{ baseUrl?: string }} map Parsed feature-map.json.
 * @returns {string} Origin with no trailing slash.
 */
export function resolveBaseUrl(map) {
  const fromEnv = process.env.VERIFY_BASE_URL;
  const chosen = typeof fromEnv === 'string' && fromEnv.trim() !== ''
    ? fromEnv
    : map.baseUrl;

  if (typeof chosen !== 'string' || chosen.trim() === '') {
    throw new Error('Set VERIFY_BASE_URL or feature-map.json baseUrl.');
  }

  return chosen.trim().replace(/\/+$/, '');
}
