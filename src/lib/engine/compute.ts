/**
 * Turns a window rule plus a person's answers into an exact deadline, and keeps
 * a plain-language record of how it was counted so the person can check it.
 *
 * Safety policy: when an input or a rule can be read more than one way, clocks
 * the person must meet ("you") use the EARLIEST possible deadline, and clocks an
 * institution owes the person ("them") use the LATEST.
 */
import { DateTime } from 'luxon';
import { CALENDARS, addCountedDays, rollForward, type CountedDay } from './calendars';
import type { Answers, From, Span, WindowRule, Whose } from './types';

export type Policy = 'earliest' | 'latest';

export interface Step {
  text: string;
  /** Day-by-day trail for business-day counts (shown on request). */
  days?: CountedDay[];
}

export interface Start {
  at: DateTime;
  /** True when only a date was known and we picked a time of day. */
  assumedTime: boolean;
  key: string;
}

export interface WindowResult {
  ok: boolean;
  missing: string[];
  start?: DateTime;
  closes?: DateTime;
  /** The law moves the last day forward to this date (weekend/holiday). Informational. */
  extendedTo?: DateTime;
  ideal?: DateTime;
  steps: Step[];
  /** Different readings of the rule gave different dates. */
  ambiguous: boolean;
}

export const policyFor = (whose: Whose): Policy => (whose === 'you' ? 'earliest' : 'latest');

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/** Parse one answer into a moment in the person's zone. */
export function parseMoment(value: unknown, zone: string, policy: Policy): { at: DateTime; assumedTime: boolean } | null {
  if (typeof value !== 'string' || !value) return null;
  if (DATE_ONLY.test(value)) {
    const day = DateTime.fromISO(value, { zone });
    if (!day.isValid) return null;
    return { at: policy === 'earliest' ? day.startOf('day') : day.endOf('day'), assumedTime: true };
  }
  const at = DateTime.fromISO(value, { zone });
  return at.isValid ? { at, assumedTime: false } : null;
}

export function resolveFrom(from: From, answers: Answers, zone: string, policy: Policy): { start: Start | null; missing: string[]; note?: string } {
  if (typeof from === 'string') {
    const m = parseMoment(answers[from], zone, policy);
    return m ? { start: { ...m, key: from }, missing: [] } : { start: null, missing: [from] };
  }
  const keys = 'later' in from ? from.later : from.earlier;
  const pick = 'later' in from ? 'later' : 'earlier';
  const found: Start[] = [];
  const missing: string[] = [];
  for (const k of keys) {
    const m = parseMoment(answers[k], zone, policy);
    if (m) found.push({ ...m, key: k });
    else missing.push(k);
  }
  if (!found.length) return { start: null, missing };
  found.sort((a, b) => a.at.toMillis() - b.at.toMillis());
  const chosen = pick === 'later' ? found[found.length - 1] : found[0];
  // With "the later of" and a missing date, the known one is the earliest the
  // clock could start: safe for the person, so use it and say so.
  const note = missing.length && pick === 'later' ? 'not-all-known' : undefined;
  return { start: chosen, missing: [], note };
}

function spanText(span: Span): string {
  const n = Math.abs(span.amount);
  if (span.unit === 'business_days') {
    const cal = CALENDARS[span.calendar ?? 'calendar'];
    return `${n} ${n === 1 ? cal.unitLabel.replace(/s$/, '') : cal.unitLabel}`;
  }
  const unit = span.unit === 'days' ? 'day' : span.unit.replace(/s$/, '');
  return `${n} ${unit}${n === 1 ? '' : 's'}`;
}

export const describeSpan = spanText;

