/**
 * Business-day calendars.
 *
 * US law does not have one "business day". Each rule defines its own, and the
 * differences change real deadlines:
 *
 *  - Regulation E (bank transfers, 12 CFR 1005.2(d)): any day YOUR bank is open
 *    for substantially all business. A bank open on Saturdays may count them
 *    (comment 2(d)-2), so we can't know for sure.
 *  - Regulation F (debt collection, 12 CFR 1006.34(b)(5)): excludes "legal
 *    public holidays identified in 5 U.S.C. 6103(a), Saturdays, and Sundays".
 *  - TILA rescission (12 CFR 1026.2(a)(6)): every day except Sundays and legal
 *    public holidays, so Saturdays count. When a holiday falls on Saturday, the
 *    observed Friday still counts (comment 2(a)(6)-2).
 *  - FTC Cooling-Off Rule (16 CFR 429.0(f)): every day except Sunday or any
 *    federal holiday. Saturdays count.
 *  - DOT airline refunds (14 CFR 260.2): Monday to Friday, excluding federal
 *    holidays.
 *
 * Where the text leaves something open, a calendar lists more than one reading
 * ("variant"). The engine computes the deadline under every variant, and shows
 * the earliest for clocks a person must meet and the latest for clocks an
 * institution owes them.
 */
import { DateTime } from 'luxon';
import { allForYear } from '@18f/us-federal-holidays';

export type CalendarId = 'calendar' | 'bank_days' | 'federal_weekdays' | 'rescission_days' | 'cooling_off_days' | 'dot_days';

/** One reading of a calendar. */
export interface Variant {
  countsSaturday: boolean;
  skipHolidays: boolean;
  /** Skip the Friday before a Saturday holiday (federal observance). */
  shiftSaturday: boolean;
  /** Skip the Monday after a Sunday holiday (federal observance). */
  shiftSunday: boolean;
  /** Short note for "how we counted" when variants disagree. */
  label: string;
}

export interface CalendarSpec {
  id: CalendarId;
  /** Short phrase used inside sentences: "2 business days". */
  unitLabel: string;
  /** Full explanation shown in "how we counted". */
  description: string;
  variants: Variant[];
}

const MON_FRI_OBSERVED: Variant = {
  countsSaturday: false,
  skipHolidays: true,
  shiftSaturday: true,
  shiftSunday: true,
  label: 'Monday to Friday, skipping federal holidays as observed',
};
const MON_FRI_ACTUAL: Variant = {
  countsSaturday: false,
  skipHolidays: true,
  shiftSaturday: false,
  shiftSunday: false,
  label: 'Monday to Friday, skipping federal holidays on their actual dates',
};
const MON_SAT_ACTUAL: Variant = {
  countsSaturday: true,
  skipHolidays: true,
  shiftSaturday: false,
  shiftSunday: false,
  label: 'Monday to Saturday, skipping federal holidays on their actual dates',
};
const MON_SAT_OBSERVED: Variant = {
  countsSaturday: true,
  skipHolidays: true,
  shiftSaturday: true,
  shiftSunday: true,
  label: 'Monday to Saturday, skipping federal holidays as observed',
};

export const CALENDARS: Record<CalendarId, CalendarSpec> = {
  calendar: {
    id: 'calendar',
    unitLabel: 'days',
    description: 'Every calendar day counts, including weekends and holidays.',
    variants: [{ countsSaturday: true, skipHolidays: false, shiftSaturday: false, shiftSunday: false, label: 'every day' }],
  },
  bank_days: {
    id: 'bank_days',
    unitLabel: 'business days',
    description:
      'For bank transfers, a business day is any day your bank is open for substantially all of its business. Most banks are open Monday to Friday except federal holidays, but some count Saturdays. Since we can’t know your bank’s hours, your own deadline counts Saturdays and holidays, which gives the earliest possible date. A deadline the bank owes you counts only Monday to Friday, skipping holidays.',
    variants: [
      { countsSaturday: true, skipHolidays: false, shiftSaturday: false, shiftSunday: false, label: 'a bank open Monday to Saturday, holidays included' },
      { ...MON_FRI_ACTUAL, shiftSunday: true, label: 'a bank on the Federal Reserve holiday schedule, Monday to Friday' },
      MON_FRI_OBSERVED,
    ],
  },
  federal_weekdays: {
    id: 'federal_weekdays',
    unitLabel: 'business days',
    description:
      'Counts Monday to Friday and skips federal legal public holidays. When a holiday falls on a weekend, the rule could be read as also skipping the weekday it’s observed on; we use whichever reading is safer for you.',
    variants: [MON_FRI_ACTUAL, MON_FRI_OBSERVED],
  },
  rescission_days: {
    id: 'rescission_days',
    unitLabel: 'business days',
    description:
      'For this right, Saturdays count. Only Sundays and federal legal public holidays are skipped. When a holiday falls on a Saturday, the Friday it’s observed on still counts.',
    variants: [MON_SAT_ACTUAL],
  },
  cooling_off_days: {
    id: 'cooling_off_days',
    unitLabel: 'business days',
    description:
      'Under the FTC Cooling-Off Rule, every day counts except Sundays and federal holidays, so Saturdays count. When a holiday falls on a weekend, we use whichever reading of the observed day is safer for you.',
    variants: [MON_SAT_ACTUAL, MON_SAT_OBSERVED],
  },
  dot_days: {
    id: 'dot_days',
    unitLabel: 'business days',
    description: 'Airline refund rules count Monday to Friday, skipping federal holidays.',
    variants: [MON_FRI_ACTUAL, MON_FRI_OBSERVED],
  },
};

