import type { Situation } from '../engine/types';

// DRAFT: reconciled against research before shipping.
export const government: Situation[] = [
  {
    id: 'ssa-notice',
    title: 'Social Security or SSI denied, cut or stopped your benefits',
    summary: 'A notice that your claim was denied, or that benefits you already get will be reduced or stopped.',
    category: 'government',
    keywords: ['social security denied', 'ssdi denied', 'ssi denied', 'disability denied', 'benefits stopped', 'benefits reduced', 'social security appeal', 'reconsideration', 'overpayment'],
    scope: 'US federal law (Social Security Administration regulations)',
    checked: 'December 2026',
    questions: [
      { id: 'notice_date', kind: 'date', label: 'What date is printed on the notice?', help: 'Use the date on the letter, not the day it arrived.', quick: ['today', 'yesterday', '1w'] },
      {
        id: 'cut',
        kind: 'yesno',
        label: 'Is it about benefits you already get being reduced or stopped?',
        defaultValue: false,
      },
    ],
    clocks: [
      {
        id: 'keep-benefits',
        title: 'Appeal fast to keep your checks coming',
        whose: 'you',
        urgency: 'urgent',
        appliesIf: { cut: true },
        stakes:
          'If you appeal within 10 days of getting the notice, your benefits can usually continue unchanged while the appeal is decided. Social Security assumes you got the notice 5 days after its date.',
        window: { from: 'notice_date', presume: { span: { amount: 5, unit: 'days' }, label: 'Presumed received' }, span: { amount: 10, unit: 'days' } },
        actions: [
          'Call Social Security at 1-800-772-1213 or visit an office, and say you want to appeal and keep your benefits during the appeal.',
          'Ask for written confirmation of the date you appealed.',
        ],
        afterClose: 'You can still appeal within the 60-day window below; benefits just may stop or drop while it’s decided. If you win, back payments are made.',
        notes: [
          'If the appeal fails, you may have to repay benefits received during it. You can ask for that to be waived.',
          'For SSI, Social Security’s own procedures also restore unreduced benefits for an appeal filed within 60 days, but only an appeal within 10 days avoids any interruption.',
        ],
        sources: [
          {
            cite: '20 CFR 404.1597a',
            title: 'Social Security, continued benefits pending appeal of a medical cessation',
            url: 'https://www.ecfr.gov/current/title-20/section-404.1597a',
            quote:
              'If you want to receive continued benefits pending the outcome of your request for reconsideration, you must request reconsideration and continuation of benefits no later than 10 days after the date you receive the notice of our initial determination that your physical or mental impairment(s) has ceased, has never existed, or is no longer disabling.',
          },
          {
            cite: '20 CFR 416.1336(b)',
            title: 'SSI, continuation of payment pending appeal',
            url: 'https://www.ecfr.gov/current/title-20/section-416.1336',
            quote: 'If appeal is filed within 10 days after the individual\'s receipt of the notice, the payment shall be continued or reinstated at the previously established payment level',
          },
          {
            cite: '20 CFR 404.901',
            title: 'Social Security, definitions',
            url: 'https://www.ecfr.gov/current/title-20/section-404.901',
            quote: 'Date you receive notice means 5 days after the date on the notice, unless you show us that you did not receive it within the 5-day period.',
          },
          {
            cite: 'SSA POMS SI 02301.310',
            title: 'Program Operations Manual, SSI continued benefits during appeal',
            url: 'https://secure.ssa.gov/poms.nsf/lnx/0502301310',
            quote:
              'the individual has 60 days to appeal and continue to receive unreduced benefits after receiving the notice, but only 10 days to appeal to continue receiving unreduced benefits without interruption,',
          },
        ],
      },
      {
        id: 'appeal',
        title: 'Ask for reconsideration (appeal)',
        whose: 'you',
        urgency: 'standard',
        stakes:
          'You have 60 days from when you receive the notice to appeal. Social Security assumes you received it 5 days after the date printed on it. Miss it and the decision becomes final unless you can show good cause.',
        window: { from: 'notice_date', presume: { span: { amount: 5, unit: 'days' }, label: 'Presumed received' }, span: { amount: 60, unit: 'days' } },
        actions: [
          'Appeal online at ssa.gov/benefits/disability/appeal (for disability) or ssa.gov/forms, by phone at 1-800-772-1213, or at a local office.',
          'Keep proof of the date you filed.',
          'Free help: legal aid offices, and representatives who are only paid if you win.',
        ],
        afterClose:
          'Ask for an extension anyway: Social Security can accept a late appeal for good cause, such as illness, not getting the notice, or being misled. Explain why in writing.',
        sources: [
          {
            cite: '20 CFR 404.909(a)(1)',
            title: 'Social Security, how to request reconsideration',
            url: 'https://www.ecfr.gov/current/title-20/section-404.909',
            quote: 'Within 60 days after the date you receive notice of the initial determination (or within the extended time period if we extend the time as provided in paragraph (b) of this section);',
          },
          {
            cite: '20 CFR 404.901',
            title: 'Social Security, definitions',
            url: 'https://www.ecfr.gov/current/title-20/section-404.901',
            quote: 'Date you receive notice means 5 days after the date on the notice, unless you show us that you did not receive it within the 5-day period.',
          },
        ],
      },
    ],
  },
  {
    id: 'medicaid-snap',
    title: 'Medicaid or SNAP (food stamps) was denied, cut or stopped',
    summary: 'A notice from your state that your health coverage or food benefits will end or go down, or that you were turned down.',
    category: 'government',
    keywords: ['medicaid', 'snap', 'food stamps', 'ebt', 'benefits cut', 'fair hearing', 'medicaid terminated', 'chip', 'calfresh'],
    scope: 'US federal rules for Medicaid and SNAP (your state may add details)',
    checked: 'December 2026',
    questions: [
      {
        id: 'program',
        kind: 'choice',
        label: 'Which program?',
        choices: [
          { value: 'medicaid', label: 'Medicaid or CHIP' },
          { value: 'snap', label: 'SNAP (food stamps)' },
        ],
        defaultValue: 'medicaid',
      },
      { id: 'notice_date', kind: 'date', label: 'What date is printed on the notice?', quick: ['today', 'yesterday', '1w'] },
      {
        id: 'effective',
        kind: 'date',
        label: 'What date does the change take effect?',
        help: 'The notice says when your benefits will stop or go down. Leave blank if this is a denial of a new application.',
        quick: ['today'],
      },
      {
        id: 'hearing_days',
        kind: 'choice',
        label: 'How many days does the notice give you to ask for a hearing?',
        showIf: { program: 'medicaid' },
        choices: [
          { value: '30', label: '30 days' },
          { value: '60', label: '60 days' },
          { value: '90', label: '90 days' },
          { value: 'unknown', label: 'I can’t tell' },
        ],
        defaultValue: 'unknown',
      },
    ],
    clocks: [
      {
        id: 'keep',
        title: 'Ask for a hearing to keep benefits',
        whose: 'you',
        urgency: 'urgent',
        appliesIf: { effective: '__set' },
        stakes:
          'If you ask for a fair hearing before the change takes effect, your benefits generally continue unchanged until the hearing decision. Your notice should arrive at least 10 days before the change.',
        window: { from: 'effective', span: { amount: -1, unit: 'days' } },
        actions: [
          'Call or write the agency on the notice and say: “I want a fair hearing and I want my benefits to continue.”',
          'Get the date and the name of who you spoke to, or a copy of what you sent.',
        ],
        afterClose:
          'You can still ask for a hearing within the deadline below. Benefits may stop meanwhile, but if you win they should be restored, including what you missed.',
        notes: ['If you lose the hearing, the agency may try to recover benefits paid during it.'],
        sources: [
          {
            cite: '42 CFR 431.230(a)',
            title: 'Medicaid, maintaining services during a hearing',
            url: 'https://www.ecfr.gov/current/title-42/section-431.230',
            quote:
              'If the agency sends the 10-day or 5-day notice as required under § 431.211 or § 431.214 of this subpart, and the beneficiary requests a hearing before the date of action, the agency may not terminate or reduce services until a decision is rendered after the hearing',
          },
          {
            cite: '7 CFR 273.15(k)(1)',
            title: 'SNAP, continuation of benefits',
            url: 'https://www.ecfr.gov/current/title-7/section-273.15',
            quote:
              'If a household requests a fair hearing within the period provided by the notice of adverse action, as set forth in § 273.13, and its certification period has not expired, the household\'s participation in the program shall be continued on the basis authorized immediately prior to the notice of adverse action',
          },
        ],
      },
      {
        id: 'hearing-snap',
        title: 'Ask for a fair hearing',
        whose: 'you',
        urgency: 'standard',
        appliesIf: { program: 'snap' },
        stakes: 'For SNAP you can ask for a fair hearing on an action or loss of benefits within 90 days.',
        window: { from: 'notice_date', span: { amount: 90, unit: 'days' } },
        actions: ['Ask by phone, in writing or in person at the SNAP office, and keep a record.'],
        afterClose: 'Ask anyway and explain why you were late. You can also reapply for benefits at any time.',
        sources: [
          {
            cite: '7 CFR 273.15(g)',
            title: 'SNAP, time period for requesting a hearing',
            url: 'https://www.ecfr.gov/current/title-7/section-273.15',
            quote: 'A household shall be allowed to request a hearing on any action by the State agency or loss of benefits which occurred in the prior 90 days.',
          },
        ],
      },
      {
        id: 'hearing-medicaid',
        title: 'Ask for a fair hearing',
        whose: 'you',
        urgency: 'standard',
        appliesIf: { program: 'medicaid' },
        stakes:
          'Federal rules let each state set the Medicaid hearing deadline, up to 90 days from the date the notice is mailed. Your notice says exactly how long you have. If you can’t tell, we count 30 days to be safe.',
        window: { from: 'notice_date', span: { amount: 30, unit: 'days', amountFrom: 'hearing_days' } },
        actions: ['Find the hearing deadline on your notice and put it in your calendar.', 'Ask by phone or in writing, and keep a record.'],
        afterClose: 'If your state allows more than 30 days, you may still have time; check the notice. You can also reapply at any time.',
        sources: [
          {
            cite: '42 CFR 431.221(d)',
            title: 'Medicaid, request for hearing',
            url: 'https://www.ecfr.gov/current/title-42/section-431.221',
            quote: 'The agency must allow the applicant or beneficiary a reasonable time, not to exceed 90 days from the date that notice of action is mailed, to request a hearings.',
          },
        ],
      },
    ],
  },
  {
    id: 'medicare-ending',
    title: 'Medicare: you’re being discharged, or your care is ending',
    summary: 'A hospital says you’re ready to go home, or your skilled nursing, home health or hospice care is about to stop, and you think it’s too soon.',
    category: 'government',
    keywords: ['medicare discharge', 'hospital discharge too soon', 'fast appeal', 'qio', 'skilled nursing ending', 'home health ending', 'notice of medicare non-coverage', 'important message from medicare'],
    scope: 'US federal Medicare rules',
    checked: 'December 2026',
    questions: [
      {
        id: 'kind',
        kind: 'choice',
        label: 'What is happening?',
        choices: [
          { value: 'hospital', label: 'I’m being discharged from the hospital' },
          { value: 'observation', label: 'The hospital changed me from inpatient to “observation” status' },
          { value: 'services', label: 'My skilled nursing, home health, hospice or rehab care is ending' },
        ],
        defaultValue: 'hospital',
      },
      { id: 'end_date', kind: 'date', label: 'What day is your planned discharge?', showIf: { kind: 'hospital' }, quick: ['today'] },
      {
        id: 'mcsn',
        kind: 'datetime',
        label: 'When did you get the “Medicare Change of Status Notice”?',
        showIf: { kind: 'observation' },
        quick: ['now', '3h', 'today'],
      },
      {
        id: 'notice_received',
        kind: 'date',
        label: 'When did you get the “Notice of Medicare Non-Coverage”?',
        help: 'The provider must give it to you at least two days before your covered care ends.',
        showIf: { kind: 'services' },
        quick: ['today', 'yesterday'],
      },
      {
        id: 'services_end',
        kind: 'date',
        label: 'What “effective date” is on that notice (the last day of covered care)?',
        showIf: { kind: 'services' },
        quick: ['today'],
      },
    ],
    clocks: [
      {
        id: 'qio-hospital',
        title: 'Ask for a fast appeal before you leave',
        whose: 'you',
        urgency: 'urgent',
        appliesIf: { kind: 'hospital' },
        stakes:
          'Call the Quality Improvement Organization (QIO) named on your “Important Message from Medicare” no later than the day you’re being discharged, and before you leave. If you do, you can stay in the hospital without paying for those days while the QIO decides.',
        window: { from: 'end_date', span: { amount: 0, unit: 'days' } },
        actions: [
          'Find the QIO phone number on the “Important Message from Medicare” notice the hospital must give you. Ask the nurse for it if you don’t have it.',
          'Call and say you want a fast appeal of your discharge.',
        ],
        afterClose:
          'You can still ask the QIO for a review, but you may have to pay for days in the hospital after your planned discharge if the decision goes against you.',
        sources: [
          {
            cite: '42 CFR 405.1206(b)(1)',
            title: 'Medicare, expedited determination for hospital discharges',
            url: 'https://www.ecfr.gov/current/title-42/section-405.1206',
            quote: 'The request must be made no later than the day of discharge and may be in writing or by telephone.',
          },
          {
            cite: '42 CFR 405.1206(f)(1)',
            title: 'Medicare, coverage during QIO expedited review',
            url: 'https://www.ecfr.gov/current/title-42/section-405.1206',
            quote:
              'If the beneficiary remains in the hospital past midnight of the discharge date ordered by the physician, and the hospital, the physician who concurred with the discharge determination, or the QIO subsequently finds that the beneficiary requires inpatient hospital care, the beneficiary is not financially responsible',
          },
        ],
      },
      {
        id: 'qio-observation',
        title: 'Ask for a fast appeal before you leave',
        whose: 'you',
        urgency: 'urgent',
        appliesIf: { kind: 'observation' },
        openFrom: 'mcsn',
        stakes:
          'Since 2025, if a hospital changes you from inpatient to outpatient “observation” status, you can ask the Quality Improvement Organization for a fast decision. Ask before you leave the hospital. Observation status can mean higher costs and no Medicare coverage for a skilled nursing stay afterward.',
        actions: ['Call the QIO number on the Medicare Change of Status Notice before you leave the hospital.', 'Ask a nurse or the hospital’s patient advocate for the notice if you didn’t get one.'],
        afterClose: 'You can still ask for a review after you leave; the QIO just decides more slowly.',
        sources: [
          {
            cite: '42 CFR 405.1211(b)(1)',
            title: 'Medicare, expedited determinations for changes from inpatient to outpatient status',
            url: 'https://www.ecfr.gov/current/title-42/section-405.1211',
            quote: 'The request must be made in writing or by telephone before release from the hospital.',
          },
        ],
      },
      {
        id: 'qio-services',
        title: 'Ask for a fast appeal by noon',
        whose: 'you',
        urgency: 'urgent',
        appliesIf: { kind: 'services' },
        stakes:
          'To appeal the end of skilled nursing, home health, hospice or rehab care, contact the Quality Improvement Organization (QIO) by noon. The regulation says noon of the day after you got the Notice of Medicare Non-Coverage; Medicare’s manual and the notice say noon of the day before its effective date. We show whichever comes first.',
        window: {
          label: 'the federal regulation (noon the day after you got the notice)',
          from: 'notice_received',
          span: { amount: 1, unit: 'days' },
          closesAt: 'noon',
          or: [
            {
              label: 'Medicare’s manual and the notice itself (noon the day before the effective date)',
              from: 'services_end',
              span: { amount: -1, unit: 'days' },
              closesAt: 'noon',
            },
          ],
        },
        actions: ['Call the QIO number printed on the Notice of Medicare Non-Coverage and ask for a fast appeal.', 'Ask the provider for the notice if you didn’t get one.'],
        afterClose:
          'You can still ask the QIO for a review, but your care may not stay covered while it decides, and you may have to pay for care after the end date if you lose.',
        sources: [
          {
            cite: '42 CFR 405.1202(b)(1)',
            title: 'Medicare, expedited determination when provider services end',
            url: 'https://www.ecfr.gov/current/title-42/section-405.1202',
            quote:
              'by no later than noon of the calendar day following receipt of the provider\'s notice of termination. If the QIO is unable to accept the beneficiary\'s request, the beneficiary must submit the request by noon of the next day the QIO is available to accept a request.',
          },
          {
            cite: 'CMS Claims Processing Manual, ch. 30',
            title: 'Medicare Claims Processing Manual, chapter 30 (NOMNC)',
            url: 'https://www.cms.gov/regulations-and-guidance/guidance/manuals/downloads/clm104c30.pdf',
            quote: 'The beneficiary must contact the QIO by noon of the day before the effective date on the NOMNC.',
          },
        ],
      },
    ],
  },
  {
    id: 'medicare-denied',
    title: 'Medicare denied a claim or a service',
    summary: 'Your Medicare Summary Notice, or a letter from your plan, says something isn’t covered.',
    category: 'government',
    keywords: ['medicare denied', 'medicare summary notice', 'msn', 'redetermination', 'medicare advantage denied', 'part d denied', 'medicare appeal'],
    scope: 'US federal Medicare rules',
    checked: 'December 2026',
    questions: [
      {
        id: 'plan',
        kind: 'choice',
        label: 'Who sent the denial?',
        choices: [
          { value: 'original', label: 'Original Medicare (a Medicare Summary Notice)' },
          { value: 'advantage', label: 'A Medicare Advantage or Part D drug plan' },
        ],
        defaultValue: 'original',
      },
      { id: 'notice_date', kind: 'date', label: 'What date is on the notice?', quick: ['today', 'yesterday', '1w'] },
    ],
    clocks: [
      {
        id: 'redetermination',
        title: 'Ask for a redetermination (appeal)',
        whose: 'you',
        urgency: 'standard',
        appliesIf: { plan: 'original' },
        stakes:
          'You have 120 days from receiving your Medicare Summary Notice to ask the Medicare contractor to look again. Medicare presumes you received it 5 days after its date, and your request counts on the day the contractor receives it.',
        window: { from: 'notice_date', presume: { span: { amount: 5, unit: 'days' }, label: 'Presumed received' }, span: { amount: 120, unit: 'days' } },
        ideal: { span: { amount: 113, unit: 'days' }, label: 'mail it by then: it counts when Medicare receives it' },
        actions: [
          'Follow the appeal instructions on the Medicare Summary Notice, or use form CMS-20027.',
          'Circle the item you disagree with, explain why, and include supporting records from your doctor.',
        ],
        afterClose: 'Explain why you were late and ask for an extension for good cause. Medicare can accept late requests.',
        then: ['decide'],
        sources: [
          {
            cite: '42 CFR 405.942(a)',
            title: 'Medicare, time frame for filing a redetermination',
            url: 'https://www.ecfr.gov/current/title-42/section-405.942',
            quote:
              'any request for redetermination must be filed within 120 calendar days from the date a party receives the notice of the initial determination. (1) For purposes of this section, the date of receipt of the initial determination will be presumed to be 5 calendar days after the date of the notice of initial determination, unless there is evidence to the contrary. (2) The request is considered as filed on the date it is received by the contractor.',
          },
        ],
      },
      {
        id: 'decide',
        title: 'The contractor must decide',
        whose: 'them',
        urgency: 'standard',
        startsWhen: 'your appeal arrives',
        stakes: 'The Medicare contractor generally must decide a redetermination within 60 days of receiving your request.',
        window: {
          from: 'done:redetermination',
          presume: { span: { amount: 5, unit: 'days' }, label: 'Allowing 5 days for your request to arrive' },
          span: { amount: 60, unit: 'days' },
        },
        actions: ['If you don’t hear back, call 1-800-MEDICARE.'],
        afterClose: 'Call 1-800-MEDICARE about the delay. Keep your proof of when you filed.',
        sources: [
          {
            cite: '42 CFR 405.950(a)',
            title: 'Medicare, time frame for making a redetermination',
            url: 'https://www.ecfr.gov/current/title-42/section-405.950',
            quote:
              'The contractor mails, or otherwise transmits, written notice of the redetermination or dismissal to the parties to the redetermination at their last known addresses within 60 calendar days of the date the contractor receives a timely filed request for redetermination.',
          },
        ],
      },
      {
        id: 'plan-appeal',
        title: 'Ask your plan to reconsider',
        whose: 'you',
        urgency: 'standard',
        appliesIf: { plan: 'advantage' },
        stakes: 'For a Medicare Advantage or Part D plan denial, you have 60 days from receiving the plan’s notice to ask it to reconsider. You’re presumed to receive it 5 days after its date.',
        window: { from: 'notice_date', presume: { span: { amount: 5, unit: 'days' }, label: 'Presumed received' }, span: { amount: 60, unit: 'days' } },
        actions: [
          'Follow the appeal steps in the plan’s denial notice.',
          'If waiting could seriously harm your health, ask for a fast (expedited) appeal: the plan must decide within 72 hours.',
        ],
        afterClose: 'Ask the plan to accept it late for good cause, and call 1-800-MEDICARE for help.',
        sources: [
          {
            cite: '42 CFR 422.582(b)',
            title: 'Medicare Advantage, request for reconsideration',
            url: 'https://www.ecfr.gov/current/title-42/section-422.582',
            quote:
              'a request for reconsideration must be filed within 60 calendar days after receipt of the written organization determination notice. (1) The date of receipt of the organization determination is presumed to be 5 calendar days after the date of the written organization determination',
          },
          {
            cite: '42 CFR 423.582(b)',
            title: 'Part D, request for redetermination',
            url: 'https://www.ecfr.gov/current/title-42/section-423.582',
            quote: 'a request for a redetermination must be filed within 60 calendar days after receipt of the written coverage determination notice',
          },
        ],
      },
    ],
  },
  {
    id: 'insurance-denied',
    title: 'Your health insurance denied a claim',
    summary: 'A job-based or Marketplace plan refused to pay, or refused to approve care in advance.',
    category: 'government',
    keywords: ['insurance denied', 'claim denied', 'prior authorization denied', 'appeal insurance', 'external review', 'explanation of benefits', 'eob denied'],
    scope: 'US federal law (the Affordable Care Act and ERISA claims rules)',
    checked: 'December 2026',
    questions: [
      { id: 'denial_date', kind: 'date', label: 'When did you get the denial?', quick: ['today', 'yesterday', '1w'] },
      { id: 'urgent', kind: 'yesno', label: 'Is it care you need urgently?', help: 'Waiting the normal time could seriously harm your health.', defaultValue: false },
      { id: 'final_date', kind: 'date', label: 'If you already appealed and lost: when did that final denial come?', help: 'Leave blank if you haven’t appealed yet.' },
    ],
    clocks: [
      {
        id: 'internal',
        title: 'File an internal appeal',
        whose: 'you',
        urgency: 'standard',
        appliesIf: { final_date: '__unset' },
        stakes: 'You have 180 days from receiving the denial to ask the plan to reconsider. You can send records and a letter from your doctor.',
        window: { from: 'denial_date', span: { amount: 180, unit: 'days' } },
        actions: [
          'Ask the plan for your claim file and the exact reason for denial. They must give it free.',
          'Ask your doctor for a letter explaining why the care is needed.',
          'File using the instructions on the denial. If it’s urgent, ask for an expedited appeal.',
        ],
        afterClose: 'Ask the plan to accept it late, and check whether your state insurance department can help.',
        then: ['decide-urgent', 'decide'],
        sources: [
          {
            cite: '29 CFR 2560.503-1(h)(3)(i)',
            title: 'ERISA claims procedure, group health plans',
            url: 'https://www.ecfr.gov/current/title-29/section-2560.503-1',
            quote: 'Provide claimants at least 180 days following receipt of a notification of an adverse benefit determination within which to appeal the determination;',
          },
        ],
      },
      {
        id: 'decide-urgent',
        title: 'The plan must decide an urgent appeal',
        whose: 'them',
        urgency: 'urgent',
        appliesIf: { urgent: true },
        startsWhen: 'you appeal',
        stakes:
          'For urgent care, the plan must decide your appeal as fast as your condition requires. The federal claims rule says within 72 hours; HealthCare.gov’s guidance says within 4 business days. We show the later of the two.',
        window: {
          label: 'the federal claims regulation (72 hours)',
          from: 'done:internal',
          span: { amount: 72, unit: 'hours' },
          or: [{ label: 'HealthCare.gov’s guidance (4 business days)', from: 'done:internal', span: { amount: 4, unit: 'business_days', calendar: 'federal_weekdays' } }],
        },
        actions: ['If they miss it, you can go straight to external review.'],
        afterClose: 'Request an expedited external review, and call your state insurance department.',
        sources: [
          {
            cite: '29 CFR 2560.503-1(i)(2)(i)',
            title: 'ERISA claims procedure, urgent care claims',
            url: 'https://www.ecfr.gov/current/title-29/section-2560.503-1',
            quote: 'as soon as possible, taking into account the medical exigencies, but not later than 72 hours after receipt of the claimant\'s request for review of an adverse benefit determination by the plan.',
          },
          {
            cite: 'HealthCare.gov',
            title: 'Internal appeals (urgent care)',
            url: 'https://www.healthcare.gov/appeal-insurance-company-decision/internal-appeals/',
            quote: 'and at least within 4 business days after your request is received.',
          },
        ],
      },
      {
        id: 'decide',
        title: 'The plan must decide your appeal',
        whose: 'them',
        urgency: 'standard',
        appliesIf: { urgent: false },
        startsWhen: 'you appeal',
        stakes: 'The plan generally must decide within 30 days for care you haven’t had yet and 60 days for care you already received. We show the longer limit.',
        window: { from: 'done:internal', span: { amount: 60, unit: 'days' } },
        actions: ['Keep proof of when your appeal arrived.'],
        afterClose: 'If the plan misses its deadline, you may be able to go straight to external review.',
        sources: [
          {
            cite: '29 CFR 2560.503-1(i)(2)(ii)',
            title: 'ERISA claims procedure, pre-service claims',
            url: 'https://www.ecfr.gov/current/title-29/section-2560.503-1',
            quote: 'such notification shall be provided not later than 30 days after receipt by the plan of the claimant\'s request for review of an adverse benefit determination.',
          },
          {
            cite: '29 CFR 2560.503-1(i)(2)(iii)',
            title: 'ERISA claims procedure, post-service claims',
            url: 'https://www.ecfr.gov/current/title-29/section-2560.503-1',
            quote: 'such notification shall be provided not later than 60 days after receipt by the plan of the claimant\'s request for review of an adverse benefit determination.',
          },
        ],
      },
      {
        id: 'external',
        title: 'Ask for an independent external review',
        whose: 'you',
        urgency: 'standard',
        appliesIf: { final_date: '__set' },
        stakes:
          'After a final denial, you have 4 months to ask for an external review by an independent reviewer. If they side with you, the plan must pay.',
        window: { from: 'final_date', span: { amount: 4, unit: 'months' } },
        actions: ['Follow the external review instructions in the final denial letter, or ask your state insurance department how to file.'],
        afterClose: 'Contact your state insurance department or a patient advocate about other options.',
        sources: [
          {
            cite: '45 CFR 147.136(d)(2)(i)',
            title: 'Federal external review process',
            url: 'https://www.ecfr.gov/current/title-45/section-147.136',
            quote:
              'A group health plan or health insurance issuer must allow a claimant to file a request for an external review with the plan or issuer if the request is filed within four months after the date of receipt of a notice of an adverse benefit determination or final internal adverse benefit determination.',
          },
        ],
      },
    ],
  },
  {
    id: 'irs-cp2000',
    title: 'IRS notice CP2000: proposed changes to your tax return',
    summary: 'The IRS says income or payments reported about you don’t match your return and proposes to change it.',
    category: 'government',
    keywords: ['cp2000', 'irs letter', 'irs notice', 'underreported income', 'proposed changes', 'tax notice'],
    scope: 'IRS procedures',
    checked: 'December 2026',
    questions: [{ id: 'notice_date', kind: 'date', label: 'What date is printed on the notice?', quick: ['today', 'yesterday', '1w'] }],
    clocks: [
      {
        id: 'respond',
        title: 'Respond to the IRS',
        whose: 'you',
        urgency: 'standard',
        stakes:
          'The CP2000 asks for a response by the date printed on it: 30 days from the notice date, or 60 if you live outside the United States. If you don’t respond, the IRS sends a Statutory Notice of Deficiency, which starts a strict 90-day clock.',
        window: { from: 'notice_date', span: { amount: 30, unit: 'days' } },
        actions: [
          'Compare the income the IRS lists with your records. Mark whether you agree or disagree on the response form.',
          'Send the response form with any explanation and documents, by mail, fax or the IRS Document Upload Tool as the notice says.',
          'If you need more time, call the number on the notice and ask.',
        ],
        afterClose:
          'Respond anyway, and call the number on the notice. If a Notice of Deficiency has already arrived, see that situation for its 90-day Tax Court clock.',
        sources: [
          {
            cite: 'IRS Tax Topic 652',
            title: 'Notice of underreported income, CP2000',
            url: 'https://www.irs.gov/taxtopics/tc652',
            quote: 'Respond within 30 days of the date of the notice or 60 days if you live outside the United States for a quick resolution.',
          },
          {
            cite: 'IRS Tax Topic 652',
            title: 'Notice of underreported income, CP2000',
            url: 'https://www.irs.gov/taxtopics/tc652',
            quote: 'If we don’t hear from you by the response date on the notice, we’ll send you a Statutory Notice of Deficiency.',
          },
        ],
      },
    ],
  },
  {
    id: 'irs-deficiency',
    title: 'IRS Notice of Deficiency (the “90-day letter”)',
    summary: 'A notice that says the IRS has determined you owe more tax and tells you about your right to go to Tax Court.',
    category: 'government',
    keywords: ['notice of deficiency', '90 day letter', 'tax court', 'cp3219a', 'letter 3219', 'statutory notice', 'irs deficiency'],
    scope: 'US federal law (Internal Revenue Code)',
    checked: 'December 2026',
    questions: [
      { id: 'notice_date', kind: 'date', label: 'What date is printed on the notice?', help: 'The notice also states the last day to petition. If that date is later than ours, the notice’s date counts.', quick: ['today', 'yesterday', '1w'] },
      { id: 'abroad', kind: 'yesno', label: 'Was the notice addressed to you outside the United States?', defaultValue: false },
    ],
    clocks: [
      {
        id: 'tax-court',
        title: 'Petition the US Tax Court',
        whose: 'you',
        urgency: 'standard',
        appliesIf: { abroad: false },
        stakes:
          'You have 90 days from the date the notice was mailed to petition the Tax Court, the only way to challenge the tax before paying it. The IRS can’t extend this. If you miss it, the IRS can assess the tax and start collecting.',
        window: { from: 'notice_date', span: { amount: 90, unit: 'days' }, rollForward: 'federal_weekdays' },
        actions: [
          'File the petition (Form 2 or online through DAWSON at ustaxcourt.gov). The filing fee is $60 and can be waived.',
          'Use the “last day to petition” printed on the notice if it’s later than ours.',
          'Free help: Low Income Taxpayer Clinics and the Taxpayer Advocate Service.',
        ],
        afterClose:
          'You can still challenge the tax by paying it and filing a refund claim, or ask the IRS for an audit reconsideration. Contact the Taxpayer Advocate Service.',
        notes: ['Courts disagree about whether a late petition can ever be accepted. The Tax Court says no. Don’t count on an exception.'],
        sources: [
          {
            cite: '26 U.S.C. 6213(a)',
            title: 'Internal Revenue Code, time for filing a Tax Court petition',
            url: 'https://www.law.cornell.edu/uscode/text/26/6213',
            quote:
              'Within 90 days, or 150 days if the notice is addressed to a person outside the United States, after the notice of deficiency authorized in section 6212 is mailed (not counting Saturday, Sunday, or a legal holiday in the District of Columbia as the last day), the taxpayer may file a petition with the Tax Court for a redetermination of the deficiency.',
          },
          {
            cite: '26 U.S.C. 6213(a)',
            title: 'Internal Revenue Code, date printed on the notice',
            url: 'https://www.law.cornell.edu/uscode/text/26/6213',
            quote: 'Any petition filed with the Tax Court on or before the last date specified for filing such petition by the Secretary in the notice of deficiency shall be treated as timely filed.',
          },
        ],
      },
      {
        id: 'tax-court-abroad',
        title: 'Petition the US Tax Court',
        whose: 'you',
        urgency: 'standard',
        appliesIf: { abroad: true },
        stakes: 'Because the notice was addressed to you outside the United States, you have 150 days from the mailing date to petition the Tax Court.',
        window: { from: 'notice_date', span: { amount: 150, unit: 'days' }, rollForward: 'federal_weekdays' },
        actions: ['File the petition online through DAWSON at ustaxcourt.gov, or by mail.', 'Use the last day printed on the notice if it is later.'],
        afterClose: 'You can still pay and file a refund claim, or contact the Taxpayer Advocate Service.',
        sources: [
          {
            cite: '26 U.S.C. 6213(a)',
            title: 'Internal Revenue Code, time for filing a Tax Court petition',
            url: 'https://www.law.cornell.edu/uscode/text/26/6213',
            quote:
              'Within 90 days, or 150 days if the notice is addressed to a person outside the United States, after the notice of deficiency authorized in section 6212 is mailed (not counting Saturday, Sunday, or a legal holiday in the District of Columbia as the last day), the taxpayer may file a petition with the Tax Court for a redetermination of the deficiency.',
          },
          {
            cite: '26 U.S.C. 6213(a)',
            title: 'Internal Revenue Code, date printed on the notice',
            url: 'https://www.law.cornell.edu/uscode/text/26/6213',
            quote: 'Any petition filed with the Tax Court on or before the last date specified for filing such petition by the Secretary in the notice of deficiency shall be treated as timely filed.',
          },
        ],
      },
    ],
  },
  {
    id: 'irs-levy',
    title: 'IRS notice of intent to levy',
    summary: 'The IRS says it plans to take your wages, bank account or other property, and offers you a hearing (notice LT11, CP90 or Letter 1058).',
    category: 'government',
    keywords: ['irs levy', 'intent to levy', 'lt11', 'letter 1058', 'cp90', 'cdp hearing', 'collection due process', 'wage garnishment irs', 'tax lien', 'letter 3172'],
    scope: 'US federal law (Internal Revenue Code)',
    checked: 'December 2026',
    questions: [{ id: 'notice_date', kind: 'date', label: 'What date is printed on the notice?', quick: ['today', 'yesterday', '1w'] }],
    alsoKnow: ['A notice that the IRS filed a tax lien (Letter 3172) has its own hearing deadline, printed on the letter. Use that date.'],
    clocks: [
      {
        id: 'cdp',
        title: 'Request a Collection Due Process hearing',
        whose: 'you',
        urgency: 'standard',
        stakes:
          'Request a hearing with the IRS Independent Office of Appeals within 30 days after the notice date. A timely request generally stops levy action while it’s pending, and you can take a bad result to the Tax Court.',
        window: { from: 'notice_date', span: { amount: 30, unit: 'days' }, rollForward: 'federal_weekdays' },
        actions: ['File Form 12153 (Request for a Collection Due Process or Equivalent Hearing) at the address on the notice.', 'Keep proof of mailing.'],
        afterClose: 'Ask for an “equivalent hearing” instead (see the next clock). It gives a review but no Tax Court appeal.',
        notes: ['The IRS’s own help pages count the 30 days from when you receive the notice; the regulation counts from the date on it. We use the earlier.'],
        sources: [
          {
            cite: '26 CFR 301.6330-1(b)(1)',
            title: 'Treasury regulations, Collection Due Process hearings before levy',
            url: 'https://www.ecfr.gov/current/title-26/section-301.6330-1',
            quote: 'The taxpayer must request the CDP hearing within the 30-day period commencing on the day after the date of the CDP Notice.',
          },
        ],
      },
      {
        id: 'equivalent',
        title: 'Request an equivalent hearing',
        whose: 'you',
        urgency: 'standard',
        stakes: 'If you miss the 30 days, you can still request an equivalent hearing with Appeals within one year after the notice date. It doesn’t stop collection and can’t go to Tax Court.',
        window: { from: 'notice_date', span: { amount: 1, unit: 'years' } },
        actions: ['Use the same Form 12153 and check the box for an equivalent hearing.'],
        afterClose: 'Contact the Taxpayer Advocate Service about collection alternatives like an installment agreement or an offer in compromise.',
        sources: [
          {
            cite: '26 CFR 301.6330-1(i)(2), Q&A-I7',
            title: 'Treasury regulations, equivalent hearings',
            url: 'https://www.ecfr.gov/current/title-26/section-301.6330-1',
            quote: 'A taxpayer must submit a written request for an equivalent hearing within the one-year period commencing the day after the date of the CDP Notice issued under section 6330.',
          },
        ],
      },
    ],
  },
];