const fmtDay = (d: DateTime) => d.toLocaleString({ weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const fmtShort = (d: DateTime) => d.toLocaleString({ weekday: 'short', month: 'short', day: 'numeric' });
const fmtMoment = (d: DateTime) =>
  d.toLocaleString({ weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

/** Add a span to a moment. Business days use the calendar variant given. */
function addSpan(
  at: DateTime,
  span: Span,
  variantIndex: number,
): { end: DateTime; trail?: CountedDay[]; dayBased: boolean } {
  switch (span.unit) {
    case 'minutes':
      return { end: at.plus({ minutes: span.amount }), dayBased: false };
    case 'hours':
      return { end: at.plus({ hours: span.amount }), dayBased: false };
    case 'days':
      return { end: at.plus({ days: span.amount }), dayBased: true };
    case 'months':
      return { end: at.plus({ months: span.amount }), dayBased: true };
    case 'years':
      return { end: at.plus({ years: span.amount }), dayBased: true };
    case 'business_days': {
      const cal = CALENDARS[span.calendar ?? 'bank_days'];
      const v = cal.variants[Math.min(variantIndex, cal.variants.length - 1)];
      const { last, trail } = addCountedDays(at, span.amount, cal, v);
      return { end: last, trail, dayBased: true };
    }
  }
}

function variantCount(rule: WindowRule): number {
  const cals = [rule.span, rule.presume?.span]
    .filter((s): s is Span => !!s && s.unit === 'business_days')
    .map((s) => CALENDARS[s.calendar ?? 'bank_days'].variants.length);
  if (rule.rollForward) cals.push(CALENDARS[rule.rollForward].variants.length);
  return Math.max(1, ...cals);
}

interface Run {
  start: DateTime;
  closes: DateTime;
  extendedTo?: DateTime;
  steps: Step[];
}

function runOnce(rule: WindowRule, begin: DateTime, variant: number, startLabel: string): Run {
  const steps: Step[] = [];
  let at = begin;

  if (rule.presume) {
    const r = addSpan(at, rule.presume.span, variant);
    const presumed = r.dayBased ? r.end.startOf('day') : r.end;
    steps.push({
      text: `${rule.presume.label}: ${spanText(rule.presume.span)} after ${fmtShort(at)} is ${fmtDay(presumed)}.`,
      days: r.trail,
    });
    at = presumed;
  }

  if (rule.fromNextMonth) {
    const next = at.plus({ months: 1 }).startOf('month');
    steps.push({ text: `The period starts with the month after that: ${next.toLocaleString({ month: 'long', year: 'numeric' })}.` });
    const lastDay = next.plus({ months: rule.span.amount }).minus({ days: 1 });
    const closes = lastDay.endOf('day');
    steps.push({ text: `It lasts ${spanText(rule.span)}, through the last day of ${lastDay.toLocaleString({ month: 'long', year: 'numeric' })}.` });
    return { start: at, closes, steps };
  }

  const r = addSpan(at, rule.span, variant);
  const closesAtMode = rule.closesAt ?? (r.dayBased ? 'end_of_day' : 'exact');
  let closes: DateTime;
  if (closesAtMode === 'exact') closes = r.end;
  else if (closesAtMode === 'noon') closes = r.end.set({ hour: 12, minute: 0, second: 0, millisecond: 0 });
  else closes = r.end.endOf('day');

  if (rule.span.unit === 'business_days') {
    const cal = CALENDARS[rule.span.calendar ?? 'bank_days'];
    const skipped = (r.trail ?? []).filter((d) => !d.counted);
    const counted = (r.trail ?? []).filter((d) => d.counted);
    const list = counted.length <= 12 ? ` (${counted.map((d) => `${fmtShort(d.date)} = ${d.index}`).join(', ')})` : '';
    steps.push({ text: `Counted ${spanText(rule.span)} after ${fmtShort(at)}${list}.`, days: r.trail });
    if (skipped.length) {
      const named = skipped.map((d) => `${fmtShort(d.date)} (${d.reason})`);
      steps.push({ text: `Skipped ${named.length} day${named.length === 1 ? '' : 's'} that don't count: ${named.join(', ')}.` });
    }
    steps.push({ text: cal.description });
  } else if (rule.span.amount < 0) {
    steps.push({ text: `That is ${spanText(rule.span)} before ${fmtShort(at)}.` });
  } else if (rule.span.amount === 0) {
    steps.push({ text: `Same day as the ${startLabel}.` });
  } else {
    steps.push({ text: `Added ${spanText(rule.span)} to ${r.dayBased ? fmtShort(at) : fmtMoment(at)}.` });
  }

  if (closesAtMode === 'end_of_day') steps.push({ text: `The window closes at the end of ${fmtDay(closes)} (11:59 PM your time).` });
  else if (closesAtMode === 'noon') steps.push({ text: `The window closes at noon on ${fmtDay(closes)}.` });
  else steps.push({ text: `The window closes at ${fmtMoment(closes)}.` });

  let extendedTo: DateTime | undefined;
  if (rule.rollForward) {
    const cal = CALENDARS[rule.rollForward];
    const v = cal.variants[Math.min(variant, cal.variants.length - 1)];
    const rf = rollForward(closes, cal, v);
    if (rf.skipped.length) {
      extendedTo = rf.date.endOf('day');
      steps.push({
        text: `${fmtShort(closes)} doesn't count (${rf.skipped[0].reason}), so the rule moves the last day to ${fmtDay(extendedTo)}. We still show the earlier date so you don't cut it close.`,
      });
    }
  }
  return { start: at, closes, extendedTo, steps };
}

/** Resolve spans whose length comes from an answer. */
function resolveSpans(rule: WindowRule, answers: Answers): { rule: WindowRule; usedFallback: boolean } {
  const s = rule.span;
  if (!s.amountFrom) return { rule, usedFallback: false };
  const n = Number(answers[s.amountFrom]);
  if (Number.isFinite(n) && n > 0) return { rule: { ...rule, span: { ...s, amount: n } }, usedFallback: false };
  return { rule, usedFallback: true };
}

export function computeWindow(input: WindowRule, answers: Answers, opts: { zone: string; whose: Whose; startLabel?: string }): WindowResult {
  if (input.or?.length) return computeAlternatives(input, answers, opts);
  return computeSingle(input, answers, opts);
}

/** Several rules for one deadline: compute each that has its inputs, then pick by policy. */
function computeAlternatives(input: WindowRule, answers: Answers, opts: { zone: string; whose: Whose; startLabel?: string }): WindowResult {
  const { or, ...first } = input;
  const rules = [first, ...(or ?? [])];
  const results = rules.map((r) => ({ label: r.label ?? 'the rule', res: computeSingle(r, answers, opts) }));
  const ok = results.filter((x) => x.res.ok);
  if (!ok.length) {
    const missing = [...new Set(results.flatMap((x) => x.res.missing))];
    return { ok: false, missing, steps: [], ambiguous: false };
  }
  ok.sort((a, b) => a.res.closes!.toMillis() - b.res.closes!.toMillis());
  const policy = policyFor(opts.whose);
  const pick = policy === 'earliest' ? ok[0] : ok[ok.length - 1];
  const steps: Step[] = [{ text: `Two sources state this deadline differently. Under ${pick.label}:` }, ...pick.res.steps];
  for (const other of ok) {
    if (other === pick) continue;
    steps.push({
      text: `Under ${other.label}, it would close ${fmtMoment(other.res.closes!)}. We show the ${policy === 'earliest' ? 'earlier' : 'later'} one.`,
    });
  }
  const skipped = results.filter((x) => !x.res.ok);
  if (skipped.length) steps.push({ text: `Not counted yet: ${skipped.map((x) => x.label).join(', ')} (it needs an answer above).` });
  return { ...pick.res, steps, ambiguous: ok.length > 1 && ok[0].res.closes!.toMillis() !== ok[ok.length - 1].res.closes!.toMillis() };
}

function computeSingle(input: WindowRule, answers: Answers, opts: { zone: string; whose: Whose; startLabel?: string }): WindowResult {
  const { rule, usedFallback } = resolveSpans(input, answers);
  const policy = policyFor(opts.whose);
  const { start, missing, note } = resolveFrom(rule.from, answers, opts.zone, policy);
  if (!start) return { ok: false, missing, steps: [], ambiguous: false };

  const lead: Step[] = [];
  if (start.assumedTime && (rule.span.unit === 'hours' || rule.span.unit === 'minutes')) {
    lead.push({
      text:
        policy === 'earliest'
          ? `You gave a date without a time, so we assumed the start of that day. That gives the earliest possible deadline.`
          : `You gave a date without a time, so we assumed the end of that day.`,
    });
  }
  if (usedFallback) {
    lead.push({ text: `You didn't say how many days you were given, so we counted ${spanText(rule.span)}. Use the number on your papers if it's different.` });
  }
  if (note === 'not-all-known') {
    lead.push({ text: `One of the dates isn't known yet. We counted from the one you gave. If the other comes later, your window runs from that one instead.` });
  }

  const n = variantCount(rule);
  const runs = Array.from({ length: n }, (_, i) => runOnce(rule, start.at, i, opts.startLabel ?? 'start'));
  runs.sort((a, b) => a.closes.toMillis() - b.closes.toMillis());
  const pick = policy === 'earliest' ? runs[0] : runs[runs.length - 1];
  const ambiguous = runs[0].closes.toMillis() !== runs[runs.length - 1].closes.toMillis();
  const steps = [...lead, ...pick.steps];
  if (ambiguous) {
    const other = policy === 'earliest' ? runs[runs.length - 1] : runs[0];
    steps.push({
      text:
        policy === 'earliest'
          ? `Depending on which days count, this could run as late as ${fmtDay(other.closes)}. We show the earliest date so you’re never late.`
          : `Depending on which days count, they could owe you this as early as ${fmtDay(other.closes)}. We show the latest date so we never call them late too soon.`,
    });
  }
  return { ok: true, missing: [], start: pick.start, closes: pick.closes, extendedTo: pick.extendedTo, steps, ambiguous };
}

/** The ideal (best-by) moment inside a window, counted from the same start. */
export function computeIdeal(span: Span, start: DateTime): DateTime {
  const r = addSpan(start, span, 0);
  return r.dayBased ? r.end.endOf('day') : r.end;
}
