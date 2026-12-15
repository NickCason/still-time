import type { Situation } from '../engine/types';

// Health situations are published only after every number is checked against
// a primary source (AHA/ASA, IADT, burn associations, Poison Control, CDC).
// Unverified drafts live in an untracked body.drafts.ts that only the local dev server loads.

const AHA_2026 = 'https://doi.org/10.1161/STR.0000000000000513';
const CDC_STROKE = 'https://www.cdc.gov/stroke/signs-symptoms/index.html';
const EAU_SCROTUM = 'https://uroweb.org/guidelines/paediatric-urology/chapter/acute-scrotum';
const AAFP_SCROTUM = 'https://www.aafp.org/pubs/afp/issues/2013/1215/p835.html';
const IADT_AVULSION = 'https://www.aapd.org/media/policies_guidelines/e_avulsion.pdf';
const BBA_FIRST_AID = 'https://www.britishburnassociation.org/wp-content/uploads/2017/06/BBA-First-Aid-Guideline-24.7.18.pdf';
const ANZBA_FIRST_AID = 'https://www.anzba.org/public/259/files/ANZBA_burns_first_aid_SC_new_v4.pdf';
const NATA_EHS = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4639891/';
const KSI_EHS = 'https://koreystringer.institute.uconn.edu/heat-stroke/';
const POISON_BATTERY = 'https://www.poison.org/battery/guideline';
const MEDLINE_AMPUTATION = 'https://medlineplus.gov/ency/article/000006.htm';
const AAOS_FINGERTIP = 'https://www.orthoinfo.org/en/diseases--conditions/fingertip-injuries-and-amputations';

