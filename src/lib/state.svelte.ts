/**
 * App state. Nothing leaves the device. Nothing is stored unless the person
 * presses "Save on this device" for a situation, and "Forget" removes it.
 */
import { DateTime } from 'luxon';
import type { Answers } from './engine/types';

const KEY = 'still-time:v1';

export interface SavedSituation {
  answers: Answers;
  done: Record<string, string>;
  savedAt: string;
}

interface Store {
  saved: Record<string, SavedSituation>;
}

function load(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Store;
      if (parsed && typeof parsed === 'object' && parsed.saved) return parsed;
    }
  } catch {
    /* storage may be blocked (private mode); the app still works */
  }
  return { saved: {} };
}

function persist(store: Store) {
  try {
    if (Object.keys(store.saved).length === 0) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    /* ignore */
  }
}

const initial = load();

/** Working answers for every situation visited in this tab (saved or not). */
export const work = $state<{ answers: Record<string, Answers>; done: Record<string, Record<string, string>> }>({
  answers: Object.fromEntries(Object.entries(initial.saved).map(([k, v]) => [k, { ...v.answers }])),
  done: Object.fromEntries(Object.entries(initial.saved).map(([k, v]) => [k, { ...v.done }])),
});

export const saved = $state<Store>(initial);

export function isSaved(id: string): boolean {
  return !!saved.saved[id];
}

export function save(id: string) {
  saved.saved[id] = {
    answers: $state.snapshot(work.answers[id] ?? {}),
    done: $state.snapshot(work.done[id] ?? {}),
    savedAt: DateTime.now().toISO()!,
  };
  persist($state.snapshot(saved));
}

export function forget(id: string) {
  delete saved.saved[id];
  persist($state.snapshot(saved));
}

export function forgetAll() {
  for (const k of Object.keys(saved.saved)) delete saved.saved[k];
  for (const k of Object.keys(work.answers)) delete work.answers[k];
  for (const k of Object.keys(work.done)) delete work.done[k];
  persist($state.snapshot(saved));
}

/** Keep the saved copy in step when a saved situation changes. */
export function touch(id: string) {
  if (saved.saved[id]) save(id);
}

export function answersFor(id: string): Answers {
  if (!work.answers[id]) work.answers[id] = {};
  return work.answers[id];
}

export function doneFor(id: string): Record<string, string> {
  if (!work.done[id]) work.done[id] = {};
  return work.done[id];
}

/* ---------- the clock on the wall ---------- */

export const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

export const clock = $state({ now: DateTime.now().setZone(zone), fast: false });

let timer: ReturnType<typeof setTimeout> | undefined;
function tick() {
  clock.now = DateTime.now().setZone(zone);
  clearTimeout(timer);
  // Minute resolution normally; once a window is inside its last hour, every second.
  const ms = clock.fast ? 1000 : 60_000 - (Date.now() % 60_000) + 50;
  timer = setTimeout(tick, ms);
}
if (typeof window !== 'undefined') {
  tick();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick();
  });
}
export function setFast(fast: boolean) {
  if (clock.fast !== fast) {
    clock.fast = fast;
    // Re-arm the timer outside the current update so state never changes mid-effect.
    clearTimeout(timer);
    timer = setTimeout(tick, 0);
  }
}

/* ---------- routing (hash based, works from any static host) ---------- */

export interface Route {
  name: 'home' | 'situation' | 'mine' | 'about' | 'sources' | 'notfound';
  id?: string;
  params: URLSearchParams;
}

function parse(hash: string): Route {
  const h = hash.replace(/^#/, '') || '/';
  const [path, query = ''] = h.split('?');
  const params = new URLSearchParams(query);
  const parts = path.split('/').filter(Boolean);
  if (parts.length === 0) return { name: 'home', params };
  if (parts[0] === 's' && parts[1]) return { name: 'situation', id: decodeURIComponent(parts[1]), params };
  if (parts[0] === 'mine') return { name: 'mine', params };
  if (parts[0] === 'about') return { name: 'about', params };
  if (parts[0] === 'sources') return { name: 'sources', params };
  return { name: 'notfound', params };
}

export const route = $state<{ current: Route }>({ current: parse(typeof location !== 'undefined' ? location.hash : '') });

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    route.current = parse(location.hash);
    window.scrollTo({ top: 0 });
  });
}

export function go(path: string) {
  location.hash = path;
}
