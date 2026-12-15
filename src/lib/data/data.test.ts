/**
 * Integrity checks every situation must pass before it ships. These are the
 * mistakes that would silently hide a deadline from someone.
 */
import { describe, expect, it } from 'vitest';
import { DateTime } from 'luxon';
import { situations } from './index';
import { evaluateSituation } from '../evaluate';
import type { Answers, From, Situation } from '../engine/types';

const fromKeys = (f: From | undefined): string[] => (!f ? [] : typeof f === 'string' ? [f] : 'later' in f ? f.later : f.earlier);

describe('situation data', () => {
  it('has unique situation ids', () => {
    const ids = situations.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const s of situations) {
    describe(s.id, () => {
      const qids = new Set(s.questions.map((q) => q.id));
      const cids = new Set(s.clocks.map((c) => c.id));

      it('has unique clock ids and well-formed questions', () => {
        expect(cids.size).toBe(s.clocks.length);
        for (const q of s.questions) {
          if (q.kind === 'choice') expect(q.choices?.length, `${q.id} choices`).toBeGreaterThan(1);
          for (const k of Object.keys(q.showIf ?? {})) expect(qids.has(k), `${q.id} showIf ${k}`).toBe(true);
        }
      });

      for (const c of s.clocks) {
        it(`clock ${c.id} is sourced and wired`, () => {
          expect(c.sources.length, 'needs a source').toBeGreaterThan(0);
          for (const src of c.sources) {
            expect(src.url).toMatch(/^https:\/\//);
            expect(src.quote.length, `quote for ${src.cite}`).toBeGreaterThan(20);
            expect(src.cite.length).toBeGreaterThan(1);
          }
          expect(c.afterClose.length, 'never leave a dead end').toBeGreaterThan(20);
          expect(c.stakes.length).toBeGreaterThan(20);
          const keys = [...fromKeys(c.window?.from), ...(c.window?.or ?? []).flatMap((o) => fromKeys(o.from)), ...fromKeys(c.openFrom)];
          for (const k of keys) {
            if (k.startsWith('done:')) expect(cids.has(k.slice(5)), `${c.id} counts from unknown clock ${k}`).toBe(true);
            else expect(qids.has(k), `${c.id} counts from unknown question ${k}`).toBe(true);
          }
          for (const k of Object.keys(c.appliesIf ?? {})) expect(qids.has(k), `${c.id} appliesIf ${k}`).toBe(true);
          for (const t of c.then ?? []) expect(cids.has(t), `${c.id} then ${t}`).toBe(true);
          if (c.window?.span.unit === 'business_days') expect(c.window.span.calendar, 'business days need a calendar').toBeTruthy();
          expect(c.title.length, 'title fits the ruler').toBeLessThanOrEqual(44);
          if (!c.window) expect(c.openFrom, 'open-ended clocks say when they started').toBeTruthy();
        });
      }

      it('links only to published situations', () => {
        for (const r of s.related ?? []) expect(situations.some((x) => x.id === r), `${s.id} related ${r}`).toBe(true);
      });

      it('produces deadlines once the questions are answered', () => {
        const answers = fill(s);
        const items = evaluateSituation(s, answers, {}, DateTime.fromISO('2026-12-14T12:00', { zone: 'America/Chicago' }), 'America/Chicago');
        const computed = items.filter((i) => ['open', 'closing', 'closed', 'asap'].includes(i.status));
        expect(computed.length, 'at least one clock should compute').toBeGreaterThan(0);
        const needs = items.filter((i) => i.status === 'needs');
        // Clocks may still need an optional date, but never a question that doesn't exist.
        for (const n of needs) for (const label of n.needs) expect(s.questions.some((q) => q.label === label)).toBe(true);
      });
    });
  }
});

function fill(s: Situation): Answers {
  const a: Answers = {};
  for (const q of s.questions) {
    if (q.kind === 'datetime') a[q.id] = '2026-12-14T09:30';
    else if (q.kind === 'date') a[q.id] = '2026-12-14';
    else if (q.defaultValue !== undefined) a[q.id] = q.defaultValue;
    else if (q.kind === 'yesno') a[q.id] = true;
    else if (q.choices?.length) a[q.id] = q.choices[0].value;
  }
  return a;
}