export const body: Situation[] = [
  {
    id: 'stroke',
    title: 'Signs of a stroke',
    summary: 'Sudden loss of balance, trouble seeing, a drooping face, a weak arm, or slurred or strange speech.',
    category: 'body',
    emergency: { text: 'Call 911 now. Note when the person was last seen normal. Don’t drive them yourself.', call: '911' },
    keywords: ['stroke', 'face drooping', 'arm weakness', 'slurred speech', 'be fast', 'fast', 'tia', 'mini stroke', 'balance', 'vision loss'],
    scope: 'the American Heart Association / American Stroke Association 2026 guideline and the CDC',
    checked: 'December 2026',
    questions: [
      {
        id: 'lkw',
        kind: 'datetime',
        label: 'When was the person last seen normal?',
        help: 'If they woke up with symptoms, use the time they went to sleep. That’s when doctors start the clock.',
        quick: ['now', '1h', '3h'],
        defaultValue: 'now',
      },
    ],
    clocks: [
      {
        id: 'call',
        title: 'Call 911',
        whose: 'you',
        urgency: 'emergency',
        openFrom: 'lkw',
        stakes: 'Every minute counts. An ambulance crew can warn the hospital and take the person to the right stroke center.',
        actions: [
          'Call 911. Say “I think this is a stroke” and when the person was last seen normal.',
          'Don’t drive them yourself, and don’t give food, drink or medicine.',
          'Even if the symptoms fade, call. A stroke that seems to pass is still an emergency.',
        ],
        afterClose: 'Call 911 now, whatever the time. Treatment and care still matter a great deal.',
        sources: [
          { cite: 'CDC', title: 'Signs and symptoms of stroke', url: CDC_STROKE, quote: 'Do not drive to the hospital or let someone else drive you.' },
          { cite: 'CDC', title: 'Signs and symptoms of stroke', url: CDC_STROKE, quote: 'Note the time when any symptoms first appear.' },
        ],
      },
      {
        id: 'clot-buster',
        title: 'Clot-busting medicine window',
        info: true,
        whose: 'you',
        urgency: 'emergency',
        stakes:
          'For a stroke caused by a clot, a clot-dissolving drug (tenecteplase or alteplase) can be given up to 4.5 hours after the person was last seen normal. Some people can still get it later, up to 9 or even 24 hours, if special brain scans show it’s safe.',
        window: { from: 'lkw', span: { amount: 4.5, unit: 'hours' } },
        actions: ['Tell the ambulance crew and the hospital exactly when the person was last seen normal.'],
        afterClose: 'Go anyway. Selected people can be treated much later, and clot removal can be done up to 24 hours (next clock).',
        sources: [
          {
            cite: 'AHA/ASA 2026 guideline',
            title: '2026 Guideline for the Early Management of Patients With Acute Ischemic Stroke',
            url: AHA_2026,
            quote: 'In adult patients with AIS presenting within 4.5 hours of symptom onset or last known well and eligible for IVT, tenecteplase ... or alteplase ... is recommended',
          },
          {
            cite: 'AHA/ASA 2026 guideline',
            title: '2026 Guideline for the Early Management of Patients With Acute Ischemic Stroke',
            url: AHA_2026,
            quote: '(a) awake with stroke symptoms within 9 hours from the midpoint of sleep or (b) are 4.5–9 hours from last known well, IV thrombolysis may be reasonable',
          },
        ],
        notes: ['The CDC’s public page still says treatments work best within 3 hours. The newer AHA/ASA guideline uses 4.5 hours.'],
      },
      {
        id: 'thrombectomy',
        title: 'Clot-removal procedure window',
        info: true,
        whose: 'you',
        urgency: 'emergency',
        stakes:
          'For a large blocked artery, doctors can pull the clot out through a catheter. This is recommended up to 6 hours after last seen normal, and up to 24 hours for carefully selected patients.',
        window: { from: 'lkw', span: { amount: 24, unit: 'hours' } },
        ideal: { span: { amount: 6, unit: 'hours' }, label: 'the widest window is the first 6 hours' },
        actions: ['Going by ambulance means the crew can take the person straight to a hospital that does this.'],
        afterClose: 'Hospital stroke care and rehabilitation still make a big difference. Stay with the team.',
        sources: [
          {
            cite: 'AHA/ASA 2026 guideline',
            title: '2026 Guideline for the Early Management of Patients With Acute Ischemic Stroke',
            url: AHA_2026,
            quote: 'presenting between 6 and 24 hours from onset of symptoms, with NIHSS score ≥6, prestroke mRS score 0 to 1 and ASPECTS ≥6, EVT is recommended',
          },
        ],
      },
    ],
    alsoKnow: ['B.E. F.A.S.T.: Balance, Eyes, Face, Arm, Speech, Time to call 911.', 'Hospitals aim to scan the brain within 25 minutes of arrival, so arriving by ambulance saves time.'],
    resources: [{ name: 'Emergency', detail: 'Call 911 for any sign of stroke', phone: '911' }],
  },
  {
    id: 'testicle',
    title: 'Sudden pain in a testicle',
    summary: 'Sudden, severe pain or swelling in the scrotum, sometimes with nausea. It can be torsion, which cuts off the blood supply.',
    category: 'body',
    emergency: { text: 'Go to an emergency room now, even if the pain eases. Don’t wait to see if it goes away.' },
    keywords: ['testicle pain', 'testicular torsion', 'scrotum pain', 'twisted testicle', 'groin pain', 'balls hurt'],
    scope: 'the European Association of Urology guideline and a review in American Family Physician',
    checked: 'December 2026',
    questions: [{ id: 'onset', kind: 'datetime', label: 'When did the pain start?', quick: ['now', '1h', '3h'], defaultValue: 'now' }],
    clocks: [
      {
        id: 'surgery',
        title: 'Get to an emergency room',
        whose: 'you',
        urgency: 'emergency',
        stakes:
          'If the testicle has twisted, surgery within about 6 hours of the pain starting saves it 90 to 100% of the time. The chances drop quickly after that.',
        window: { from: 'onset', span: { amount: 6, unit: 'hours' } },
        ideal: { span: { amount: 4, unit: 'hours' }, label: 'ideally within 4 to 6 hours' },
        actions: [
          'Go to the nearest emergency room now (not urgent care), or call 911.',
          'Don’t eat or drink in case surgery is needed.',
          'Boys and teens get torsion too: tell a parent right away. Embarrassment shouldn’t cost a testicle.',
        ],
        afterClose: 'Go anyway, right now. Surgery is still needed after the window, and other causes of this pain need treatment too.',
        sources: [
          {
            cite: 'AAFP review, 2013',
            title: 'Evaluation of the Acute Scrotum (American Family Physician)',
            url: AAFP_SCROTUM,
            quote: 'Reported testicular salvage rates are 90% to 100% if surgical exploration is performed within six hours of symptom onset',
          },
          { cite: 'EAU guidelines 2026', title: 'EAU Paediatric Urology: Acute Scrotum', url: EAU_SCROTUM, quote: 'Ideally within 4-6 hours after the onset of symptoms.' },
          {
            cite: 'EAU guidelines 2026',
            title: 'EAU Paediatric Urology: Acute Scrotum',
            url: EAU_SCROTUM,
            quote: 'Urgent surgical exploration is mandatory in all cases of testicular torsion within 24 hours of symptom onset.',
          },
        ],
      },
    ],
    resources: [{ name: 'Emergency', detail: 'Call 911 if you can’t get to an emergency room quickly', phone: '911' }],
  },
  {
    id: 'tooth',
    title: 'An adult tooth was knocked out',
    summary: 'A permanent tooth came out whole. It can often be saved if it goes back in fast.',
    category: 'body',
    emergency: { text: 'Act now. The first minutes decide whether the tooth can be saved.' },
    keywords: ['tooth knocked out', 'knocked out tooth', 'avulsed tooth', 'lost tooth', 'dental emergency', 'tooth fell out'],
    scope: 'the International Association of Dental Traumatology 2020 guidelines',
    checked: 'December 2026',
    questions: [
      { id: 'out', kind: 'datetime', label: 'When did it come out?', quick: ['now', '1h'], defaultValue: 'now' },
      { id: 'baby', kind: 'yesno', label: 'Is it a baby tooth?', help: 'Children usually lose their last baby teeth between about 10 and 12.', defaultValue: false },
    ],
    clocks: [
      {
        id: 'replant',
        title: 'Get the tooth back in',
        whose: 'you',
        urgency: 'emergency',
        appliesIf: { baby: false },
        stakes:
          'The cells that reattach a tooth die as it dries. Back in the socket within about 15 minutes, they’re most likely alive. After 30 minutes out of the mouth and dry, most are dead, and after 60 minutes, likely all of them.',
        window: { from: 'out', span: { amount: 60, unit: 'minutes' } },
        ideal: { span: { amount: 15, unit: 'minutes' }, label: 'within about 15 minutes is best' },
        actions: [
          'Pick it up by the crown (the white part). Never touch the root.',
          'If it’s dirty, rinse it briefly in milk, saline or the person’s saliva, then push it back into the socket and bite on a cloth to hold it.',
          'If you can’t put it back, keep it wet in milk (best), saliva or saline, never dry and not in water, and see a dentist or emergency room immediately.',
        ],
        afterClose:
          'Put it back anyway and see a dentist now: the guideline says replanting an adult tooth is almost always the right decision, even after 60 minutes.',
        sources: [
          { cite: 'IADT 2020', title: 'IADT guidelines: avulsion of permanent teeth (reproduced by AAPD)', url: IADT_AVULSION, quote: 'After an extra-alveolar dry time of 30 minutes, most PDL cells are non-viable.' },
          {
            cite: 'IADT 2020',
            title: 'IADT guidelines: avulsion of permanent teeth (reproduced by AAPD)',
            url: IADT_AVULSION,
            quote: 'the decision to replant a permanent tooth is almost always the correct decision even if the extra-oral dry time is more than 60 minutes',
          },
        ],
      },
      {
        id: 'baby-tooth',
        title: 'See a dentist (don’t put it back)',
        whose: 'you',
        urgency: 'standard',
        appliesIf: { baby: true },
        openFrom: 'out',
        stakes: 'Baby teeth should not be put back in: it can harm the adult tooth growing underneath. A dentist should still check for other injuries.',
        actions: ['Stop any bleeding with gentle pressure on a clean cloth, and call your dentist.'],
        afterClose: 'Call the dentist to check for other injuries.',
        sources: [{ cite: 'IADT 2020', title: 'IADT guidelines (reproduced by AAPD)', url: IADT_AVULSION, quote: 'primary teeth should not be replanted' }],
      },
    ],
  },
  {
    id: 'burn',
    title: 'A burn or a chemical splash',
    summary: 'A burn from heat, a scald or a flame, or a chemical splashed on the skin or in the eyes.',
    category: 'body',
    keywords: ['burn', 'scald', 'burned hand', 'hot water burn', 'chemical splash', 'chemical in eye', 'bleach in eye', 'grease burn'],
    scope: 'British Burn Association and Australian and New Zealand Burn Association first-aid guidance',
    checked: 'December 2026',
    questions: [
      {
        id: 'kind',
        kind: 'choice',
        label: 'What kind?',
        choices: [
          { value: 'heat', label: 'Heat, scald or flame' },
          { value: 'chemical', label: 'A chemical on the skin or in the eyes' },
        ],
        defaultValue: 'heat',
      },
      { id: 'when', kind: 'datetime', label: 'When did it happen?', quick: ['now', '1h', '3h'], defaultValue: 'now' },
    ],
    clocks: [
      {
        id: 'cool',
        title: 'Cool it under running water',
        whose: 'you',
        urgency: 'urgent',
        appliesIf: { kind: 'heat' },
        stakes:
          'Cool the burn under cool running tap water for 20 minutes. Burn first-aid guidance says this still helps when it’s started up to 3 hours after the burn, so it isn’t too late to start.',
        window: { from: 'when', span: { amount: 3, unit: 'hours' } },
        actions: [
          'Cool, not icy, running water for 20 minutes. Take off rings and clothing near the burn unless they’re stuck.',
          'No ice, butter, oil or creams. Keep the rest of the person warm, especially a child.',
          'Cover loosely with cling film or a clean non-fluffy cloth.',
          'Get urgent care for a burn bigger than the person’s hand, a deep burn, or a burn on the face, hands, feet or genitals.',
        ],
        afterClose: 'Cooling is no longer expected to help the wound. Cover it loosely and get care if it’s large, deep or on the face, hands, feet or genitals.',
        sources: [
          { cite: 'British Burn Association', title: 'First aid clinical practice guidelines', url: BBA_FIRST_AID, quote: 'Cool the burn immediately with cool running tap water for 20 minutes and within 3 hours of injury' },
          { cite: 'ANZBA', title: 'Burns first aid (Australian and New Zealand Burn Association)', url: ANZBA_FIRST_AID, quote: 'Apply cool running water for 20 minutes' },
        ],
        notes: ['US groups give shorter minimums (the American Burn Association says at least 5 minutes). The burn associations above recommend the full 20.'],
      },
      {
        id: 'rinse',
        title: 'Rinse the chemical off',
        whose: 'you',
        urgency: 'urgent',
        appliesIf: { kind: 'chemical' },
        openFrom: 'when',
        stakes:
          'Rinse with lots of running water for at least 20 minutes. Burn guidance says to start even if time has passed. Brush off dry powder first, and take off contaminated clothing and contact lenses.',
        actions: [
          'Rinse skin or eyes under running water for at least 20 minutes. For eyes, hold the lids open.',
          'Call Poison Control at 1-800-222-1222, or 911 if the person is struggling.',
          'Always get an eye exposure checked by a doctor.',
        ],
        afterClose: 'Rinse now anyway, then get care.',
        sources: [
          {
            cite: 'British Burn Association',
            title: 'First aid clinical practice guidelines',
            url: BBA_FIRST_AID,
            quote: 'Commence urgent irrigation of skin/eyes with ... room-temperature running water for at least 20 minutes.',
          },
          { cite: 'British Burn Association', title: 'First aid clinical practice guidelines', url: BBA_FIRST_AID, quote: 'Do not delay immediate irrigation ... regardless of delay in presentation.' },
        ],
      },
    ],
    resources: [{ name: 'Poison Control', detail: 'Free, 24/7, for chemical exposures', phone: '1-800-222-1222', url: 'https://www.poison.org/' }],
  },
  {
    id: 'heat-stroke',
    title: 'Someone collapsed or is confused after exertion in the heat',
    summary: 'During hard exercise or work in heat, a person collapses, acts confused or behaves strangely. It may be exertional heat stroke.',
    category: 'body',
    emergency: { text: 'Start cooling now, then call 911. Cool first, transport second.', call: '911' },
    keywords: ['heat stroke', 'heatstroke', 'collapsed in heat', 'overheated', 'football practice collapse', 'heat exhaustion', 'confused in heat'],
    scope: 'the National Athletic Trainers’ Association position statement and the Korey Stringer Institute',
    checked: 'December 2026',
    questions: [{ id: 'collapse', kind: 'datetime', label: 'When did they collapse or become confused?', quick: ['now', '1h'], defaultValue: 'now' }],
    clocks: [
      {
        id: 'cool',
        title: 'Cool their whole body',
        whose: 'you',
        urgency: 'emergency',
        stakes:
          'Get their body temperature below about 102°F (38.9°C) within 30 minutes of collapse. When cold-water immersion started within 30 minutes, no one died in the studies the guideline cites.',
        window: { from: 'collapse', span: { amount: 30, unit: 'minutes' } },
        ideal: { span: { amount: 10, unit: 'minutes' }, label: 'start within 10 minutes if you can' },
        actions: [
          'Put them in a tub or tarp of ice water up to the neck and stir the water. Add ice as it melts.',
          'No tub? Douse them with cold water and keep rotating ice-cold wet towels over the whole body.',
          'Once cooling is under way, call 911. Keep cooling until help arrives.',
        ],
        afterClose: 'Keep cooling. Every minute of very high body temperature adds damage, so don’t stop to transport unless you can’t cool them where they are.',
        sources: [
          { cite: 'NATA position statement', title: 'Exertional heat illnesses (Journal of Athletic Training, 2015)', url: NATA_EHS, quote: 'the goal is to lower core body temperature to less than 38.9°C (102°F) within 30 minutes of collapse' },
          { cite: 'NATA position statement', title: 'Exertional heat illnesses (Journal of Athletic Training, 2015)', url: NATA_EHS, quote: 'Timely (less than 30 minutes from the time of collapse) CWI therapy was associated with a 0% fatality rate' },
          { cite: 'Korey Stringer Institute', title: 'Exertional heat stroke', url: KSI_EHS, quote: 'After cooling has been initiated, activate emergency medical system by calling 911.' },
        ],
      },
    ],
    resources: [{ name: 'Emergency', phone: '911' }],
  },
  {
    id: 'button-battery',
    title: 'A child swallowed a button battery',
    summary: 'A coin-sized lithium battery (from a remote, key fob, watch or toy) was swallowed, or might have been.',
    category: 'body',
    emergency: { text: 'Go to the emergency room now. Call the National Battery Ingestion Hotline on the way: 1-800-498-8666.', call: '1-800-498-8666' },
    keywords: ['button battery', 'swallowed battery', 'coin battery', 'lithium battery swallowed', 'child swallowed', 'ate a battery'],
    scope: 'the National Capital Poison Center’s button battery guideline',
    checked: 'December 2026',
    questions: [
      { id: 'swallowed', kind: 'datetime', label: 'When was it swallowed (or might have been)?', quick: ['now', '1h', '3h'], defaultValue: 'now' },
      { id: 'over1', kind: 'yesno', label: 'Is the child at least 1 year old?', help: 'Honey isn’t safe for babies under 1.', defaultValue: true },
    ],
    clocks: [
      {
        id: 'honey',
        title: 'Give honey on the way to the ER',
        whose: 'you',
        urgency: 'emergency',
        appliesIf: { over1: true },
        stakes:
          'A battery stuck in the throat can burn through tissue in as little as 2 hours. Honey can slow the damage: 2 teaspoons (10 mL) every 10 minutes, up to 6 doses, if it was swallowed within the last 12 hours.',
        window: { from: 'swallowed', span: { amount: 12, unit: 'hours' } },
        actions: ['Head to the ER now. Give the honey on the way; don’t wait at home to give it.', 'Don’t make the child vomit, and give nothing else to eat or drink until an X-ray.'],
        afterClose: 'After 12 hours, don’t give honey. Still go to the emergency room now: an X-ray is needed.',
        sources: [
          { cite: 'Poison Control guideline', title: 'Button battery ingestion triage and treatment guideline', url: POISON_BATTERY, quote: 'Give 10 mL (2 teaspoons) of honey by mouth every 10 minutes for up to 6 doses.' },
          { cite: 'Poison Control guideline', title: 'Button battery ingestion triage and treatment guideline', url: POISON_BATTERY, quote: 'The battery was swallowed within the prior 12 hours' },
          {
            cite: 'Poison Control guideline',
            title: 'Button battery ingestion triage and treatment guideline',
            url: POISON_BATTERY,
            quote: 'The child is 12 months of age or older (because honey is not safe in children younger than one year);',
          },
          { cite: 'Poison Control guideline', title: 'Button battery ingestion triage and treatment guideline', url: POISON_BATTERY, quote: 'Batteries lodged in the esophagus may cause serious burns in as little as 2 hours.' },
        ],
      },
      {
        id: 'er',
        title: 'Get to the emergency room',
        whose: 'you',
        urgency: 'emergency',
        openFrom: 'swallowed',
        stakes: 'Only an X-ray can show where the battery is. Burns can start within 2 hours, so go now, even if the child seems fine.',
        actions: ['Bring the battery packaging or the device it came from if you can.'],
        afterClose: 'Go now, whatever the time.',
        sources: [{ cite: 'Poison Control guideline', title: 'Button battery ingestion triage and treatment guideline', url: POISON_BATTERY, quote: 'Batteries lodged in the esophagus may cause serious burns in as little as 2 hours.' }],
      },
    ],
    resources: [
      { name: 'National Battery Ingestion Hotline', phone: '1-800-498-8666' },
      { name: 'Poison Help', detail: 'Free, 24/7', phone: '1-800-222-1222' },
    ],
  },
  {
    id: 'amputation',
    title: 'A finger, toe or other body part was cut off',
    summary: 'An injury fully severed a part. It can sometimes be reattached if it’s kept cool and brought along.',
    category: 'body',
    emergency: { text: 'Call 911. Press firmly on the wound to stop the bleeding. Bring the part with you.', call: '911' },
    keywords: ['amputation', 'finger cut off', 'severed finger', 'toe cut off', 'reattach finger'],
    scope: 'MedlinePlus (US National Library of Medicine) and the American Academy of Orthopaedic Surgeons',
    checked: 'December 2026',
    questions: [{ id: 'when', kind: 'datetime', label: 'When did it happen?', quick: ['now', '1h'], defaultValue: 'now' }],
    clocks: [
      {
        id: 'cool-part',
        title: 'Cool the part, correctly',
        whose: 'you',
        urgency: 'emergency',
        stakes: 'A cooled part lasts much longer than an uncooled one. Without cooling, it’s only good for reattachment for about 4 to 6 hours. Never let it touch ice directly.',
        window: { from: 'when', span: { amount: 4, unit: 'hours' } },
        actions: [
          'Wrap the part in clean, damp gauze or cloth and seal it in a plastic bag.',
          'Put the bag in ice water or on ice. The part must not touch the ice, and never use dry ice.',
          'Bring it to the hospital with the person.',
        ],
        afterClose: 'Bring the part anyway, cooled the right way. Surgeons decide what’s possible, and bleeding control comes first.',
        sources: [
          { cite: 'MedlinePlus', title: 'Amputation, traumatic', url: MEDLINE_AMPUTATION, quote: 'Without cooling, the severed part is only good for reattachment for about 4 to 6 hours.' },
          { cite: 'MedlinePlus', title: 'Amputation, traumatic', url: MEDLINE_AMPUTATION, quote: 'Do not use dry ice as this will cause frostbite and injury to the part.' },
          { cite: 'AAOS OrthoInfo', title: 'Fingertip injuries and amputations', url: AAOS_FINGERTIP, quote: 'Do not allow the amputated part to be in direct contact with ice. You could damage it further.' },
        ],
        notes: ['Time limits for a properly cooled part differ between medical reviews, so we show only the uncooled figure. Don’t delay because of it.'],
      },
    ],
    resources: [{ name: 'Emergency', phone: '911' }],
  },
];
