import { DateTime } from 'luxon';

export interface Part {
  value: string;
  unit: string;
}

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

/**
 * Remaining time as big-number parts: [{value:'70', unit:'h'}, {value:'12', unit:'min'}].
 * Hour-based windows ("within 72 hours") count down in hours so the number
 * matches the rule; day-based windows count down in days.
 */
export function durationParts(ms: number, prefer: 'hours' | 'days' = 'days'): Part[] {
  const t = Math.max(0, ms);
  if (prefer === 'hours' && t >= HOUR && t < 200 * HOUR) {
    const h = Math.floor(t / HOUR);
    const m = Math.floor((t - h * HOUR) / MIN);
    return [{ value: String(h), unit: 'h' }, { value: String(m).padStart(2, '0'), unit: 'min' }];
  }
  if (t >= 14 * DAY) {
    const d = Math.floor(t / DAY);
    return [{ value: String(d), unit: 'days' }];
  }
  if (t >= 2 * DAY) {
    const d = Math.floor(t / DAY);
    const h = Math.floor((t - d * DAY) / HOUR);
    return h ? [{ value: String(d), unit: 'days' }, { value: String(h), unit: 'h' }] : [{ value: String(d), unit: 'days' }];
  }
  if (t >= HOUR) {
    const h = Math.floor(t / HOUR);
    const m = Math.floor((t - h * HOUR) / MIN);
    return [{ value: String(h), unit: 'h' }, { value: String(m).padStart(2, '0'), unit: 'min' }];
  }
  const m = Math.max(0, Math.floor(t / MIN));
  return [{ value: String(m), unit: 'min' }];
}

/** "2 days, 3 hours", "45 minutes" — for sentences and screen readers. */
export function durationWords(ms: number): string {
  const t = Math.abs(ms);
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
  if (t >= 60 * DAY) {
    const months = Math.round(t / (30.44 * DAY));
    return plural(months, 'month');
  }
  if (t >= 2 * DAY) {
    const d = Math.floor(t / DAY);
    const h = Math.floor((t - d * DAY) / HOUR);
    return h && d < 14 ? `${plural(d, 'day')}, ${plural(h, 'hour')}` : plural(d, 'day');
  }
  if (t >= HOUR) {
    const h = Math.floor(t / HOUR);
    const m = Math.floor((t - h * HOUR) / MIN);
    return m ? `${plural(h, 'hour')}, ${plural(m, 'minute')}` : plural(h, 'hour');
  }
  return plural(Math.max(1, Math.floor(t / MIN)), 'minute');
}

function dayWord(d: DateTime, now: DateTime): string | null {
  const diff = Math.round(d.startOf('day').diff(now.startOf('day'), 'days').days);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  return null;
}

/** "Tomorrow, 8:00 PM" · "Wednesday, December 16, 11:59 PM" · "February 17, 2027, 11:59 PM" */
export function momentLabel(d: DateTime, now: DateTime): string {
  // "Wednesday, 12:00 AM" is easy to misread as Wednesday night. Say which night.
  if (d.hour === 0 && d.minute === 0) {
    const night = d.minus({ days: 1 });
    const diff = Math.round(night.startOf('day').diff(now.startOf('day'), 'days').days);
    if (diff === 0) return 'Midnight tonight';
    if (diff === -1) return 'Midnight last night';
    if (diff === 1) return 'Midnight tomorrow night';
    const name = Math.abs(diff) < 6 ? night.toLocaleString({ weekday: 'long' }) : night.toLocaleString(night.year === now.year ? { weekday: 'long', month: 'long', day: 'numeric' } : { month: 'long', day: 'numeric', year: 'numeric' });
    return `Midnight at the end of ${name}`;
  }
  const time = d.toLocaleString(DateTime.TIME_SIMPLE);
  const word = dayWord(d, now);
  if (word) return `${word}, ${time}`;
  const sameYear = d.year === now.year;
  const withinWeek = Math.abs(d.diff(now, 'days').days) < 6;
  const date = withinWeek
    ? d.toLocaleString({ weekday: 'long' })
    : d.toLocaleString(sameYear ? { weekday: 'long', month: 'long', day: 'numeric' } : { month: 'long', day: 'numeric', year: 'numeric' });
  return `${date}, ${time}`;
}

/** Date only: "Wednesday, December 16" or "February 17, 2027". */
export function dayLabel(d: DateTime, now: DateTime): string {
  const word = dayWord(d, now);
  if (word) return word;
  return d.toLocaleString(d.year === now.year ? { weekday: 'long', month: 'long', day: 'numeric' } : { month: 'long', day: 'numeric', year: 'numeric' });
}

export function shortDay(d: DateTime): string {
  return d.toLocaleString({ month: 'short', day: 'numeric' });
}

/** Lower-case the first letter for mid-sentence use, unless the first word is an acronym ("IRS", "COBRA"). */
export function midSentence(title: string): string {
  const first = title.split(/\s+/)[0] ?? '';
  if (first.length > 1 && first === first.toUpperCase()) return title;
  return title.charAt(0).toLowerCase() + title.slice(1);
}

/** For use after a verb ("closes today, 11:59 PM"): lower-case relative words, keep weekday and month names. */
export function inSentence(label: string): string {
  return /^(Today|Tomorrow|Yesterday|Midnight)\b/.test(label) ? label.charAt(0).toLowerCase() + label.slice(1) : label;
}
