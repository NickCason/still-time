import Fuse from 'fuse.js';
import type { Category, Situation } from '../engine/types';
import { body } from './body';
import { money } from './money';
import { work } from './work';
import { government } from './government';
import { court } from './court';

// Local-only drafts (untracked *.drafts.ts files) are loaded by the dev server alone.
const draftModules =
  import.meta.env.MODE === 'development' ? import.meta.glob<Record<string, Situation[]>>('./*.drafts.ts', { eager: true }) : {};
const drafts: Situation[] = Object.values(draftModules).flatMap((m) => Object.values(m).flat());

const all: Situation[] = [...body, ...drafts, ...money, ...work, ...government, ...court];

/** Drafts appear only on the local dev server; tests and the published build never include them. */
const showDrafts = import.meta.env.MODE === 'development';
export const situations: Situation[] = all.filter((s) => showDrafts || !s.draft);
export const draftCount = all.filter((s) => s.draft).length;

export const byId = new Map(situations.map((s) => [s.id, s]));

export const categories: Array<{ id: Category; title: string; blurb: string }> = [
  { id: 'body', title: 'Your health', blurb: 'Exposures and injuries where treatment only works if it starts in time.' },
  { id: 'money', title: 'Money', blurb: 'Fraud, billing errors, debt collectors and contracts you regret.' },
  { id: 'work', title: 'Work', blurb: 'Losing a job, discrimination and retaliation.' },
  { id: 'government', title: 'Letters from the government', blurb: 'Denials, cuts and notices that come with an appeal deadline.' },
  { id: 'court', title: 'Court and disasters', blurb: 'Being sued, and help after a declared disaster.' },
];

const fuse = new Fuse(situations, {
  keys: [
    { name: 'title', weight: 3 },
    { name: 'keywords', weight: 2.5 },
    { name: 'summary', weight: 1 },
  ],
  threshold: 0.38,
  ignoreLocation: true,
  minMatchCharLength: 2,
});

export function search(q: string): Situation[] {
  const t = q.trim();
  if (t.length < 2) return [];
  return fuse.search(t, { limit: 8 }).map((r) => r.item);
}
