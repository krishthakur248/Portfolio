/**
 * leetcodeService.js
 *
 * Solved-count strategy (rate-limit friendly):
 *   1. Show the last cached count from localStorage instantly (no flash).
 *   2. If the cache is younger than 24h  -> no network request at all.
 *   3. If it is older (or missing)       -> fetch the live count ONCE, then
 *      store { count, fetchedAt } so the next 24h are served from cache.
 *   4. If the live fetch fails           -> fall back to the bundled
 *      activity.json / old cache, and wait 1h before trying again.
 *
 * Public API is unchanged (useLeetCodeCount, getCachedLeetCodeCount,
 * fetchLeetCodeCount) so no call-site changes are needed.
 */

import { useState, useEffect } from 'react';
import { getActivity, fetchLiveLeetCodeSolved } from './activityService.js';

export const DEFAULT_LEETCODE_COUNT = '600+';
const STORAGE_KEY = 'leetcode_total_solved_v3'; // v3: JSON { count, fetchedAt, attemptedAt }
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;        // refetch live at most once a day
const RETRY_AFTER_FAIL_MS = 60 * 60 * 1000;      // after a failed attempt, wait 1h

/** Shared across every component using the hook, so only ONE request is in flight */
let _inflight = null;

function readCache() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    const count = Number(p?.count);
    if (!Number.isFinite(count) || count <= 0) return null;
    return {
      count,
      fetchedAt: Number(p.fetchedAt) || 0,
      attemptedAt: Number(p.attemptedAt) || 0,
    };
  } catch { return null; }
}

/** Persist to localStorage and broadcast so other components/tabs update instantly */
function writeCache(count, fetchedAt, attemptedAt = 0) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ count: Number(count), fetchedAt, attemptedAt }));
  } catch {}
  try {
    window.dispatchEvent(new CustomEvent('portfolio:leetcodeUpdated', { detail: String(count) }));
  } catch {}
}

/**
 * Returns the last-known LeetCode solved count from localStorage (even if it is
 * older than 24h — it is refreshed in the background), or DEFAULT_LEETCODE_COUNT.
 */
export function getCachedLeetCodeCount() {
  const c = readCache();
  return c ? String(c.count) : DEFAULT_LEETCODE_COUNT;
}

/**
 * Returns the solved count, hitting the live API at most once per 24h.
 * Pass forceRefresh=true to bypass the cache.
 */
export function fetchLeetCodeCount(forceRefresh = false) {
  const cache = readCache();
  const now = Date.now();

  if (!forceRefresh && cache) {
    const age = now - cache.fetchedAt;
    if (age >= 0 && age < CACHE_TTL_MS) return Promise.resolve(String(cache.count)); // fresh
    const sinceTry = now - cache.attemptedAt;
    if (cache.attemptedAt && sinceTry >= 0 && sinceTry < RETRY_AFTER_FAIL_MS) {
      return Promise.resolve(String(cache.count)); // failed recently, don't hammer
    }
  }

  if (_inflight) return _inflight;

  _inflight = (async () => {
    try {
      const live = await fetchLiveLeetCodeSolved();
      writeCache(live, Date.now(), 0);
      return String(live);
    } catch {
      // Live fetch failed. Solved count only ever grows, so take the larger of
      // the old cache and the count bundled in activity.json.
      let best = cache?.count ?? 0;
      try {
        const lc = (await getActivity())?.leetcode;
        const n = lc?.status === 'ok' ? lc.data?.totalSolved : null;
        if (typeof n === 'number' && n > best) best = n;
      } catch {}
      if (best > 0) writeCache(best, cache?.fetchedAt ?? 0, Date.now());
      return best > 0 ? String(best) : DEFAULT_LEETCODE_COUNT;
    }
  })().finally(() => { _inflight = null; });

  return _inflight;
}

/**
 * React hook — returns the LeetCode solved count.
 * Initialises from localStorage immediately (no flash), loads from
 * activity.json on mount, and updates when new data is broadcast.
 */
export function useLeetCodeCount() {
  const [count, setCount] = useState(() => getCachedLeetCodeCount());

  useEffect(() => {
    let isMounted = true;

    function handleUpdate(e) {
      if (isMounted && e.detail) setCount(String(e.detail));
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('portfolio:leetcodeUpdated', handleUpdate);
    }

    fetchLeetCodeCount().then((live) => {
      if (isMounted && live) setCount(String(live));
    });

    return () => {
      isMounted = false;
      if (typeof window !== 'undefined') {
        window.removeEventListener('portfolio:leetcodeUpdated', handleUpdate);
      }
    };
  }, []);

  return count;
}
