const LOCAL_API_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

/**
 * Keep production API requests on the deployed origin when a stale runtime
 * configuration accidentally points at a developer machine.
 */
export function normalizeSiteApiBase(value, { production = false } = {}) {
  const base = String(value || '').trim().replace(/\/$/, '');
  if (!base || !production) return base;

  try {
    const parsed = new URL(base);
    if (LOCAL_API_HOSTS.has(parsed.hostname)) return '';
  } catch {
    // A relative base is safe. Invalid absolute URLs are ignored in production.
    if (/^[a-z][a-z\d+.-]*:\/\//i.test(base)) return '';
  }

  return base;
}
