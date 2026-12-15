import { describe, expect, it } from 'vitest';
import { DateTime, Settings } from 'luxon';
import { durationParts, durationWords, midSentence, momentLabel } from './format';

Settings.defaultLocale = 'en-US';
const H = 3_600_000;
const D = 24 * H;

describe('durationParts (the big countdown)', () => {
  it('minutes only under an hour', () => expect(durationParts(42 * 60_000)).toEqual([{ value: '42', unit: 'min' }]));
  it('hour-based windows count down in hours, so 72-hour rules read naturally', () =>
    expect(durationParts(70 * H + 5 * 60_000, 'hours')).toEqual([{ value: '70', unit: 'h' }, { value: '05', unit: 'min' }]));
  it('day-based windows past two days count down in days', () =>
    expect(durationParts(70 * H + 5 * 60_000)).toEqual([{ value: '2', unit: 'days' }, { value: '22', unit: 'h' }]));
  it('hours and zero-padded minutes under two days', () =>
    expect(durationParts(30 * H + 5 * 60_000)).toEqual([{ value: '30', unit: 'h' }, { value: '05', unit: 'min' }]));
  it('days and hours under two weeks', () => expect(durationParts(2 * D + 2 * H + 59 * 60_000)).toEqual([{ value: '2', unit: 'days' }, { value: '2', unit: 'h' }]));
  it('days alone from two weeks', () => expect(durationParts(53 * D + 5 * H)).toEqual([{ value: '53', unit: 'days' }]));
  it('never negative', () => expect(durationParts(-5)).toEqual([{ value: '0', unit: 'min' }]));
});

describe('durationWords', () => {
  it('singular and plural', () => {
    expect(durationWords(1 * H)).toBe('1 hour');
    expect(durationWords(2 * D + 1 * H)).toBe('2 days, 1 hour');
    expect(durationWords(90 * 60_000)).toBe('1 hour, 30 minutes');
  });
  it('months for long spans', () => expect(durationWords(120 * D)).toBe('4 months'));
});

describe('momentLabel', () => {
  const now = DateTime.fromISO('2026-12-14T21:00', { zone: 'America/Chicago' });
  it('today / tomorrow', () => {
    expect(momentLabel(now.plus({ hours: 2 }), now)).toBe('Today, 11:00 PM');
    expect(momentLabel(now.plus({ hours: 23 }), now)).toBe('Tomorrow, 8:00 PM');
  });
  it('weekday within the week', () => expect(momentLabel(DateTime.fromISO('2026-12-17T20:00', { zone: 'America/Chicago' }), now)).toBe('Thursday, 8:00 PM'));
  it('year shown when it differs', () =>
    expect(momentLabel(DateTime.fromISO('2027-02-17T23:59', { zone: 'America/Chicago' }), now)).toBe('February 17, 2027, 11:59 PM'));
});

describe('midSentence', () => {
  it('keeps acronyms', () => {
    expect(midSentence('IRS deficiency notice')).toBe('IRS deficiency notice');
    expect(midSentence('COBRA election')).toBe('COBRA election');
  });
  it('lower-cases an ordinary first word only', () => {
    expect(midSentence('File a charge with the EEOC')).toBe('file a charge with the EEOC');
    expect(midSentence('Choose COBRA (or not)')).toBe('choose COBRA (or not)');
  });
});

describe('midnight deadlines say which night', () => {
  const now = DateTime.fromISO('2026-12-14T21:00', { zone: 'America/Chicago' });
  it('tonight / tomorrow night', () => {
    expect(momentLabel(DateTime.fromISO('2026-12-15T00:00', { zone: 'America/Chicago' }), now)).toBe('Midnight tonight');
    expect(momentLabel(DateTime.fromISO('2026-12-16T00:00', { zone: 'America/Chicago' }), now)).toBe('Midnight tomorrow night');
  });
  it('a later night is named', () => {
    expect(momentLabel(DateTime.fromISO('2026-12-18T00:00', { zone: 'America/Chicago' }), now)).toBe('Midnight at the end of Thursday');
  });
});
