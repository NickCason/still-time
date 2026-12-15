import type { Situation } from '../engine/types';

const ECFR_1005_6 = 'https://www.ecfr.gov/current/title-12/section-1005.6';
const ECFR_1005_11 = 'https://www.ecfr.gov/current/title-12/section-1005.11';
const REG_E_COMMENTARY = 'https://www.ecfr.gov/current/title-12/part-1005/appendix-Supplement%20I%20to%20Part%201005';
const ECFR_1026_12 = 'https://www.ecfr.gov/current/title-12/section-1026.12';
const ECFR_1026_13 = 'https://www.ecfr.gov/current/title-12/section-1026.13';
const REG_Z_COMMENTARY = 'https://www.ecfr.gov/current/title-12/part-1026/appendix-Supplement%20I%20to%20Part%201026';
const ECFR_1026_23 = 'https://www.ecfr.gov/current/title-12/section-1026.23';
const ECFR_1006_34 = 'https://www.ecfr.gov/current/title-12/section-1006.34';
const ECFR_1006_38 = 'https://www.ecfr.gov/current/title-12/section-1006.38';
const ECFR_429 = 'https://www.ecfr.gov/current/title-16/part-429';
const ECFR_260 = 'https://www.ecfr.gov/current/title-14/part-260';
const REG_F_PREAMBLE = 'https://www.federalregister.gov/documents/2021/01/19/2020-28422/debt-collection-practices-regulation-f';

