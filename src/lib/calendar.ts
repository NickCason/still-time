/**
 * Calendar export. A calendar file is the only way a website with no server can
 * remind someone later: their own calendar app does the alerting.
 */
import { createEvents, type EventAttributes } from 'ics';
import { DateTime } from 'luxon';
import type { Evaluated } from './evaluate';
import type { Situation } from './engine/types';

const SITE = 'https://nickcason.github.io/still-time/';

function reminderMoment(e: Evaluated, now: DateTime): DateTime | null {
  const closes = e.closes!;
  if (closes <= now) return null;
  const dayBased = (e.clock.window?.closesAt ?? (/days|months|years/.test(e.clock.window?.span.unit ?? '') ? 'end_of_day' : 'exact')) !== 'exact';
  if (!dayBased) return closes;
  // A reminder at 11:59 PM is useless. Put it at 9 AM on the last day,
  // or an hour from now if that has already passed.
  let at = closes.set({ hour: 9, minute: 0, second: 0, millisecond: 0 });
  if (e.clock.window?.closesAt === 'noon') at = closes.minus({ hours: 3 });
  if (at <= now) at = DateTime.min(now.plus({ hours: 1 }), closes.minus({ minutes: 30 }));
  return at > now ? at : null;
}

export function buildCalendar(s: Situation, items: Evaluated[], opts: { discreet: boolean; now: DateTime }): string | null {
  const events: EventAttributes[] = [];
  for (const e of items) {
    if (!e.closes || (e.status !== 'open' && e.status !== 'closing')) continue;
    const at = reminderMoment(e, opts.now);
    if (!at) continue;
    const closesText = e.closes.toLocaleString(DateTime.DATETIME_MED_WITH_WEEKDAY);
    const lead = e.clock.whose === 'you' ? 'Deadline' : 'Their deadline';
    const title = opts.discreet ? 'Reminder' : `${lead}: ${e.clock.title}`;
    const description = opts.discreet
      ? `A deadline you saved closes ${closesText}. Open Still Time on your device for details.`
      : [
          `Closes: ${closesText}.`,
          e.clock.stakes,
          e.clock.actions.length ? `What to do:\n- ${e.clock.actions.join('\n- ')}` : '',
          e.clock.sources[0] ? `Source: ${e.clock.sources[0].cite} ${e.clock.sources[0].url}` : '',
          `Counted by Still Time (${SITE}) from the dates you entered. Check the source before relying on it.`,
        ]
          .filter(Boolean)
          .join('\n\n');

    const alarms: EventAttributes['alarms'] = [];
    const lead12 = at.minus({ hours: 12 });
    const leadDay = at.minus({ days: 1 });
    if (leadDay > opts.now) alarms.push({ action: 'display', description: title, trigger: { days: 1, before: true } });
    else if (lead12 > opts.now) alarms.push({ action: 'display', description: title, trigger: { hours: 12, before: true } });
    alarms.push({ action: 'display', description: title, trigger: { minutes: 0, before: true } });

    events.push({
      uid: `${s.id}-${e.clock.id}-${e.closes.toMillis()}@still-time`,
      start: at.toMillis(),
      startInputType: 'utc',
      startOutputType: 'utc',
      duration: { minutes: 30 },
      title,
      description,
      url: opts.discreet ? undefined : `${SITE}#/s/${s.id}`,
      alarms,
      productId: 'still-time',
      calName: 'Still Time',
    });
  }
  if (!events.length) return null;
  const { error, value } = createEvents(events);
  if (error || !value) return null;
  return value;
}

export function downloadCalendar(text: string, name: string) {
  const blob = new Blob([text], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