const holidayCache = new Map<string, Map<string, string>>();

/** ISO dates (yyyy-MM-dd) → holiday name, for one year and one shift reading. */
function holidaysFor(year: number, shiftSaturday: boolean, shiftSunday: boolean): Map<string, string> {
  const key = `${year}|${shiftSaturday ? 1 : 0}${shiftSunday ? 1 : 0}`;
  const hit = holidayCache.get(key);
  if (hit) return hit;
  const map = new Map<string, string>();
  for (const h of allForYear(year, { shiftSaturdayHolidays: shiftSaturday, shiftSundayHolidays: shiftSunday })) {
    const [y, m, d] = h.dateString.split('-').map(Number);
    map.set(DateTime.fromObject({ year: y, month: m, day: d }).toISODate()!, h.name);
  }
  holidayCache.set(key, map);
  return map;
}

/** Holiday name for a date under a reading, or null. Checks next year too (a Saturday New Year's Day observed on Dec 31). */
export function holidayName(date: DateTime, v: Variant): string | null {
  if (!v.skipHolidays) return null;
  const iso = date.toISODate()!;
  for (const y of [date.year, date.year + 1]) {
    const name = holidaysFor(y, v.shiftSaturday, v.shiftSunday).get(iso);
    if (name) return name;
  }
  return null;
}

export interface DayVerdict {
  counts: boolean;
  /** Why the day is skipped, e.g. "Sunday" or "Christmas Day (holiday)". */
  reason?: string;
}

export function judgeDay(date: DateTime, cal: CalendarSpec, v: Variant): DayVerdict {
  if (cal.id === 'calendar') return { counts: true };
  if (date.weekday === 7) return { counts: false, reason: 'Sunday' };
  if (date.weekday === 6 && !v.countsSaturday) return { counts: false, reason: 'Saturday' };
  const h = holidayName(date, v);
  if (h) return { counts: false, reason: `${h} (holiday)` };
  return { counts: true };
}

export interface CountedDay {
  date: DateTime;
  counted: boolean;
  /** 1-based index among counted days. */
  index?: number;
  reason?: string;
}

/**
 * Count `n` qualifying days after `start` (the start day itself never counts).
 * Returns the last counted day plus the day-by-day trail for "how we counted".
 */
export function addCountedDays(start: DateTime, n: number, cal: CalendarSpec, v: Variant): { last: DateTime; trail: CountedDay[] } {
  const trail: CountedDay[] = [];
  let day = start.startOf('day');
  let counted = 0;
  for (let guard = 0; counted < n && guard < 5000; guard++) {
    day = day.plus({ days: 1 });
    const verdict = judgeDay(day, cal, v);
    if (verdict.counts) {
      counted++;
      trail.push({ date: day, counted: true, index: counted });
    } else {
      trail.push({ date: day, counted: false, reason: verdict.reason });
    }
  }
  return { last: day, trail };
}

/** First day on or after `date` that counts under the calendar reading. */
export function rollForward(date: DateTime, cal: CalendarSpec, v: Variant): { date: DateTime; skipped: CountedDay[] } {
  const skipped: CountedDay[] = [];
  let day = date.startOf('day');
  for (let guard = 0; guard < 30; guard++) {
    const verdict = judgeDay(day, cal, v);
    if (verdict.counts) return { date: day, skipped };
    skipped.push({ date: day, counted: false, reason: verdict.reason });
    day = day.plus({ days: 1 });
  }
  return { date: day, skipped };
}