export const money: Situation[] = [
  {
    id: 'debit-card',
    title: 'Someone used your debit card or bank account',
    summary: 'A withdrawal, transfer or debit card charge you didn’t make, or a lost or stolen debit card, PIN or banking login.',
    category: 'money',
    keywords: ['debit card stolen', 'lost card', 'unauthorized withdrawal', 'bank fraud', 'atm', 'account hacked', 'transfer i did not make', 'zelle', 'skimmer', 'pin stolen', 'card stolen'],
    scope: 'US federal law (the Electronic Fund Transfer Act and Regulation E)',
    checked: 'December 2026',
    questions: [
      {
        id: 'lost',
        kind: 'yesno',
        label: 'Was your card, PIN or login lost or stolen?',
        help: 'Answer no if you still have your card and just see transfers you didn’t make.',
        defaultValue: true,
      },
      {
        id: 'learned',
        kind: 'datetime',
        label: 'When did you find out it was lost or stolen?',
        showIf: { lost: true },
        quick: ['now', '3h', 'today', 'yesterday'],
      },
      {
        id: 'statement',
        kind: 'date',
        label: 'When was the first statement showing it sent?',
        help: 'Leave blank if it isn’t on a statement yet. An online statement counts from the day it was made available.',
        quick: ['today', 'yesterday', '1w'],
      },
    ],
    clocks: [
      {
        id: 'report-2',
        title: 'Report the loss to your bank',
        whose: 'you',
        urgency: 'urgent',
        appliesIf: { lost: true },
        stakes:
          'Tell your bank within 2 business days of finding out and the most you can lose is $50. After that, it can be up to $500.',
        window: { from: 'learned', span: { amount: 2, unit: 'business_days', calendar: 'bank_days' } },
        actions: [
          'Call the number on your bank’s website or app (not a number from a text or email) and lock the card.',
          'Phone, in-person and written reports all count. Write down the date, the time and who you spoke to.',
          'Follow up in writing the same day; a secure message in the app is a good record.',
        ],
        afterClose:
          'Report it anyway, today. For transfers before you report, your loss is capped at $500, and the 60-day statement clock still protects you. If a hospital stay or long trip kept you from reporting, the bank must give you more time.',
        then: ['bank-investigate', 'bank-finish'],
        sources: [
          {
            cite: '12 CFR 1005.6(b)(1)',
            title: 'Regulation E, liability of consumer for unauthorized transfers',
            url: ECFR_1005_6,
            quote:
              'If the consumer notifies the financial institution within two business days after learning of the loss or theft of the access device, the consumer’s liability shall not exceed the lesser of $50 or the amount of unauthorized transfers that occur before notice to the financial institution.',
          },
          {
            cite: 'Reg. E comment 6(b)(1)-3',
            title: 'Official interpretation: how the two business days are counted',
            url: REG_E_COMMENTARY,
            quote:
              'The two business day period does not include the day the consumer learns of the loss or theft or any day that is not a business day. The rule is calculated based on two 24-hour periods, without regard to the financial institution’s business hours or the time of day that the consumer learns of the loss or theft.',
          },
          {
            cite: '12 CFR 1005.6(b)(4)',
            title: 'Regulation E, extension of time limits',
            url: ECFR_1005_6,
            quote:
              'If the consumer’s delay in notifying the financial institution was due to extenuating circumstances, the institution shall extend the times specified above to a reasonable period.',
          },
        ],
      },
      {
        id: 'report-60',
        title: 'Report anything on your statement',
        whose: 'you',
        urgency: 'standard',
        stakes:
          'Report an unauthorized transfer within 60 days after the statement showing it was sent. If your card wasn’t lost, you then owe nothing for it. Miss this and you can be liable for unauthorized transfers made after the 60 days, with no cap.',
        window: { from: 'statement', span: { amount: 60, unit: 'days' } },
        actions: ['Go through the statement line by line and list every transfer you didn’t make.', 'Report them all to the bank, and keep a record of when.'],
        afterClose:
          'Report it anyway, now. Transfers in the first 60 days are still covered by the limits above, and the bank must extend this deadline if a hospital stay or long trip kept you from reporting.',
        then: ['bank-investigate', 'bank-finish'],
        sources: [
          {
            cite: '12 CFR 1005.6(b)(3)',
            title: 'Regulation E, periodic statement; timely notice not given',
            url: ECFR_1005_6,
            quote:
              'A consumer must report an unauthorized electronic fund transfer that appears on a periodic statement within 60 days of the financial institution’s transmittal of the statement to avoid liability for subsequent transfers.',
          },
          {
            cite: 'Reg. E comment 6(b)(3)-2',
            title: 'Official interpretation: transfers without a lost card',
            url: REG_E_COMMENTARY,
            quote: 'The first two tiers of liability do not apply to unauthorized transfers from a consumer’s account made without an access device.',
          },
        ],
      },
      {
        id: 'bank-investigate',
        title: 'Your bank must investigate',
        whose: 'them',
        urgency: 'standard',
        startsWhen: 'you report',
        stakes:
          'Once you report, the bank has 10 business days to decide whether there was an error. If it needs longer, it must put the money back in your account for now within those 10 business days (20 if the account is less than 30 days old).',
        window: { from: { earlier: ['done:report-2', 'done:report-60'] }, span: { amount: 10, unit: 'business_days', calendar: 'bank_days' } },
        actions: ['If the bank misses this, file a complaint at consumerfinance.gov/complaint.'],
        afterClose: 'If they haven’t answered or credited your account, file a complaint with the CFPB and keep your records.',
        sources: [
          {
            cite: '12 CFR 1005.11(c)(1)',
            title: 'Regulation E, procedures for resolving errors',
            url: ECFR_1005_11,
            quote: 'shall determine whether an error occurred within 10 business days of receiving a notice of error.',
          },
          {
            cite: '12 CFR 1005.11(c)(3)(i)',
            title: 'Regulation E, new accounts',
            url: ECFR_1005_11,
            quote:
              'The applicable time is 20 business days in place of 10 business days under paragraphs (c)(1) and (2) of this section if the notice of error involves an electronic fund transfer to or from the account within 30 days after the first deposit to the account was made.',
          },
        ],
      },
      {
        id: 'bank-finish',
        title: 'Your bank must finish',
        whose: 'them',
        urgency: 'standard',
        startsWhen: 'you report',
        stakes:
          'If the bank took the longer route, it has 45 days from your report to finish, or 90 days for point-of-sale debit card purchases, transfers started outside the US, and new accounts.',
        window: { from: { earlier: ['done:report-2', 'done:report-60'] }, span: { amount: 45, unit: 'days' } },
        actions: ['Ask the bank for the result in writing.'],
        afterClose: 'File a complaint with the CFPB if they haven’t finished. For card purchases and new accounts they may have until day 90.',
        sources: [
          {
            cite: '12 CFR 1005.11(c)(2)',
            title: 'Regulation E, longer investigations',
            url: ECFR_1005_11,
            quote: 'the institution may take up to 45 days from receipt of a notice of error to investigate and determine whether an error occurred',
          },
          {
            cite: '12 CFR 1005.11(c)(3)(ii)',
            title: 'Regulation E, extended investigation period',
            url: ECFR_1005_11,
            quote: 'The applicable time is 90 days in place of 45 days under paragraph (c)(2) of this section, for completing an investigation, if a notice of error involves an electronic fund transfer that:',
          },
        ],
      },
    ],
    alsoKnow: ['Credit cards follow different rules: see “A credit card charge you don’t recognize”.'],
    resources: [{ name: 'Consumer Financial Protection Bureau', detail: 'Complaints about banks and payment apps', url: 'https://www.consumerfinance.gov/complaint/' }],
    related: ['credit-card'],
  },
  {
    id: 'credit-card',
    title: 'A credit card charge you don’t recognize, or a billing mistake',
    summary: 'A charge you didn’t make, the wrong amount, something you paid for but never got, or a payment that wasn’t credited.',
    category: 'money',
    keywords: ['credit card fraud', 'unauthorized charge', 'billing error', 'dispute charge', 'chargeback', 'credit card dispute', 'charged twice', 'never received item', 'card stolen'],
    scope: 'US federal law (the Fair Credit Billing Act and Regulation Z)',
    checked: 'December 2026',
    questions: [
      {
        id: 'statement',
        kind: 'date',
        label: 'When was the first statement showing the problem sent to you?',
        help: 'The statement date, or the day an online statement was made available.',
        quick: ['today', 'yesterday', '1w'],
      },
    ],
    clocks: [
      {
        id: 'dispute',
        title: 'Get your written dispute to them',
        whose: 'you',
        urgency: 'standard',
        stakes:
          'Your written dispute must reach the card company within 60 days after it sent the first statement with the error. That turns on federal protections: they must investigate, and while they do you don’t have to pay the disputed amount and they can’t report it as late.',
        window: { from: 'statement', span: { amount: 60, unit: 'days' } },
        ideal: { span: { amount: 53, unit: 'days' }, label: 'mail it by then so it arrives in time' },
        actions: [
          'Write to the billing-error address on your statement (it’s often different from the payment address). If the billing-rights section of your statement says it accepts disputes online, that counts too.',
          'Include your name, account number, the charge, the amount and why it’s wrong.',
          'Send it so it can be tracked, and keep a copy.',
          'For a charge you didn’t make, also call to freeze the card.',
        ],
        afterClose:
          'Write anyway. The card company may still help under its own policies. For charges you never authorized, your liability is still capped at $50 (and is $0 if only your number was used), because that protection has no 60-day limit.',
        then: ['acknowledge', 'resolve'],
        sources: [
          {
            cite: '12 CFR 1026.13(b)(1)',
            title: 'Regulation Z, billing error resolution',
            url: ECFR_1026_13,
            quote:
              'Is received by a creditor at the address disclosed under § 1026.7(a)(9) or (b)(9), as applicable, no later than 60 days after the creditor transmitted the first periodic statement that reflects the alleged billing error;',
          },
          {
            cite: '12 CFR 1026.12(b)(1)(ii)',
            title: 'Regulation Z, liability for unauthorized use',
            url: ECFR_1026_12,
            quote:
              'The liability of a cardholder for unauthorized use of a credit card shall not exceed the lesser of $50 or the amount of money, property, labor, or services obtained by the unauthorized use before notification to the card issuer',
          },
          {
            cite: 'Reg. Z comment 12(b)(2)(iii)-3',
            title: 'Official interpretation: card number used without the card',
            url: REG_Z_COMMENTARY,
            quote:
              'For example, when merchandise is ordered by telephone or the Internet by a person without authority to do so, using a credit card account number by itself or with other information that appears on the card (for example, the card expiration date and a 3- or 4-digit cardholder identification number), no liability may be imposed on the cardholder.',
          },
        ],
      },
      {
        id: 'acknowledge',
        title: 'They must acknowledge your dispute',
        whose: 'them',
        urgency: 'standard',
        startsWhen: 'your dispute arrives',
        stakes: 'Within 30 days of receiving your dispute, the card company must confirm it in writing, unless it has already resolved it.',
        window: { from: 'done:dispute', presume: { span: { amount: 5, unit: 'days' }, label: 'Allowing 5 days for your letter to arrive' }, span: { amount: 30, unit: 'days' } },
        actions: ['If they miss it, file a complaint at consumerfinance.gov/complaint.'],
        afterClose: 'File a CFPB complaint. A card company that breaks these rules can lose the right to collect the disputed amount, up to $50.',
        sources: [
          {
            cite: '12 CFR 1026.13(c)(1)',
            title: 'Regulation Z, time for resolution',
            url: ECFR_1026_13,
            quote: 'The creditor shall mail or deliver written acknowledgment to the consumer within 30 days of receiving a billing error notice',
          },
        ],
      },
      {
        id: 'resolve',
        title: 'They must resolve your dispute',
        whose: 'them',
        urgency: 'standard',
        startsWhen: 'your dispute arrives',
        stakes:
          'They must correct the error or explain in writing why the bill is right within two complete billing cycles, and never later than 90 days after receiving your dispute. Until then you don’t have to pay the disputed amount, and they can’t report it as delinquent.',
        window: { from: 'done:dispute', presume: { span: { amount: 5, unit: 'days' }, label: 'Allowing 5 days for your letter to arrive' }, span: { amount: 90, unit: 'days' } },
        actions: ['Keep paying the rest of your bill as usual.'],
        afterClose: 'If they haven’t resolved it, file a CFPB complaint and keep every letter.',
        sources: [
          {
            cite: '12 CFR 1026.13(c)(2)',
            title: 'Regulation Z, time for resolution',
            url: ECFR_1026_13,
            quote:
              'The creditor shall comply with the appropriate resolution procedures of paragraphs (e) and (f) of this section, as applicable, within 2 complete billing cycles (but in no event later than 90 days) after receiving a billing error notice.',
          },
          {
            cite: '12 CFR 1026.13(d)(1)',
            title: 'Regulation Z, rules pending resolution',
            url: ECFR_1026_13,
            quote:
              'The consumer need not pay (and the creditor may not try to collect) any portion of any required payment that the consumer believes is related to the disputed amount (including related finance or other charges).',
          },
        ],
      },
    ],
    alsoKnow: ['Debit cards and bank accounts follow different rules: see “Someone used your debit card or bank account”.'],
    resources: [{ name: 'Consumer Financial Protection Bureau', detail: 'Complaints about card companies', url: 'https://www.consumerfinance.gov/complaint/' }],
    related: ['debit-card'],
  },
  {
    id: 'debt-collector',
    title: 'A debt collector contacted you',
    summary: 'A letter, call or message about a debt, often from a company you’ve never heard of.',
    category: 'money',
    keywords: ['debt collector', 'collection agency', 'validation notice', 'collections letter', 'dispute debt', 'debt buyer', 'old debt', 'zombie debt', 'collections'],
    scope: 'US federal law (the Fair Debt Collection Practices Act and Regulation F)',
    checked: 'December 2026',
    questions: [
      {
        id: 'stated',
        kind: 'date',
        label: 'Does the letter give a date to dispute by? Enter it here.',
        help: 'A collector’s first notice must say something like “Call or write to us by [date] to dispute all or part of the debt.” That date is the end of your window.',
      },
      {
        id: 'sent',
        kind: 'date',
        label: 'If there’s no such date: when was the letter sent?',
        help: 'The date on the letter, or the postmark.',
        quick: ['today', 'yesterday', '1w'],
      },
    ],
    clocks: [
      {
        id: 'dispute-stated',
        title: 'Dispute the debt in writing',
        whose: 'you',
        urgency: 'standard',
        appliesIf: { stated: '__set' },
        stakes:
          'If you dispute in writing by the date on the notice, the collector must stop collecting until it sends you verification of the debt (or a copy of a court judgment). A dispute sent by that date counts even if it arrives later.',
        window: { from: 'stated', span: { amount: 0, unit: 'days' } },
        actions: [
          'Write that you dispute the debt and ask for the name and address of the original creditor. The notice usually includes a form for this.',
          'Send it so it can be tracked, or use an email or online portal the collector accepts, and keep a copy.',
          'Don’t pay or promise to pay until you know the debt is yours and how old it is. In some states a payment can restart the time limit for suing you on an old debt.',
        ],
        afterClose:
          'You can still dispute; the collector just isn’t required to pause collection. Not disputing is not an admission that you owe the debt. If you’re sued, answer the court papers by their deadline no matter what.',
        then: ['pause'],
        sources: [
          {
            cite: '12 CFR 1006.34(c)(3)(i)',
            title: 'Regulation F, validation information',
            url: ECFR_1006_34,
            quote:
              'The date that the debt collector will consider the end date of the validation period and a statement that, if the consumer notifies the debt collector in writing on or before that date that the debt, or any portion of the debt, is disputed, the debt collector must cease collection of the debt, or the disputed portion of the debt, until the debt collector sends the consumer either verification of the debt or a copy of a judgment.',
          },
          {
            cite: 'Regulation F preamble, 86 FR 5797-98',
            title: 'Debt Collection Practices (Regulation F), final rule',
            url: REG_F_PREAMBLE,
            quote:
              'a consumer’s verification request--whether an original-creditor information request or a dispute--is effective if the consumer sends or submits the request within the 30-day period established in Sec. 1006.34(b)(5), even if the debt collector does not receive the request until after the 30-day period.',
          },
        ],
      },
      {
        id: 'dispute-computed',
        title: 'Dispute the debt in writing',
        whose: 'you',
        urgency: 'standard',
        appliesIf: { stated: '__unset' },
        stakes:
          'Your window ends 30 days after you receive the notice. The collector may assume you got it 5 days after sending it, not counting weekends and federal holidays. Dispute in writing by then and the collector must stop collecting until it verifies the debt.',
        window: {
          from: 'sent',
          presume: { span: { amount: 5, unit: 'business_days', calendar: 'federal_weekdays' }, label: 'Assumed received' },
          span: { amount: 30, unit: 'days' },
        },
        actions: [
          'Look again for a “dispute by” date on the notice; if there is one, use it above.',
          'Write that you dispute the debt and ask for the name and address of the original creditor. Send it so it can be tracked, and keep a copy.',
          'Don’t pay or promise to pay until you know the debt is yours and how old it is.',
        ],
        afterClose:
          'You can still dispute; the collector just isn’t required to pause collection. Not disputing is not an admission that you owe the debt. If you’re sued, answer the court papers by their deadline no matter what.',
        then: ['pause'],
        sources: [
          {
            cite: '12 CFR 1006.34(b)(5)',
            title: 'Regulation F, validation period',
            url: ECFR_1006_34,
            quote:
              'Validation period means the period starting on the date that a debt collector provides the validation information required by paragraph (c) of this section and ending 30 days after the consumer receives or is assumed to receive the validation information. For purposes of determining the end of the validation period, the debt collector may assume that a consumer receives the validation information on any date that is at least five days (excluding legal public holidays identified in 5 U.S.C. 6103(a), Saturdays, and Sundays) after the debt collector provides it.',
          },
          {
            cite: '15 U.S.C. 1692g(c)',
            title: 'Fair Debt Collection Practices Act, validation of debts',
            url: 'https://www.law.cornell.edu/uscode/text/15/1692g',
            quote: 'The failure of a consumer to dispute the validity of a debt under this section may not be construed by any court as an admission of liability by the consumer.',
          },
        ],
      },
      {
        id: 'pause',
        title: 'The collector must pause',
        whose: 'them',
        urgency: 'standard',
        startsWhen: 'you dispute in writing',
        openFrom: { earlier: ['done:dispute-stated', 'done:dispute-computed'] },
        stakes:
          'After a timely written dispute, the collector must stop collecting the debt until it sends you verification or a copy of a judgment. There’s no deadline for it to respond. It simply can’t collect until it does.',
        actions: ['If they keep demanding payment without verifying, report it to the CFPB and keep a log of every contact.'],
        afterClose: 'Report violations to the CFPB and your state attorney general. You may be able to sue for damages under the FDCPA.',
        sources: [
          {
            cite: '12 CFR 1006.38(d)(2)',
            title: 'Regulation F, disputes and requests for original-creditor information',
            url: ECFR_1006_38,
            quote: 'Upon receipt of a dispute submitted by the consumer in writing within the validation period, a debt collector must cease collection of the debt, or any disputed portion of the debt, until the debt collector:',
          },
        ],
      },
    ],
    alsoKnow: [
      'A collector can’t sue, or threaten to sue, on a debt that is too old under your state’s time limit (a “time-barred” debt).',
      'If you’re sued, answer the court papers by their deadline even if you’ve disputed: see “You were served with court papers”.',
    ],
    resources: [
      { name: 'Consumer Financial Protection Bureau', detail: 'Complaints about debt collectors, and sample dispute letters', url: 'https://www.consumerfinance.gov/consumer-tools/debt-collection/' },
      { name: 'Legal aid', detail: 'Free civil legal help if you qualify', url: 'https://www.lawhelp.org/' },
    ],
    related: ['sued'],
  },
  {
    id: 'door-to-door',
    title: 'You signed a contract at your door, or at a pop-up sale',
    summary: 'A sale made at your home, or at a hotel, fair or other temporary location, that you want to cancel.',
    category: 'money',
    keywords: ['door to door', 'cooling off', 'cancel contract', 'solar contract', 'cancel sale', 'buyer remorse', 'salesman came to my house', 'three day rule', 'cancel purchase'],
    scope: 'US federal law (the FTC Cooling-Off Rule)',
    checked: 'December 2026',
    questions: [
      {
        id: 'place',
        kind: 'choice',
        label: 'Where did you sign?',
        choices: [
          { value: 'home', label: 'At my home (sale of $25 or more)' },
          { value: 'temporary', label: 'At a temporary location such as a hotel room, fair or convention (sale of $130 or more)' },
          { value: 'store', label: 'At the seller’s own store or office' },
        ],
        defaultValue: 'home',
      },
      { id: 'signed', kind: 'date', label: 'What date is on the contract?', quick: ['today', 'yesterday', '2d'] },
    ],
    clocks: [
      {
        id: 'cancel',
        title: 'Cancel in writing',
        whose: 'you',
        urgency: 'urgent',
        appliesIf: { place: ['home', 'temporary'] },
        stakes:
          'You can cancel until midnight of the third business day after the sale, for any reason. Here Saturdays count as business days; Sundays and federal holidays don’t. If the date printed on your cancellation form is later than ours, the form’s date counts.',
        window: { from: 'signed', span: { amount: 3, unit: 'business_days', calendar: 'cooling_off_days' } },
        actions: [
          'Sign and date the Notice of Cancellation the seller had to give you, or write a letter saying you cancel.',
          'Mail it before midnight of the last day, or deliver it. Keep a copy and proof of the date.',
          'If the seller never gave you the cancellation form, cancel in writing anyway and report the seller to the FTC.',
        ],
        afterClose:
          'Check your state’s law: many give longer to cancel, especially for home solar, home improvement, gym and dating contracts and for older buyers.',
        then: ['refund'],
        notes: [
          'Not covered: real estate, insurance, securities, cars sold at temporary locations by sellers with a permanent place of business, and emergency repairs you requested in writing, among others.',
        ],
        sources: [
          {
            cite: '16 CFR 429.1(a)',
            title: 'FTC Cooling-Off Rule, required statement to the buyer',
            url: ECFR_429,
            quote: 'You, the buyer, may cancel this transaction at any time prior to midnight of the third business day after the date of this transaction.',
          },
          {
            cite: '16 CFR 429.0(f)',
            title: 'FTC Cooling-Off Rule, definition of business day',
            url: ECFR_429,
            quote:
              'Business Day—Any calendar day except Sunday or any federal holiday (e.g., New Year’s Day, Presidents’ Day, Martin Luther King’s Birthday, Memorial Day, Independence Day, Labor Day, Columbus Day, Veterans’ Day, Thanksgiving Day, and Christmas Day.)',
          },
          {
            cite: '16 CFR 429.0(a)',
            title: 'FTC Cooling-Off Rule, which sales are covered',
            url: ECFR_429,
            quote:
              'and which has a purchase price of $25 or more if the sale is made at the buyer’s residence or a purchase price of $130 or more if the sale is made at locations other than the buyer’s residence, whether under single or multiple contracts.',
          },
        ],
      },
      {
        id: 'refund',
        title: 'The seller must refund you',
        whose: 'them',
        urgency: 'standard',
        startsWhen: 'you cancel',
        stakes:
          'Within 10 business days of receiving your cancellation, the seller must refund your payments, return any trade-in, and cancel any note you signed.',
        window: {
          from: 'done:cancel',
          presume: { span: { amount: 5, unit: 'days' }, label: 'Allowing 5 days for your notice to arrive' },
          span: { amount: 10, unit: 'business_days', calendar: 'cooling_off_days' },
        },
        actions: ['Make any goods available for pickup. If the seller doesn’t collect them within 20 days of your notice, you may keep or dispose of them.'],
        afterClose: 'Report the seller at ReportFraud.ftc.gov and to your state attorney general.',
        sources: [
          {
            cite: '16 CFR 429.1(b)',
            title: 'FTC Cooling-Off Rule, Notice of Cancellation form',
            url: ECFR_429,
            quote:
              'If you cancel, any property traded in, any payments made by you under the contract or sale, and any negotiable instrument executed by you will be returned within TEN BUSINESS DAYS following receipt by the seller of your cancellation notice, and any security interest arising out of the transaction will be cancelled.',
          },
          {
            cite: '16 CFR 429.1(b)',
            title: 'FTC Cooling-Off Rule, Notice of Cancellation form',
            url: ECFR_429,
            quote:
              'If you do make the goods available to the seller and the seller does not pick them up within 20 days of the date of your Notice of Cancellation, you may retain or dispose of the goods without any further obligation.',
          },
        ],
      },
    ],
    alsoKnow: [
      'There is no federal cooling-off period for purchases at a seller’s regular store or office, including car purchases at a dealership. Check your contract and your state’s law.',
    ],
    resources: [{ name: 'Federal Trade Commission', detail: 'Report a seller', url: 'https://reportfraud.ftc.gov/' }],
    related: ['refinance'],
  },
  {
    id: 'refinance',
    title: 'You refinanced, or took a home equity loan or line of credit',
    summary: 'A loan secured by the home you live in, other than the mortgage you used to buy it, that you want to cancel.',
    category: 'money',
    keywords: ['refinance', 'heloc', 'home equity loan', 'right of rescission', 'cancel loan', 'cancel refinance', 'right to cancel', 'second mortgage'],
    scope: 'US federal law (the Truth in Lending Act and Regulation Z)',
    checked: 'December 2026',
    questions: [
      { id: 'signed', kind: 'date', label: 'When did you sign the loan?', quick: ['today', 'yesterday', '2d'] },
      {
        id: 'papers',
        kind: 'date',
        label: 'If later: when did you get the Notice of Right to Cancel and the loan disclosures?',
        help: 'Leave blank if you got them when you signed.',
      },
    ],
    clocks: [
      {
        id: 'rescind',
        title: 'Cancel the loan in writing',
        whose: 'you',
        urgency: 'urgent',
        stakes:
          'You can cancel (rescind) until midnight of the third business day after the last of these: signing, getting the Notice of Right to Cancel, and getting the key loan disclosures. Saturdays count; Sundays and federal holidays don’t. Cancelling voids the lender’s claim on your home.',
        window: { from: { later: ['signed', 'papers'] }, span: { amount: 3, unit: 'business_days', calendar: 'rescission_days' } },
        actions: [
          'Sign the cancellation part of the Notice of Right to Cancel (or write a letter) and send it to the address on the notice.',
          'Your cancellation counts when you mail it, so mail it before midnight of the last day and keep proof of the date.',
        ],
        afterClose:
          'If you never got the notice or the required disclosures, you may be able to cancel for up to 3 years after signing. Talk to a lawyer or legal aid. Mortgages used to buy your home don’t have this right.',
        then: ['lender-unwind'],
        sources: [
          {
            cite: '12 CFR 1026.23(a)(3)(i)',
            title: 'Regulation Z, right of rescission',
            url: ECFR_1026_23,
            quote:
              'The consumer may exercise the right to rescind until midnight of the third business day following consummation, delivery of the notice required by paragraph (b) of this section, or delivery of all material disclosures, whichever occurs last.',
          },
          {
            cite: '12 CFR 1026.23(a)(2)',
            title: 'Regulation Z, how to rescind',
            url: ECFR_1026_23,
            quote: 'Notice is considered given when mailed, when filed for telegraphic transmission or, if sent by other means, when delivered to the creditor’s designated place of business.',
          },
          {
            cite: 'Reg. Z comment 2(a)(6)-2',
            title: 'Official interpretation: business days for rescission',
            url: REG_Z_COMMENTARY,
            quote:
              'When one of these holidays (July 4, for example) falls on a Saturday, Federal offices and other entities might observe the holiday on the preceding Friday (July 3). In cases where the more precise rule applies, the observed holiday (in the example, July 3) is a business day.',
          },
          {
            cite: '12 CFR 1026.23(a)(3)(i)',
            title: 'Regulation Z, extended right to rescind',
            url: ECFR_1026_23,
            quote:
              'If the required notice or material disclosures are not delivered, the right to rescind shall expire 3 years after consummation, upon transfer of all of the consumer’s interest in the property, or upon sale of the property, whichever occurs first.',
          },
        ],
      },
      {
        id: 'lender-unwind',
        title: 'The lender must unwind the loan',
        whose: 'them',
        urgency: 'standard',
        startsWhen: 'you cancel',
        stakes:
          'Within 20 calendar days of receiving your cancellation, the lender must return any money you paid and start releasing its claim on your home.',
        window: {
          from: 'done:rescind',
          presume: { span: { amount: 5, unit: 'days' }, label: 'Allowing 5 days for your letter to arrive' },
          span: { amount: 20, unit: 'days' },
        },
        actions: ['Keep copies of everything. If the lender stalls, complain to the CFPB.'],
        afterClose: 'File a CFPB complaint and talk to a lawyer or legal aid.',
        sources: [
          {
            cite: '12 CFR 1026.23(d)(2)',
            title: 'Regulation Z, effects of rescission',
            url: ECFR_1026_23,
            quote:
              'Within 20 calendar days after receipt of a notice of rescission, the creditor shall return any money or property that has been given to anyone in connection with the transaction and shall take any action necessary to reflect the termination of the security interest.',
          },
        ],
      },
    ],
    resources: [{ name: 'Consumer Financial Protection Bureau', detail: 'Complaints about lenders', url: 'https://www.consumerfinance.gov/complaint/' }],
    related: ['door-to-door'],
  },
  {
    id: 'flight',
    title: 'Your flight was canceled or significantly changed',
    summary: 'A US or foreign airline canceled your flight to, from or within the US, or changed it a lot, and you don’t want the new flight or a voucher.',
    category: 'money',
    keywords: ['flight canceled', 'flight cancelled', 'airline refund', 'flight delayed', 'schedule change', 'refund instead of voucher', 'airline voucher'],
    scope: 'US federal law (DOT airline refund rule, 14 CFR part 260)',
    checked: 'December 2026',
    questions: [
      {
        id: 'declined',
        kind: 'datetime',
        label: 'When did you turn down the new flight or voucher, or when did the new flight leave without you?',
        help: 'If the airline offered nothing, use the time of the cancellation. Your refund is owed automatically from that moment; you don’t have to ask.',
        quick: ['now', '3h', 'yesterday', '2d'],
      },
      {
        id: 'paid',
        kind: 'choice',
        label: 'How did you pay?',
        choices: [
          { value: 'credit', label: 'Credit card' },
          { value: 'other', label: 'Debit card, cash, check or another way' },
        ],
        defaultValue: 'credit',
      },
    ],
    clocks: [
      {
        id: 'refund-credit',
        title: 'The airline must refund your card',
        whose: 'them',
        urgency: 'standard',
        appliesIf: { paid: 'credit' },
        stakes:
          'A full refund of the fare, taxes and paid extras is due automatically within 7 business days (Monday to Friday, skipping federal holidays), back to your card.',
        window: { from: 'declined', span: { amount: 7, unit: 'business_days', calendar: 'dot_days' } },
        actions: ['Refuse the voucher if you want cash back. Accepting one ends your refund right.', 'Keep the cancellation email or screenshot showing the change.'],
        afterClose:
          'File a complaint at transportation.gov/airconsumer. Also dispute the charge with your card company, and note that the 60-day billing-error clock runs from your statement.',
        sources: [
          {
            cite: '14 CFR 260.2',
            title: 'DOT refund rule, definition of prompt refund',
            url: ECFR_260,
            quote:
              'Prompt refund means refunds made within 7 business days after the earliest date the refund was requested as set forth in § 260.6(a)(2) as required by 14 CFR 374.3 for credit card purchases',
          },
          {
            cite: '14 CFR 260.2',
            title: 'DOT refund rule, definition of business days',
            url: ECFR_260,
            quote: 'Business days means Monday through Friday, excluding Federal holidays in the United States.',
          },
          {
            cite: '14 CFR 260.6(a)(2)',
            title: 'DOT refund rule, when a refund is due',
            url: ECFR_260,
            quote: 'A full refund of the airfare, including any taxes and ancillary fees, is due to a consumer as described in paragraphs (a)(2)(i) through (iii) of this section:',
          },
        ],
      },
      {
        id: 'refund-other',
        title: 'The airline must refund you',
        whose: 'them',
        urgency: 'standard',
        appliesIf: { paid: 'other' },
        stakes: 'For tickets paid by debit card, cash, check or other methods, the full refund is due within 20 calendar days, back to how you paid.',
        window: { from: 'declined', span: { amount: 20, unit: 'days' } },
        actions: ['Refuse the voucher if you want cash back. Accepting one ends your refund right.', 'Keep the cancellation email or screenshot showing the change.'],
        afterClose: 'File a complaint at transportation.gov/airconsumer and keep every message from the airline.',
        sources: [
          {
            cite: '14 CFR 260.2',
            title: 'DOT refund rule, definition of prompt refund',
            url: ECFR_260,
            quote:
              'within 20 calendar days after the earliest date the refund was requested as set forth in § 260.6(a)(2) for cash, check, debit card, or other forms of purchases.',
          },
        ],
      },
    ],
    alsoKnow: [
      'A change counts as significant if you’d leave 3 or more hours earlier or arrive 3 or more hours later than planned (6 hours for international trips), or if the airport, number of connections or class of service changes.',
      'If you accepted a voucher or travel credit instead, it must stay valid for at least 5 years.',
    ],
    resources: [{ name: 'US Department of Transportation', detail: 'Airline consumer complaints', url: 'https://www.transportation.gov/airconsumer' }],
    related: ['credit-card'],
  },
];
