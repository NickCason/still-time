import { describe, expect, it } from 'vitest';
import { DateTime } from 'luxon';
import { buildCalendar } from './calendar';
import { evaluateSituation } from './evaluate';
import { byId } from './data';

const zone = 'America/New_York';

describe('calendar export', () => {
  const s = byId.get('debit-card')!;
  const now = DateTime.fromISO('2026-12-14T10:00', { zone });
  const items = evaluateSituation(s, { lost: true, learned: '2026-12-14T08:00', statement: '2026-12-10' }, {}, now, zone);

  it('puts a day-based deadline reminder at 9 AM on the last day, not 11:59 PM', () => {
    const ics = buildCalendar(s, items, { discreet: false, now })!;
    expect(ics).toContain('BEGIN:VCALENDAR');
    // Last day to report is Wed Dec 16 2026; 9:00 AM New York = 14:00 UTC.
    expect(ics).toMatch(/DTSTART:20261216T140000Z/);
    expect(ics).toContain('BEGIN:VALARM');
    expect(ics).toContain('Deadline: Report the loss to your bank');
  });

  it('discreet mode hides what the reminder is about', () => {
    const ics = buildCalendar(s, items, { discreet: true, now })!;
    expect(ics).not.toContain('bank');
    expect(ics).toContain('SUMMARY:Reminder');
  });

  it('skips windows that have already closed', () => {
    const later = DateTime.fromISO('2027-03-01T10:00', { zone });
    const closed = evaluateSituation(s, { lost: true, learned: '2026-12-14T08:00', statement: '2026-12-10' }, {}, later, zone);
    expect(buildCalendar(s, closed, { discreet: false, now: later })).toBeNull();
  });
});
