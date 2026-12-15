import { DateTime } from 'luxon';
import { computeIdeal, computeWindow, parseMoment, resolveFrom, policyFor, type WindowResult } from './engine/compute';
import type { Answers, Clock, Condition, Situation } from './engine/types';

export type Status = 'asap' | 'open' | 'closing' | 'closed' | 'done' | 'waiting' | 'needs';

export interface Evaluated {
  clock: Clock;
  status: Status;
  result?: WindowResult;
  start?: DateTime;
  closes?: DateTime;
  ideal?: DateTime;
  remainingMs: number;
  totalMs: number;
  elapsedMs: number;
  doneAt?: DateTime;
  /** The start was a date with no time of day. */
  startIsDay?: boolean;
  /** For follow-up clocks waiting on the person's action. */
  parent?: Clock;
  /** Question labels still needed. */
  needs: string[];
}

const HOUR = 3_600_000;

export function matches(cond: Condition | undefined, answers: Answers): boolean {
  if (!cond) return true;
  return Object.entries(cond).every(([key, want]) => {
    const have = answers[key];
    const set = have !== undefined && have !== '';
    if (want === '__set') return set;
    if (want === '__unset') return !set;
    if (Array.isArray(want)) return want.some((w) => w === have);
    return want === have;
  });
}

export function visibleQuestions(s: Situation, answers: Answers) {
  return s.questions.filter((q) => matches(q.showIf, answers));
}

/** Answers plus the moments the person marked clocks as done ("done:<id>"). */
export function effectiveAnswers(answers: Answers, done: Record<string, string>): Answers {
  const out: Answers = { ...answers };
  for (const [id, iso] of Object.entries(done)) out[`done:${id}`] = iso;
  return out;
}

export function closingSoon(remainingMs: number, totalMs: number): boolean {
  if (remainingMs <= HOUR) return true;
  return remainingMs <= Math.min(24 * HOUR, 0.25 * totalMs);
}

export function evaluateSituation(
  s: Situation,
  answers: Answers,
  done: Record<string, string>,
  now: DateTime,
  zone: string,
): Evaluated[] {
  const eff = effectiveAnswers(answers, done);
  const parents = new Map<string, Clock[]>();
  for (const c of s.clocks) for (const child of c.then ?? []) parents.set(child, [...(parents.get(child) ?? []), c]);
  const label = (key: string) => s.questions.find((q) => q.id === key)?.label ?? key;

  const out: Evaluated[] = [];
  for (const clock of s.clocks) {
    if (!matches(clock.appliesIf, eff)) continue;
    const base: Evaluated = { clock, status: 'needs', remainingMs: 0, totalMs: 0, elapsedMs: 0, needs: [] };
    const ps = parents.get(clock.id);
    if (ps?.length) {
      // A follow-up clock starts when the person finishes any one of its parents.
      const finished = ps.find((p) => done[p.id]);
      base.parent = finished ?? ps.find((p) => matches(p.appliesIf, eff)) ?? ps[0];
      if (!finished) {
        out.push({ ...base, status: 'waiting' });
        continue;
      }
    }

    if (!clock.window) {
      // "As soon as possible" clock: show how long it has been.
      const from = clock.openFrom;
      const r = from ? resolveFrom(from, eff, zone, 'earliest') : null;
      if (done[clock.id]) {
        out.push({ ...base, status: 'done', doneAt: DateTime.fromISO(done[clock.id], { zone }) });
        continue;
      }
      if (from && !r?.start) {
        out.push({ ...base, needs: (r?.missing ?? []).map(label) });
        continue;
      }
      const start = r?.start?.at;
      out.push({ ...base, status: 'asap', start, startIsDay: r?.start?.assumedTime, elapsedMs: start ? now.toMillis() - start.toMillis() : 0 });
      continue;
    }

    const result = computeWindow(clock.window, eff, { zone, whose: clock.whose, startLabel: 'start' });
    if (!result.ok) {
      out.push({ ...base, result, needs: result.missing.map((k) => (k.startsWith('done:') ? '' : label(k))).filter(Boolean) });
      continue;
    }
    const closes = result.closes!;
    const start = result.start!;
    const ideal = clock.ideal ? computeIdeal(clock.ideal.span, start) : undefined;
    const remainingMs = closes.toMillis() - now.toMillis();
    const totalMs = Math.max(1, closes.toMillis() - start.toMillis());
    const elapsedMs = now.toMillis() - start.toMillis();
    let status: Status;
    if (done[clock.id]) status = 'done';
    else if (remainingMs <= 0) status = 'closed';
    else if (closingSoon(remainingMs, totalMs)) status = 'closing';
    else status = 'open';
    out.push({
      ...base,
      status,
      result,
      start,
      closes,
      ideal: ideal && ideal < closes ? ideal : undefined,
      remainingMs,
      totalMs,
      elapsedMs,
      doneAt: done[clock.id] ? DateTime.fromISO(done[clock.id], { zone }) : undefined,
    });
  }

  // Open windows first, then closed ones (they say what's still possible),
  // then clocks waiting on the person, then finished ones.
  const rank: Record<Status, number> = { asap: 0, closing: 1, open: 1, needs: 2, closed: 3, waiting: 4, done: 5 };
  return out.sort((a, b) => {
    const r = rank[a.status] - rank[b.status];
    if (r) return r;
    if (a.status === 'closed' && b.status === 'closed') return b.closes!.toMillis() - a.closes!.toMillis();
    const ac = a.closes?.toMillis() ?? Infinity;
    const bc = b.closes?.toMillis() ?? Infinity;
    if (ac !== bc) return ac - bc;
    // Your clocks before theirs when they close together.
    return (a.clock.whose === 'you' ? 0 : 1) - (b.clock.whose === 'you' ? 0 : 1);
  });
}

/** Whether every required starting answer for the situation has been given. */
export function hasAnyStart(s: Situation, answers: Answers, zone: string): boolean {
  return s.questions.some(
    (q) => (q.kind === 'datetime' || q.kind === 'date') && parseMoment(answers[q.id], zone, policyFor('you')) !== null,
  );
}
