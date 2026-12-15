import type { CalendarId } from './calendars';

export type Unit = 'minutes' | 'hours' | 'days' | 'business_days' | 'months' | 'years';

export interface Span {
  amount: number;
  unit: Unit;
  /** Required when unit is business_days. */
  calendar?: CalendarId;
  /** Take the amount from a numeric answer (e.g. "the summons gives 21 days"); `amount` is the fallback. */
  amountFrom?: string;
}

/** Where a clock starts: one answer, or the earlier/later of several. */
export type From = string | { later: string[] } | { earlier: string[] };

export interface WindowRule {
  from: From;
  /** Applied before counting, e.g. "you are presumed to receive a notice 5 days after its date". */
  presume?: { span: Span; label: string };
  span: Span;
  /** Defaults: minutes/hours close at the exact moment; day-based units at the end of the day. */
  closesAt?: 'end_of_day' | 'exact' | 'noon';
  /** Count from the first day of the month after `from` (Medicare-style "the month after"). */
  fromNextMonth?: boolean;
  /** If the last day is not a day under this calendar, the law extends it to the next one that is. */
  rollForward?: CalendarId;
  /**
   * Other rules for the same deadline when sources disagree (e.g. a regulation and the agency's own
   * manual). All are computed; your clocks use the earliest, theirs the latest.
   */
  or?: Array<Omit<WindowRule, 'or'> & { label: string }>;
  /** Short name for this rule when it is one of several (shown in "how we counted"). */
  label?: string;
}

export type Whose = 'you' | 'them';
export type Urgency = 'emergency' | 'urgent' | 'standard';

export interface Source {
  /** Short citation shown in the UI, e.g. "12 CFR 1005.6(b)(1)" or "CDC". */
  cite: string;
  title: string;
  url: string;
  /** Verbatim words from the source that carry the number. */
  quote: string;
}

export type Answer = string | boolean | undefined;
export type Answers = Record<string, Answer>;

/**
 * A condition on answers. All listed keys must match. The special values
 * '__set' and '__unset' test whether a question has been answered at all.
 */
export type Condition = Record<string, string | boolean | Array<string | boolean>>;

export interface Clock {
  id: string;
  /** Imperative: "Start HIV PEP", "Report the card to your bank". */
  title: string;
  whose: Whose;
  urgency: Urgency;
  /** Why it matters, one or two sentences. */
  stakes: string;
  /** Omit for an "as soon as possible" clock with no hard end. */
  window?: WindowRule;
  /** For open-ended clocks: which answer marks the start (elapsed time is shown). */
  openFrom?: From;
  /** Best timing inside the window, e.g. "within 24 hours is best". */
  ideal?: { span: Span; label: string };
  /** Steps a person can take now. */
  actions: string[];
  /** What is still possible after it closes. Never leave a dead end. */
  afterClose: string;
  appliesIf?: Condition;
  /** Clocks that start when this one is marked done (e.g. the bank's clock once you report). */
  then?: string[];
  /** For a follow-up clock: the label of the moment it starts from (the done time). */
  startsWhen?: string;
  /** A window to know about rather than act on (a treatment window, a watch period). No "done" button. */
  info?: boolean;
  sources: Source[];
  notes?: string[];
}

export interface Choice {
  value: string;
  label: string;
}

export interface Question {
  id: string;
  kind: 'datetime' | 'date' | 'yesno' | 'choice';
  label: string;
  help?: string;
  choices?: Choice[];
  /** Answers to prefill. 'now' for datetime questions. */
  defaultValue?: string | boolean;
  showIf?: Condition;
  /** Quick picks for date/time questions. */
  quick?: Array<'now' | '1h' | '3h' | 'today' | 'yesterday' | '2d' | '3d' | '1w'>;
}

export interface Resource {
  name: string;
  detail?: string;
  phone?: string;
  url?: string;
}

export type Category = 'body' | 'money' | 'work' | 'government' | 'court';

export interface Situation {
  id: string;
  title: string;
  /** One line under the title. */
  summary: string;
  category: Category;
  keywords: string[];
  /** Hide from previews, offer discreet calendar titles, never prefill share links. */
  sensitive?: boolean;
  /** Shown above everything: "Call 911 now". */
  emergency?: { text: string; call?: string };
  questions: Question[];
  clocks: Clock[];
  alsoKnow?: string[];
  resources?: Resource[];
  related?: string[];
  /** ISO date the facts were last checked against the sources. */
  checked: string;
  /** Not yet verified against sources: shown only on the local dev server, never tested or published. */
  draft?: boolean;
  /** e.g. "US federal law" or "Medical guidance (CDC, WHO)" */
  scope: string;
}
