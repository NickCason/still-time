import type { Situation } from '../engine/types';

// DRAFT: numbers and quotes are reconciled against the research file before shipping.
export const work: Situation[] = [
  {
    id: 'laid-off',
    title: 'You lost your job',
    summary: 'Laid off, fired or your job ended. Health coverage, income and other benefits each start their own clock.',
    category: 'work',
    keywords: ['laid off', 'fired', 'terminated', 'layoff', 'lost my job', 'job ended', 'cobra', 'severance', 'unemployment', 'health insurance after job', 'quit'],
    scope: 'US federal law (COBRA, the Affordable Care Act, Medicare, the Age Discrimination in Employment Act)',
    checked: 'December 2026',
    questions: [
      { id: 'last_day', kind: 'date', label: 'What was your last day of work?', quick: ['today', 'yesterday', '1w'] },
      {
        id: 'coverage_end',
        kind: 'date',
        label: 'When does your work health coverage end?',
        help: 'Often the last day of the month you left. Your HR paperwork or the plan will say. Skip it if you had no coverage through work.',
        quick: ['today', 'yesterday'],
      },
      {
        id: 'cobra_notice',
        kind: 'date',
        label: 'When did the COBRA election notice arrive?',
        help: 'Leave this blank if it hasn’t come yet. Until it does, we count from the day your coverage ends, which is the earliest your window can close.',
        quick: ['today', 'yesterday', '1w'],
      },
      { id: 'age65', kind: 'yesno', label: 'Are you 65 or older?', defaultValue: false },
      {
        id: 'severance',
        kind: 'yesno',
        label: 'Were you offered a severance agreement that asks you to give up legal claims?',
        defaultValue: false,
      },
      { id: 'over40', kind: 'yesno', label: 'Are you 40 or older?', showIf: { severance: true }, defaultValue: false },
      {
        id: 'group',
        kind: 'yesno',
        label: 'Was it offered to a group of people leaving at the same time?',
        showIf: { severance: true, over40: true },
        defaultValue: false,
      },
      { id: 'agreement', kind: 'date', label: 'When did you receive the agreement?', showIf: { severance: true, over40: true }, quick: ['today', 'yesterday', '1w'] },
    ],
    clocks: [
      {
        id: 'unemployment',
        title: 'File for unemployment',
        whose: 'you',
        urgency: 'urgent',
        openFrom: 'last_day',
        stakes:
          'Unemployment insurance is run by your state. The US Labor Department’s advice is to contact your state’s agency as soon as possible after you become unemployed. Each state sets its own rules, including whether it pays for weeks before you file.',
        actions: [
          'File with your state’s unemployment agency now, online or by phone. Search for your state’s name and “unemployment”.',
          'Have your employer’s name and address, your dates of work and the reason you left.',
          'Keep filing your weekly claims on time after that.',
        ],
        afterClose: 'File anyway. Even if you were fired or quit, you may qualify. Let the agency decide.',
        sources: [
          {
            cite: 'US Dept. of Labor, UI fact sheet',
            title: 'Unemployment Insurance fact sheet (Employment and Training Administration)',
            url: 'https://oui.doleta.gov/unemploy/uifactsheet.asp',
            quote: 'You should contact the State Unemployment Insurance agency as soon as possible after becoming unemployed.',
          },
        ],
      },
      {
        id: 'cobra-elect',
        title: 'Choose COBRA (or not)',
        whose: 'you',
        urgency: 'standard',
        stakes:
          'You have 60 days to elect COBRA, counted from the later of the day your coverage ends or the day you get the election notice. If you elect, coverage reaches back to the day it ended, so you can wait to decide and still be covered for a medical bill in between.',
        window: { from: { later: ['coverage_end', 'cobra_notice'] }, span: { amount: 60, unit: 'days' } },
        actions: [
          'Compare the COBRA price with a Marketplace plan at HealthCare.gov. Losing job coverage lets you enroll there too, often for less.',
          'If you want COBRA, return the election form before the deadline and keep proof of when you sent it.',
        ],
        afterClose:
          'A late COBRA election is usually refused. Look at Marketplace or Medicaid coverage instead (see the Marketplace clock below).',
        then: ['cobra-pay'],
        sources: [
          {
            cite: '29 U.S.C. 1165(a)(1)',
            title: 'COBRA, election period',
            url: 'https://www.law.cornell.edu/uscode/text/29/1165',
            quote:
              'begins not later than the date on which coverage terminates under the plan by reason of a qualifying event, (B) is of at least 60 days’ duration, and (C) ends not earlier than 60 days after the later of— (i) the date described in subparagraph (A), or (ii) in the case of any qualified beneficiary who receives notice under section 1166(4) of this title, the date of such notice.',
          },
        ],
      },
      {
        id: 'cobra-pay',
        title: 'Pay the first COBRA premium',
        whose: 'you',
        urgency: 'standard',
        startsWhen: 'you elect COBRA',
        stakes: 'The first payment is due 45 days after you elect, and covers every month back to when your coverage ended. Later payments have a 30-day grace period.',
        window: { from: 'done:cobra-elect', span: { amount: 45, unit: 'days' } },
        actions: ['Pay the full amount due, covering all months since coverage ended, and keep the receipt.'],
        afterClose: 'Call the plan administrator immediately. Coverage can be cancelled back to the day it ended if the first payment is late.',
        sources: [
          {
            cite: '29 U.S.C. 1162(3)',
            title: 'COBRA, premium payment',
            url: 'https://www.law.cornell.edu/uscode/text/29/1162',
            quote: 'In no event may the plan require the payment of any premium before the day which is 45 days after the day on which the qualified beneficiary made the initial election for continuation coverage.',
          },
        ],
      },
      {
        id: 'marketplace',
        title: 'Enroll in a Marketplace plan',
        whose: 'you',
        urgency: 'standard',
        stakes:
          'Losing job-based coverage opens a 60-day special enrollment period at HealthCare.gov or your state’s marketplace, counted from the day coverage ends. With lower income you may pay little or nothing, or qualify for Medicaid.',
        window: { from: 'coverage_end', span: { amount: 60, unit: 'days' } },
        actions: [
          'Apply at HealthCare.gov (or your state’s marketplace), or call 1-800-318-2596. You can apply up to 60 days before your coverage ends, to avoid a gap.',
          'Keep proof that you lost coverage, such as your termination letter or COBRA notice. From January 1, 2027, HealthCare.gov checks it before you can enroll.',
          'Medicaid has no enrollment deadline. You can apply any time.',
        ],
        afterClose: 'Apply for Medicaid if your income may qualify; it’s open all year. Otherwise, the next chance is open enrollment in the fall.',
        sources: [
          {
            cite: '45 CFR 155.420(c)(2)',
            title: 'Health Insurance Marketplace, special enrollment periods',
            url: 'https://www.ecfr.gov/current/title-45/section-155.420',
            quote: 'has 60 days before or after the triggering event to select a QHP.',
          },
          {
            cite: 'HealthCare.gov',
            title: 'Special Enrollment Period',
            url: 'https://www.healthcare.gov/coverage-outside-open-enrollment/special-enrollment-period/',
            quote:
              'You may qualify for a Special Enrollment Period if you or anyone in your household lost qualifying health coverage in the past 60 days OR expects to lose coverage in the next 60 days.',
          },
          {
            cite: '45 CFR 155.420(g)',
            title: 'Pre-enrollment verification of special enrollment periods',
            url: 'https://www.ecfr.gov/current/title-45/section-155.420',
            quote:
              'Beginning January 1, 2027, unless a request for modification is granted in accordance with § 155.315(h), Exchanges on the Federal platform must conduct pre-enrollment verification of new applicants\' eligibility for special enrollment periods under this section.',
          },
        ],
      },
      {
        id: 'medicare',
        title: 'Sign up for Medicare Part B',
        whose: 'you',
        urgency: 'standard',
        appliesIf: { age65: true },
        stakes:
          'If you’re 65 or older and had coverage through current work, you get an 8-month special enrollment period for Medicare Part B, starting the month after your job or that coverage ends, whichever comes first. Miss it and you may face a lifelong late penalty and a gap in coverage.',
        window: { from: { earlier: ['last_day', 'coverage_end'] }, fromNextMonth: true, span: { amount: 8, unit: 'months' } },
        actions: ['Apply at ssa.gov/medicare or call Social Security at 1-800-772-1213.', 'COBRA doesn’t count as coverage from current work, and doesn’t extend this window.'],
        afterClose: 'You can sign up during the General Enrollment Period (January 1 to March 31), but a late penalty may apply. Call Social Security to ask about exceptions.',
        sources: [
          {
            cite: '42 CFR 406.24(b)(2)',
            title: 'Medicare, special enrollment period after group coverage (applied to Part B by 42 CFR 407.20)',
            url: 'https://www.ecfr.gov/current/title-42/section-406.24',
            quote: 'The SEP ends on the last day of the eighth consecutive month during which the individual is at no time enrolled in a GHP or an LGHP by reason of current employment status.',
          },
          {
            cite: 'Medicare.gov',
            title: 'When can I sign up for Medicare?',
            url: 'https://www.medicare.gov/basics/get-started-with-medicare/sign-up/when-can-i-sign-up-for-medicare',
            quote:
              'You can sign up anytime while you or your spouse are still working for that employer, or up to 8 months after you or your spouse stop working, or the job-based coverage ends, whichever happens first.',
          },
        ],
      },
      {
        id: 'adea-consider',
        title: 'Decide on the severance offer',
        whose: 'you',
        urgency: 'standard',
        appliesIf: { severance: true, over40: true, group: false },
        stakes:
          'If you’re 40 or older, an agreement that waives age-discrimination claims must give you at least 21 days to consider it. You don’t have to decide sooner. Use the time to have someone review it.',
        window: { from: 'agreement', span: { amount: 21, unit: 'days' } },
        actions: ['Have a lawyer or legal aid review it. The agreement must advise you in writing to consult a lawyer.'],
        afterClose: 'The offer may have expired. Ask the employer whether it still stands.',
        then: ['adea-revoke'],
        sources: [
          {
            cite: '29 CFR 1625.22(e)(1)',
            title: 'ADEA waivers, time periods',
            url: 'https://www.ecfr.gov/current/title-29/section-1625.22',
            quote: 'The individual is given a period of at least 21 days within which to consider the agreement;',
          },
        ],
      },
      {
        id: 'adea-consider-group',
        title: 'Decide on the severance offer',
        whose: 'you',
        urgency: 'standard',
        appliesIf: { severance: true, over40: true, group: true },
        stakes:
          'If you’re 40 or older and the offer was made to a group of people, you must get at least 45 days to consider it, plus information about who was selected and their ages.',
        window: { from: 'agreement', span: { amount: 45, unit: 'days' } },
        actions: ['Ask for the required list of job titles and ages if it’s missing, and have someone review the agreement.'],
        afterClose: 'The offer may have expired. Ask the employer whether it still stands.',
        then: ['adea-revoke'],
        sources: [
          {
            cite: '29 CFR 1625.22(e)(1)',
            title: 'ADEA waivers, time periods',
            url: 'https://www.ecfr.gov/current/title-29/section-1625.22',
            quote:
              'If a waiver is requested in connection with an exit incentive or other employment termination program offered to a group or class of employees, the individual is given a period of at least 45 days within which to consider the agreement.',
          },
        ],
      },
      {
        id: 'adea-revoke',
        title: 'You can still change your mind',
        whose: 'you',
        urgency: 'standard',
        startsWhen: 'you sign',
        stakes: 'After you sign a waiver of age claims, you have 7 days to revoke it. The agreement can’t take effect until those 7 days pass.',
        window: { from: { earlier: ['done:adea-consider', 'done:adea-consider-group'] }, span: { amount: 7, unit: 'days' } },
        actions: ['If you want to revoke, do it in writing, the way the agreement says, before the 7 days end.'],
        afterClose: 'The agreement is now in effect. A lawyer can tell you whether it was valid.',
        sources: [
          {
            cite: '29 CFR 1625.22(e)(2)',
            title: 'ADEA waivers, revocation period',
            url: 'https://www.ecfr.gov/current/title-29/section-1625.22',
            quote:
              'the agreement provides that for a period of at least 7 days following the execution of such agreement, the individual may revoke the agreement, and the agreement shall not become effective or enforceable until the revocation period has expired.',
          },
        ],
      },
    ],
    alsoKnow: [
      'If your job gave you life insurance, ask HR or the insurer right away about converting it to an individual policy without a medical exam. The window is short, and your certificate states it.',
    ],
    resources: [
      { name: 'HealthCare.gov', detail: 'Marketplace coverage after losing a job', phone: '1-800-318-2596', url: 'https://www.healthcare.gov/' },
      { name: 'Social Security (Medicare enrollment)', phone: '1-800-772-1213', url: 'https://www.ssa.gov/medicare/' },
    ],
    related: ['discrimination'],
  },
  {
    id: 'discrimination',
    title: 'You were treated unfairly at work because of who you are',
    summary: 'Fired, demoted, harassed, paid less or not hired because of race, color, religion, sex (including pregnancy, sexual orientation and gender identity), national origin, age 40+, disability or genetic information.',
    category: 'work',
    keywords: ['discrimination', 'eeoc', 'harassment at work', 'fired because pregnant', 'age discrimination', 'racial discrimination', 'disability discrimination', 'hostile work environment', 'equal pay'],
    scope: 'US federal law (the laws the EEOC enforces)',
    checked: 'December 2026',
    questions: [
      { id: 'last_act', kind: 'date', label: 'When did the most recent unfair act happen?', help: 'For example the day you were fired, demoted or last harassed.', quick: ['today', 'yesterday', '1w'] },
      { id: 'federal', kind: 'yesno', label: 'Do you work for the federal government?', defaultValue: false },
      {
        id: 'state_agency',
        kind: 'choice',
        label: 'Does your state or city have its own agency that enforces a law against this kind of discrimination?',
        help: 'Most states do. If you’re not sure, we use the shorter federal deadline.',
        showIf: { federal: false },
        choices: [
          { value: 'yes', label: 'Yes' },
          { value: 'no', label: 'No' },
          { value: 'unsure', label: 'I’m not sure' },
        ],
        defaultValue: 'unsure',
      },
    ],
    clocks: [
      {
        id: 'eeoc-300',
        title: 'File a charge with the EEOC',
        whose: 'you',
        urgency: 'standard',
        appliesIf: { federal: false, state_agency: 'yes' },
        stakes:
          'Because a state or local agency enforces a similar law, the federal deadline extends to 300 days after the discriminatory act. (Age claims get 300 days only if a state law also bans age discrimination.) You generally must file a charge before you can sue.',
        window: { from: 'last_act', span: { amount: 300, unit: 'days' } },
        actions: ['Start at publicportal.eeoc.gov or call 1-800-669-4000. The charge must reach the EEOC in time, so don’t mail it at the last minute.', 'Write down dates, names and witnesses while you remember them.'],
        afterClose: 'Ask the EEOC or a lawyer anyway. Some situations (ongoing harassment, pay discrimination) can restart or extend the clock.',
        sources: [
          {
            cite: '29 CFR 1601.13(a)(4)',
            title: 'EEOC, filing a charge where a state or local agency exists',
            url: 'https://www.ecfr.gov/current/title-29/section-1601.13',
            quote: 'Such filing is timely if the charge is received within 300 days from the date of the alleged violation.',
          },
        ],
      },
      {
        id: 'eeoc-180',
        title: 'File a charge with the EEOC',
        whose: 'you',
        urgency: 'standard',
        appliesIf: { federal: false, state_agency: ['no', 'unsure'] },
        stakes:
          'The basic federal deadline is 180 days after the discriminatory act. It extends to 300 days where a state or local agency enforces a similar law, as in most states. If you’re not sure, plan around 180.',
        window: { from: 'last_act', span: { amount: 180, unit: 'days' } },
        actions: ['Start at publicportal.eeoc.gov or call 1-800-669-4000. The charge must reach the EEOC in time, so don’t mail it at the last minute.', 'Write down dates, names and witnesses while you remember them.'],
        afterClose: 'You may still have time if your state has its own agency (300 days). Contact the EEOC or your state agency right away.',
        sources: [
          {
            cite: '29 CFR 1601.13(a)(1)',
            title: 'EEOC, filing a charge',
            url: 'https://www.ecfr.gov/current/title-29/section-1601.13',
            quote: 'Such charges are timely filed if received by the Commission within 180 days from the date of the alleged violation.',
          },
          {
            cite: '29 CFR 1601.13(a)(4)',
            title: 'EEOC, filing a charge where a state or local agency exists',
            url: 'https://www.ecfr.gov/current/title-29/section-1601.13',
            quote: 'Such filing is timely if the charge is received within 300 days from the date of the alleged violation.',
          },
        ],
      },
      {
        id: 'federal-eeo',
        title: 'Contact an EEO counselor',
        whose: 'you',
        urgency: 'urgent',
        appliesIf: { federal: true },
        stakes: 'Federal employees must contact their agency’s EEO counselor within 45 days of the discriminatory act (for a personnel action, of its effective date), much sooner than private-sector workers.',
        window: { from: 'last_act', span: { amount: 45, unit: 'days' }, rollForward: 'federal_weekdays' },
        notes: [
          'A new EEOC rule takes effect April 8, 2027. For matters started on or after that date, this first step becomes a written “request for resolution”, still due within 45 days.',
        ],
        actions: ['Find your agency’s EEO office on its website or intranet and contact a counselor.'],
        afterClose: 'Contact the EEO office anyway. The deadline can be extended in some circumstances, for example if you weren’t told about it.',
        sources: [
          {
            cite: '29 CFR 1614.105(a)(1)',
            title: 'Federal sector EEO, pre-complaint processing',
            url: 'https://www.ecfr.gov/current/title-29/section-1614.105',
            quote:
              'An aggrieved person must initiate contact with a Counselor within 45 days of the date of the matter alleged to be discriminatory or, in the case of personnel action, within 45 days of the effective date of the action.',
          },
        ],
      },
    ],
  },
  {
    id: 'retaliation',
    title: 'You were punished for reporting a safety problem',
    summary: 'Fired, demoted, cut hours or threatened after you raised a health or safety concern at work, or reported an injury.',
    category: 'work',
    keywords: ['retaliation', 'whistleblower', 'osha complaint', 'fired for reporting', 'safety complaint', 'reported injury fired', '11c'],
    scope: 'US federal law (the Occupational Safety and Health Act and other whistleblower laws OSHA enforces)',
    checked: 'December 2026',
    questions: [{ id: 'act', kind: 'date', label: 'When were you punished?', help: 'The day you were told, or the day it took effect, whichever came first.', quick: ['today', 'yesterday', '1w'] }],
    clocks: [
      {
        id: 'osha-11c',
        title: 'File a retaliation complaint with OSHA',
        whose: 'you',
        urgency: 'urgent',
        stakes:
          'Under the OSH Act you have only 30 days after the retaliation to file. Other whistleblower laws OSHA enforces give 180 days or more. OSHA can order you reinstated with back pay.',
        window: { from: 'act', span: { amount: 30, unit: 'days' } },
        actions: ['File online at whistleblowers.gov, by phone at 1-800-321-6742, or at an OSHA office. A complaint can be oral.'],
        afterClose: 'File anyway and ask OSHA which other laws might cover you; many have longer deadlines.',
        sources: [
          {
            cite: '29 CFR 1977.15(d)',
            title: 'OSHA, discrimination complaints under section 11(c)',
            url: 'https://www.ecfr.gov/current/title-29/section-1977.15',
            quote:
              'Section 11(c)(2) provides that an employee who believes that he has been discriminated against in violation of section 11(c)(1) “may, within 30 days after such violation occurs,” file a complaint with the Secretary of Labor.',
          },
        ],
      },
    ],
  },
];
