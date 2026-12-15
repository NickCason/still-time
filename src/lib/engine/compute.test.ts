import { describe, expect, it } from 'vitest';
import { computeWindow } from './compute';
import type { WindowRule } from './types';

const LA = 'America/Los_Angeles';
const day = (r: ReturnType<typeof computeWindow>) => r.closes!.toISODate();
const run = (rule: WindowRule, answers: Record<string, string>, whose: 'you' | 'them' = 'you') =>
  computeWindow(rule, answers, { zone: LA, whose });

describe('bank business days (Regulation E: the days YOUR bank is open)', () => {
  const rule: WindowRule = { from: 'learned', span: { amount: 2, unit: 'business_days', calendar: 'bank_days' } };

  it('counts two weekdays after a Monday', () => {
    expect(day(run(rule, { learned: '2026-12-14' }))).toBe('2026-12-16');
  });

  it('your deadline assumes your bank might count Saturday (comment 6(b)(1)-3 example: Friday → Monday)', () => {
    // Learned Fri Dec 11: Sat 12 = 1 (if open), Sun skip, Mon 14 = 2
    const r = run(rule, { learned: '2026-12-11T18:00' });
    expect(day(r)).toBe('2026-12-14');
    expect(r.ambiguous).toBe(true);
  });

  it('your deadline doesn’t assume Christmas is skipped', () => {
    // Earliest reading counts Fri Dec 25 (a bank could be open) and Sat 26: Fri 25 = 1, Sat 26 = 2
    expect(day(run(rule, { learned: '2026-12-24' }))).toBe('2026-12-26');
  });

  it('the bank’s own clock skips weekends and holidays (latest reading)', () => {
    // Thu Dec 24 → Fri 25 holiday, Sat, Sun skipped → Mon 28 = 1, Tue 29 = 2
    expect(day(run(rule, { learned: '2026-12-24' }, 'them'))).toBe('2026-12-29');
  });

  it('closes at the end of the day, local time', () => {
    const r = run(rule, { learned: '2026-12-14' });
    expect(r.closes!.toFormat('HH:mm')).toBe('23:59');
  });
});

describe('rescission business days (TILA): Saturdays count', () => {
  const rule: WindowRule = { from: 'signed', span: { amount: 3, unit: 'business_days', calendar: 'rescission_days' } };
  it('Friday signing → Tuesday', () => {
    expect(day(run(rule, { signed: '2026-12-18' }))).toBe('2026-12-22');
  });
  it('skips MLK Day', () => {
    // Sat Jan 16 2027 → Sun skip, Mon 18 MLK skip, Tue 19 = 1, Wed 20 = 2, Thu 21 = 3
    expect(day(run(rule, { signed: '2027-01-16' }))).toBe('2027-01-21');
  });
  it('the observed Friday of a Saturday holiday still counts (comment 2(a)(6)-2)', () => {
    // Wed July 1 2026: Thu 2 = 1, Fri 3 = 2 (observed holiday counts), Sat 4 July 4 skip, Sun skip, Mon 6 = 3
    expect(day(run(rule, { signed: '2026-07-01' }))).toBe('2026-07-06');
  });
  it('matches the commentary example: Friday June 1 → Tuesday June 5', () => {
    // comment 23(a)(3)-1.ii.A uses 2018 dates
    expect(day(run(rule, { signed: '2018-06-01' }))).toBe('2018-06-05');
  });
});

