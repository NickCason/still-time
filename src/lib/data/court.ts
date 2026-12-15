import type { Situation } from '../engine/types';

// DRAFT: reconciled against research before shipping.
export const court: Situation[] = [
  {
    id: 'sued',
    title: 'You were served with court papers',
    summary: 'Someone is suing you: a debt buyer, a lender, a person. Papers were handed to you, left at your home or mailed.',
    category: 'court',
    keywords: ['sued', 'lawsuit', 'summons', 'complaint', 'served papers', 'court papers', 'debt lawsuit', 'default judgment', 'answer the complaint'],
    scope: 'Federal court rules, and the deadline printed on state court papers',
    checked: 'December 2026',
    questions: [
      {
        id: 'court',
        kind: 'choice',
        label: 'Which court is it?',
        help: 'The top of the first page names the court. “United States District Court” means federal court.',
        choices: [
          { value: 'state', label: 'A state, county or city court' },
          { value: 'federal', label: 'United States District Court (federal)' },
        ],
        defaultValue: 'state',
      },
      { id: 'served', kind: 'date', label: 'When were you served?', help: 'The day the papers were handed to you or left at your home.', quick: ['today', 'yesterday', '1w'] },
      {
        id: 'days',
        kind: 'choice',
        label: 'How many days does the summons give you to respond?',
        help: 'Look for a sentence like “you have 30 days after service”. If you can’t find it, choose “I can’t tell” and we use 14 days, among the shortest in common use.',
        showIf: { court: 'state' },
        choices: [
          { value: '14', label: '14 days' },
          { value: '20', label: '20 days' },
          { value: '21', label: '21 days' },
          { value: '28', label: '28 days' },
          { value: '30', label: '30 days' },
          { value: '35', label: '35 days' },
          { value: 'unknown', label: 'I can’t tell' },
        ],
        defaultValue: 'unknown',
      },
    ],
    clocks: [
      {
        id: 'answer-state',
        title: 'File your answer with the court',
        whose: 'you',
        urgency: 'urgent',
        appliesIf: { court: 'state' },
        stakes:
          'If you don’t file a written answer by the deadline on your summons, the other side can ask for a default judgment: they win without a hearing, and can then garnish wages or freeze bank accounts. Many debt lawsuits end this way.',
        window: { from: 'served', span: { amount: 14, unit: 'days', amountFrom: 'days' } },
        actions: [
          'Read the summons for the exact deadline and where to file. Court self-help centers have free answer forms.',
          'File the answer with the court clerk and send a copy to the other side (or their lawyer).',
          'Call legal aid now. Many offer free help with debt and eviction cases.',
        ],
        afterClose:
          'Call the court clerk today to ask whether a default has been entered. If not, file your answer immediately; it may still be accepted. If a default judgment was entered, you can often ask the court to set it aside, especially if you act fast.',
        notes: [
          'Eviction cases move much faster. In California, for example, an eviction summons gives 10 days, not counting weekends and court holidays. Use the deadline on your papers.',
          'Texas district and county courts set the answer for 10:00 a.m. on the Monday after 20 days. Choose 20 days here and we show the earlier, safe date.',
        ],
        sources: [
          {
            cite: 'Cal. Judicial Council form SUM-100',
            title: 'California civil summons (example of a stated deadline)',
            url: 'https://courts.ca.gov/sites/default/files/courts/default/2024-11/sum100.pdf',
            quote:
              'You have 30 CALENDAR DAYS after this summons and legal papers are served on you to file a written response at this court and have a copy served on the plaintiff.',
          },
          {
            cite: 'Cal. Judicial Council form SUM-130',
            title: 'California eviction summons',
            url: 'https://www.courts.ca.gov/documents/sum130.pdf',
            quote:
              'If you do not file your response on time, you may lose the case by default, and your wages, money, and property may be taken without further warning from the court.',
          },
          {
            cite: 'Tex. R. Civ. P. 502.5',
            title: 'Texas justice court, answer due date (example of a 14-day deadline)',
            url: 'https://www.txcourts.gov/media/1463426/texas-rules-of-civil-procedure.pdf',
            quote: 'the defendant’s answer is due by the end of the 14th day after the day the defendant was served with the citation and petition,',
          },
          {
            cite: 'N.Y. CPLR 320(a)',
            title: 'New York, time to appear (20 or 30 days depending on service)',
            url: 'https://www.nysenate.gov/legislation/laws/CVP/320',
            quote: 'An appearance shall be made within twenty days after service of the summons',
          },
        ],
      },
      {
        id: 'answer-federal',
        title: 'File your answer with the court',
        whose: 'you',
        urgency: 'urgent',
        appliesIf: { court: 'federal' },
        stakes:
          'In federal court you must answer within 21 days after being served (60 days if you agreed to waive formal service). Miss it and the court can enter a default judgment against you.',
        window: { from: 'served', span: { amount: 21, unit: 'days' }, rollForward: 'federal_weekdays' },
        actions: ['Contact the court’s pro se (self-help) office for forms and instructions.', 'Call legal aid or the court’s volunteer lawyer program.'],
        afterClose: 'Contact the clerk at once. File a motion to set aside any default, and get legal help.',
        sources: [
          {
            cite: 'Fed. R. Civ. P. 12(a)(1)(A)',
            title: 'Federal Rules of Civil Procedure, time to serve an answer',
            url: 'https://www.law.cornell.edu/rules/frcp/rule_12',
            quote:
              'A defendant must serve an answer: (i) within 21 days after being served with the summons and complaint; or (ii) if it has timely waived service under Rule 4(d), within 60 days after the request for a waiver was sent',
          },
        ],
      },
    ],
  },
  {
    id: 'disaster',
    title: 'A disaster damaged your home or cost you work',
    summary: 'A hurricane, flood, wildfire, tornado or other disaster the President declared a major disaster for your area.',
    category: 'court',
    keywords: ['fema', 'disaster', 'hurricane', 'flood', 'wildfire', 'tornado', 'disaster assistance', 'disaster unemployment', 'sba disaster loan', 'house destroyed'],
    scope: 'US federal disaster-aid rules (FEMA, Department of Labor, SBA)',
    checked: 'December 2026',
    questions: [
      {
        id: 'declared',
        kind: 'date',
        label: 'When was the major disaster declared for your area?',
        help: 'Search “FEMA declaration” with your state, or see fema.gov/disaster/declarations. If you’re unsure, use the day the disaster hit.',
        quick: ['today', 'yesterday', '1w'],
      },
      { id: 'decision', kind: 'date', label: 'If FEMA already sent a decision letter: what date is on it?', help: 'Leave blank if you haven’t applied or heard back.' },
      { id: 'dua_announced', kind: 'date', label: 'If you lost work: when did your state announce Disaster Unemployment Assistance?', help: 'Often the same week as the declaration. Leave blank if you don’t know.' },
    ],
    clocks: [
      {
        id: 'fema-register',
        title: 'Apply to FEMA',
        whose: 'you',
        urgency: 'standard',
        stakes: 'You generally have 60 days from the date of the major disaster declaration to apply for FEMA Individual Assistance (help with housing, repairs and other needs). FEMA sometimes extends it, but don’t count on that.',
        window: { from: 'declared', span: { amount: 60, unit: 'days' } },
        actions: ['Apply at DisasterAssistance.gov, in the FEMA app, or at 1-800-621-3362. Have your insurance information ready.', 'Apply even if you have insurance; FEMA can cover gaps.'],
        afterClose: 'Apply anyway. For 60 more days FEMA accepts late registrations if you explain the delay, and it sometimes extends the deadline for a whole disaster.',
        sources: [
          {
            cite: '44 CFR 206.112(a)',
            title: 'FEMA, registration period',
            url: 'https://www.ecfr.gov/current/title-44/section-206.112',
            quote: 'The standard FEMA registration period is 60 days following the date that the President declares an incident a major disaster or an emergency.',
          },
          {
            cite: '44 CFR 206.112(d)',
            title: 'FEMA, late registrations',
            url: 'https://www.ecfr.gov/current/title-44/section-206.112',
            quote:
              'After the standard or extended registration period ends, FEMA will accept late registrations for an additional 60 days. We will process late registrations for those registrants who explain the reason for the delay in their registration.',
          },
        ],
      },
      {
        id: 'fema-appeal',
        title: 'Appeal FEMA’s decision',
        whose: 'you',
        urgency: 'standard',
        appliesIf: { decision: '__set' },
        stakes: 'If you disagree with FEMA’s decision, including a denial for missing paperwork, you have 60 days from the date on the decision letter to appeal in writing.',
        window: { from: 'decision', span: { amount: 60, unit: 'days' } },
        actions: [
          'Explain in writing why the decision is wrong, or send documents that show it (receipts, repair estimates, proof you live there). A signature isn’t required.',
          'Upload it in your DisasterAssistance.gov account, or mail or fax it as the letter says, with your application number on every page.',
        ],
        afterClose: 'Call FEMA anyway at 1-800-621-3362 and ask about options, and contact disaster legal services (from the American Bar Association) for free help.',
        sources: [
          {
            cite: '44 CFR 206.115(a)',
            title: 'FEMA, appeals',
            url: 'https://www.ecfr.gov/current/title-44/section-206.115',
            quote: 'Applicants must file their appeal within 60 days after the date that we notify the applicant of the award or denial of assistance.',
          },
          {
            cite: '44 CFR 206.115',
            title: 'FEMA, what an appeal must include',
            url: 'https://www.ecfr.gov/current/title-44/section-206.115',
            quote: 'Appeals must include a written explanation or verifiable documentation for the appeal and meet the requirements of § 206.117, as applicable.',
          },
        ],
      },
      {
        id: 'dua',
        title: 'Apply for Disaster Unemployment',
        whose: 'you',
        urgency: 'standard',
        appliesIf: { dua_announced: '__set' },
        stakes: 'If the disaster cost you work, including self-employed and gig work that regular unemployment doesn’t cover, apply for Disaster Unemployment Assistance within 30 days of your state’s announcement.',
        window: { from: 'dua_announced', span: { amount: 30, unit: 'days' } },
        actions: ['Apply through your state’s unemployment agency.'],
        afterClose: 'Apply anyway: states can accept late DUA applications for good cause.',
        sources: [
          {
            cite: '20 CFR 625.8(a)',
            title: 'Disaster Unemployment Assistance, initial application',
            url: 'https://www.ecfr.gov/current/title-20/section-625.8',
            quote:
              'An initial application for DUA shall be filed by an individual with the State agency of the applicable State within 30 days after the announcement date of the major disaster as the result of which the individual became unemployed',
          },
        ],
      },
    ],
    resources: [
      { name: 'FEMA', detail: 'Apply for disaster assistance', phone: '1-800-621-3362', url: 'https://www.disasterassistance.gov/' },
      { name: 'Disaster Legal Services', detail: 'Free legal help after declared disasters', url: 'https://www.americanbar.org/groups/legal_aid_indigent_defense/disaster/' },
    ],
  },
];
