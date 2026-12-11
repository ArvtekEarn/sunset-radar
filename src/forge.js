// Forge adapters: network, cache and Jira access for the pure logic in src/lib.
import { asUser, asApp, fetch, assumeTrustedRoute } from '@forge/api';
import { kvs } from '@forge/kvs';

const TTL = 24 * 3600 * 1000;

export async function fetchJson(url, init = {}) {
  const res = await fetch(url, { ...init, headers: { Accept: 'application/json', ...(init.headers || {}) } });
  if (res.status === 404) return null;
  if (!res.ok) { const e = new Error(`deps.dev HTTP ${res.status}`); e.status = res.status; throw e; }
  return res.json();
}

// Signals are cached for a day so rescans and repeated agent calls stay fast.
export const cache = {
  async get(key) {
    const v = await kvs.get(key.slice(0, 100));
    return v && Date.now() - v.at < TTL ? v.signals : null;
  },
  async set(key, signals) { await kvs.set(key.slice(0, 100), { at: Date.now(), signals }); },
};

const wrap = (requester) => (path, init) => requester.requestJira(assumeTrustedRoute(path), init);
export const asUserJira = () => wrap(asUser());
export const asAppJira = () => wrap(asApp());
export { kvs };