describe('FTC Cooling-Off business days (16 CFR 429.0(f): any federal holiday)', () => {
  const rule: WindowRule = { from: 'sale', span: { amount: 3, unit: 'business_days', calendar: 'cooling_off_days' } };
  it('Saturday counts; Sunday does not', () => {
    // FTC example shape: Friday sale → Sat = 1, Sun skip, Mon = 2, Tue = 3
    expect(day(run(rule, { sale: '2026-12-11' }))).toBe('2026-12-15');
  });
  it('skips Martin Luther King Jr. Day (it is a federal holiday)', () => {
    // Sat Jan 16 2027 → Sun skip, Mon 18 MLK skip, Tue 19 = 1, Wed 20 = 2, Thu 21 = 3
    expect(day(run(rule, { sale: '2027-01-16' }))).toBe('2027-01-21');
  });
  it('skips Columbus Day', () => {
    // Sat Oct 10 2026 → Sun skip, Mon Oct 12 Columbus skip, Tue 13 = 1, Wed 14 = 2, Thu 15 = 3
    expect(day(run(rule, { sale: '2026-10-10' }))).toBe('2026-10-15');
  });
  it('when a holiday falls on Saturday, uses the earlier reading for the buyer', () => {
    // July 4 2026 is a Saturday (observed Fri July 3). Sale Wed July 1:
    // actual-date reading: Thu 2 = 1, Fri 3 = 2, Sat 4 skip, Sun skip, Mon 6 = 3 → Jul 6
    // observed reading:   Thu 2 = 1, Fri 3 skip, Sat 4 = 2, Sun skip, Mon 6 = 3 → Jul 6
    expect(day(run(rule, { sale: '2026-07-01' }))).toBe('2026-07-06');
  });
});

describe('presumed receipt', () => {
  it('Regulation F: five days excluding weekends and holidays, then 30 days', () => {
    const rule: WindowRule = {
      from: 'sent',
      presume: { span: { amount: 5, unit: 'business_days', calendar: 'federal_weekdays' }, label: 'Assumed received' },
      span: { amount: 30, unit: 'days' },
    };
    // Wed Dec 23 2026: Thu 24 = 1, Fri 25 Christmas skip, Mon 28 = 2, Tue 29 = 3, Wed 30 = 4, Thu 31 = 5
    // + 30 days → Sat Jan 30 2027
    const r = run(rule, { sent: '2026-12-23' });
    expect(r.start!.toISODate()).toBe('2026-12-31');
    expect(day(r)).toBe('2027-01-30');
  });

  it('Social Security: 5 calendar days, then 60 days', () => {
    const rule: WindowRule = {
      from: 'notice',
      presume: { span: { amount: 5, unit: 'days' }, label: 'Presumed received' },
      span: { amount: 60, unit: 'days' },
    };
    expect(day(run(rule, { notice: '2026-12-14' }))).toBe('2027-02-17');
  });
});

describe('hour windows', () => {
  const pep: WindowRule = { from: 'exposure', span: { amount: 72, unit: 'hours' } };
  it('72 hours to the minute', () => {
    const r = run(pep, { exposure: '2026-12-14T20:00' });
    expect(r.closes!.toISO()).toBe('2026-12-17T20:00:00.000-08:00');
  });
  it('crossing the start of daylight saving time adds real hours', () => {
    // DST starts Sun Mar 14 2027. 72 real hours after Fri 8 PM PST is Mon 9 PM PDT.
    const r = run(pep, { exposure: '2027-03-12T20:00' });
    expect(r.closes!.toISO()).toBe('2027-03-15T21:00:00.000-07:00');
  });
  it('a date with no time assumes the start of that day (earliest deadline)', () => {
    const r = run(pep, { exposure: '2026-12-14' });
    expect(r.closes!.toISO()).toBe('2026-12-17T00:00:00.000-08:00');
    expect(r.steps[0].text).toMatch(/start of that day/);
  });
});

describe('composite starts', () => {
  it('COBRA: 60 days from the later of two dates', () => {
    const rule: WindowRule = { from: { later: ['coverage_end', 'notice'] }, span: { amount: 60, unit: 'days' } };
    expect(day(run(rule, { coverage_end: '2026-12-31', notice: '2027-01-15' }))).toBe('2027-03-16');
  });
  it('the later-of rule falls back to the known date and says so', () => {
    const rule: WindowRule = { from: { later: ['coverage_end', 'notice'] }, span: { amount: 60, unit: 'days' } };
    const r = run(rule, { coverage_end: '2026-12-31' });
    expect(day(r)).toBe('2027-03-01');
    expect(r.steps.some((s) => /isn't known yet/.test(s.text))).toBe(true);
  });
  it('reports what is missing', () => {
    const r = run({ from: 'x', span: { amount: 1, unit: 'days' } }, {});
    expect(r.ok).toBe(false);
    expect(r.missing).toEqual(['x']);
  });
});

describe('month-based and before-the-date windows', () => {
  it('Medicare-style: 8 months starting the month after', () => {
    const rule: WindowRule = { from: 'end', fromNextMonth: true, span: { amount: 8, unit: 'months' } };
    expect(day(run(rule, { end: '2026-12-15' }))).toBe('2027-08-31');
  });
  it('noon the day before', () => {
    const rule: WindowRule = { from: 'ends', span: { amount: -1, unit: 'days' }, closesAt: 'noon' };
    const r = run(rule, { ends: '2026-12-18' });
    expect(r.closes!.toISO()).toBe('2026-12-17T12:00:00.000-08:00');
  });
  it('midnight of the same day', () => {
    const rule: WindowRule = { from: 'discharge', span: { amount: 0, unit: 'days' } };
    expect(run(rule, { discharge: '2026-12-18' }).closes!.toFormat('yyyy-MM-dd HH:mm')).toBe('2026-12-18 23:59');
  });
});

describe('length taken from an answer', () => {
  const rule: WindowRule = { from: 'served', span: { amount: 20, unit: 'days', amountFrom: 'days' } };
  it('uses the number the person gives', () => {
    expect(day(run(rule, { served: '2026-12-01', days: '30' }))).toBe('2026-12-31');
  });
  it('falls back to the default and says so', () => {
    const r = run(rule, { served: '2026-12-01' });
    expect(day(r)).toBe('2026-12-21');
    expect(r.steps[0].text).toMatch(/didn't say how many days/);
  });
});

describe('roll forward', () => {
  it('notes the legal extension but keeps the earlier date', () => {
    // 60 days after Nov 1 2026 is Thu Dec 31 2026; pick a start that lands on a Saturday:
    // Nov 2 2026 + 60 = Fri Jan 1 2027 (New Year's Day) → extended to Mon Jan 4.
    const rule: WindowRule = { from: 'd', span: { amount: 60, unit: 'days' }, rollForward: 'federal_weekdays' };
    const r = run(rule, { d: '2026-11-02' });
    expect(day(r)).toBe('2027-01-01');
    expect(r.extendedTo!.toISODate()).toBe('2027-01-04');
  });
});

describe('policy for institutions’ clocks', () => {
  it('a date-only start for their clock assumes the end of that day', () => {
    const r = run({ from: 'x', span: { amount: 1, unit: 'hours' } }, { x: '2026-12-14' }, 'them');
    expect(r.closes!.toFormat('yyyy-MM-dd HH:mm')).toBe('2026-12-15 00:59');
  });
});

describe('alternative rules for one deadline', () => {
  const rule: WindowRule = {
    label: 'the regulation (noon the day after you got the notice)',
    from: 'notice',
    span: { amount: 1, unit: 'days' },
    closesAt: 'noon',
    or: [{ label: 'the notice form (noon the day before care ends)', from: 'ends', span: { amount: -1, unit: 'days' }, closesAt: 'noon' }],
  };
  it('your clock takes the earlier of the two', () => {
    // Notice Mon Dec 14 → reg: noon Tue Dec 15. Care ends Wed Dec 16 → form: noon Tue Dec 15. Equal.
    // Care ends Tue Dec 15 → form: noon Mon Dec 14 (earlier) → that one wins.
    const r = run(rule, { notice: '2026-12-14', ends: '2026-12-15' });
    expect(r.closes!.toFormat('yyyy-MM-dd HH:mm')).toBe('2026-12-14 12:00');
    expect(r.steps[0].text).toMatch(/Two sources/);
  });
  it('uses whichever rule has its answers', () => {
    const r = run(rule, { notice: '2026-12-14' });
    expect(r.closes!.toFormat('yyyy-MM-dd HH:mm')).toBe('2026-12-15 12:00');
  });
  it('reports what is missing when no rule can be counted', () => {
    const r = run(rule, {});
    expect(r.ok).toBe(false);
    expect(r.missing.sort()).toEqual(['ends', 'notice']);
  });
});
