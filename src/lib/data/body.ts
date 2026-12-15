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

const MMWR_NPEP_2025 = 'https://www.cdc.gov/mmwr/volumes/74/rr/rr7401a1.htm';
const USPHS_OPEP_2025 =
  'https://www.cambridge.org/core/journals/infection-control-and-hospital-epidemiology/article/2025-us-public-health-service-guidelines-for-the-management-of-occupational-exposures-to-human-immunodeficiency-virus-and-recommendations-for-postexposure-prophylaxis-in-healthcare-settings/A410E90C8C13C8B9FB417C7F42051D2A';
const MMWR_HBV_2018 = 'https://www.cdc.gov/mmwr/volumes/67/rr/rr6701a1.htm';
const MMWR_HCV_2020 = 'https://www.cdc.gov/mmwr/volumes/69/rr/rr6906a1.htm';
const CDC_SPR_EC = 'https://www.cdc.gov/contraception/hcp/usspr/emergency-contraception.html';
const ELLA_LABEL = 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=2bf93d23-cddd-4613-9066-5b5fa090404b';
const PLANB_LABEL = 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=6ce6b40e-14ac-47bd-a648-ddf9e452e559';
const FDA_PLANB = 'https://www.fda.gov/drugs/postmarket-drug-safety-information-patients-and-providers/plan-b-one-step-15-mg-levonorgestrel-information';
const DOJ_PROTOCOL = 'https://www.justice.gov/ovw/media/1367191/dl';
const CDC_STI_SA = 'https://www.cdc.gov/std/treatment-guidelines/sexual-assault-adults.htm';
const WHO_RABIES = 'https://www.who.int/news-room/fact-sheets/detail/rabies';
const CDC_HAN_533 = 'https://www.cdc.gov/han/php/notices/han00533.html';
const ACIP_RABIES_2008 = 'https://www.cdc.gov/mmwr/preview/mmwrhtml/rr5703a1.htm';
const CDC_RABIES_PEP = 'https://www.cdc.gov/rabies/hcp/clinical-care/post-exposure-prophylaxis.html';
const CDC_RABIES_DX = 'https://www.cdc.gov/rabies/hcp/diagnosis/index.html';
const MMWR_BAT_2026 = 'https://www.cdc.gov/mmwr/volumes/75/wr/mm7502a4.htm';
const CDC_TETANUS = 'https://www.cdc.gov/tetanus/hcp/clinical-guidance/index.html';
const CDC_TICK_HANDOUT = 'https://www.cdc.gov/lyme/media/pdfs/Caring-for-Patients-after-a-Tick-Bite.pdf';
const CDC_MEASLES_VAX = 'https://www.cdc.gov/measles/hcp/vaccine-considerations/index.html';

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
  {
    id: 'hiv-exposure',
    title: 'You might have been exposed to HIV',
    summary: 'Sex without a condom (or the condom broke) with someone whose HIV status you don’t know, shared needles, or a needle-stick.',
    category: 'body',
    sensitive: true,
    keywords: ['condom broke', 'unprotected sex', 'hiv exposure', 'pep', 'post exposure prophylaxis', 'needle stick', 'needlestick', 'shared needles', 'hepatitis exposure'],
    scope: 'CDC guidelines (2025 HIV post-exposure prophylaxis; hepatitis B and C)',
    checked: 'December 2026',
    questions: [
      { id: 'exposure', kind: 'datetime', label: 'When did it happen?', quick: ['now', '3h', 'yesterday', '2d'] },
      {
        id: 'route',
        kind: 'choice',
        label: 'How?',
        choices: [
          { value: 'sex', label: 'Sex' },
          { value: 'needle', label: 'Shared needles or other injection equipment' },
          { value: 'stick', label: 'A needle-stick or cut (at work, or a needle I found)' },
        ],
        defaultValue: 'sex',
      },
    ],
    clocks: [
      {
        id: 'pep',
        title: 'Start HIV PEP',
        whose: 'you',
        urgency: 'emergency',
        stakes:
          'PEP is a 28-day course of HIV medicine that can stop the virus from taking hold. It has to start within 72 hours of the exposure, ideally within 24, and the sooner the better.',
        window: { from: 'exposure', span: { amount: 72, unit: 'hours' } },
        ideal: { span: { amount: 24, unit: 'hours' }, label: 'ideally within 24 hours' },
        actions: [
          'Go to an emergency room, urgent care or sexual health clinic now and say: “I need PEP.” Don’t wait for test results; the first dose shouldn’t be delayed.',
          'If you were stuck by a needle at work, report it to occupational or employee health right away too.',
          'Ask about hepatitis B protection and testing at the same visit.',
        ],
        afterClose:
          'Starting PEP after 72 hours isn’t recommended. Get an HIV test now and the follow-up tests your clinician schedules, and ask about PrEP to protect yourself from now on.',
        sources: [
          { cite: 'CDC nPEP guidelines, 2025', title: 'MMWR Recommendations and Reports 74(1): HIV postexposure prophylaxis', url: MMWR_NPEP_2025, quote: 'as soon as possible, and ideally within 24 hours, but no later than 72 hours after exposure.' },
          { cite: 'CDC nPEP guidelines, 2025', title: 'MMWR Recommendations and Reports 74(1): HIV postexposure prophylaxis', url: MMWR_NPEP_2025, quote: 'Evidence is insufficient to recommend nPEP initiation later than 72 hours postexposure.' },
          { cite: 'USPHS occupational PEP guidelines, 2025', title: 'Management of occupational exposures to HIV (2025)', url: USPHS_OPEP_2025, quote: 'Initiate PEP as soon as possible, up to 72 hours following the occupational exposure to HIV.' },
        ],
      },
      {
        id: 'hepb-blood',
        title: 'Get hepatitis B protection',
        whose: 'you',
        urgency: 'urgent',
        appliesIf: { route: ['needle', 'stick'] },
        stakes:
          'If you aren’t fully vaccinated against hepatitis B, a vaccine dose (and sometimes an antibody shot, HBIG) can prevent infection. It works best within 24 hours. After a needle exposure, the useful window is unlikely to be longer than 7 days.',
        window: { from: 'exposure', span: { amount: 7, unit: 'days' } },
        ideal: { span: { amount: 24, unit: 'hours' }, label: 'preferably within 24 hours' },
        actions: ['Ask for hepatitis B protection at the same visit as PEP, and bring your vaccination records if you have them.'],
        afterClose: 'Get tested, and start the vaccine series anyway: it protects you from future exposures.',
        sources: [
          { cite: 'CDC, MMWR 2018', title: 'Prevention of hepatitis B virus infection in the United States', url: MMWR_HBV_2018, quote: 'should receive both HBIG and HepB vaccine as soon as possible after exposure (preferably within 24 hours)' },
          { cite: 'CDC, MMWR 2018', title: 'Prevention of hepatitis B virus infection in the United States', url: MMWR_HBV_2018, quote: 'the interval is unlikely to exceed 7 days for percutaneous exposure and 14 days for sexual exposures.' },
        ],
      },
      {
        id: 'hepb-sex',
        title: 'Get hepatitis B protection',
        whose: 'you',
        urgency: 'urgent',
        appliesIf: { route: 'sex' },
        stakes:
          'If you aren’t fully vaccinated against hepatitis B, a vaccine dose (and sometimes an antibody shot, HBIG) can prevent infection. It works best within 24 hours. After sex, the useful window is unlikely to be longer than 14 days.',
        window: { from: 'exposure', span: { amount: 14, unit: 'days' } },
        ideal: { span: { amount: 24, unit: 'hours' }, label: 'preferably within 24 hours' },
        actions: ['Ask for hepatitis B protection at the same visit as PEP, and bring your vaccination records if you have them.'],
        afterClose: 'Get tested, and start the vaccine series anyway: it protects you from future exposures.',
        sources: [
          { cite: 'CDC, MMWR 2018', title: 'Prevention of hepatitis B virus infection in the United States', url: MMWR_HBV_2018, quote: 'should receive both HBIG and HepB vaccine as soon as possible after exposure (preferably within 24 hours)' },
          { cite: 'CDC, MMWR 2018', title: 'Prevention of hepatitis B virus infection in the United States', url: MMWR_HBV_2018, quote: 'the interval is unlikely to exceed 7 days for percutaneous exposure and 14 days for sexual exposures.' },
        ],
      },
    ],
    alsoKnow: [
      'There is no medicine to prevent hepatitis C after an exposure. Ask for testing now and again a few weeks later; if it’s found, it can be cured.',
      'PEP is an emergency medicine, not a regular prescription: emergency rooms can start it at any hour.',
    ],
    resources: [
      { name: 'HIV.gov services locator', detail: 'Find HIV testing and PEP near you', url: 'https://locator.hiv.gov/' },
      { name: 'Emergency room', detail: 'Can start PEP at any hour' },
    ],
    related: ['pregnancy-risk', 'sexual-assault'],
  },
  {
    id: 'pregnancy-risk',
    title: 'Condom broke, or sex without birth control',
    summary: 'You might get pregnant and don’t want to. Emergency contraception works best the sooner you use it.',
    category: 'body',
    sensitive: true,
    keywords: ['condom broke', 'emergency contraception', 'morning after pill', 'plan b', 'ella', 'missed pill', 'unprotected sex', 'iud', 'pregnancy scare'],
    scope: 'CDC contraception guidance (2024) and FDA-approved labels',
    checked: 'December 2026',
    questions: [{ id: 'sex', kind: 'datetime', label: 'When did you have sex?', help: 'If it happened more than once, use the first time.', quick: ['now', '3h', 'yesterday', '2d'] }],
    clocks: [
      {
        id: 'lng',
        title: 'Take levonorgestrel (Plan B)',
        whose: 'you',
        urgency: 'urgent',
        stakes:
          'The levonorgestrel pill (Plan B One-Step and generics) is sold without a prescription and with no age limit. Its label says to take it within 72 hours, and the sooner the better.',
        window: { from: 'sex', span: { amount: 72, unit: 'hours' } },
        actions: ['Buy it at a pharmacy or store (it’s often on the shelf) and take it as soon as you can.'],
        afterClose: 'Ulipristal (ella) or a copper IUD work better from day 3 to day 5. See the clocks below.',
        sources: [
          { cite: 'FDA label, Plan B One-Step', title: 'Plan B One-Step (DailyMed)', url: PLANB_LABEL, quote: 'take as soon as possible within 72 hours (3 days) after unprotected sex. The sooner you take it the better it will work.' },
          { cite: 'FDA', title: 'Plan B One-Step information', url: FDA_PLANB, quote: 'On June 20, 2013, FDA approved PBOS for nonprescription use without age restrictions.' },
          { cite: 'CDC U.S. SPR 2024', title: 'Emergency contraception', url: CDC_SPR_EC, quote: 'pregnancy rates were low when administered within 4 days after unprotected sexual intercourse but increased at 4–5 days' },
        ],
      },
      {
        id: 'ella',
        title: 'Take ulipristal (ella)',
        whose: 'you',
        urgency: 'urgent',
        stakes: 'Ulipristal (ella) works up to 120 hours (5 days) after sex, and better than levonorgestrel on days 3 to 5. It needs a prescription, which telehealth services and some pharmacists can provide quickly.',
        window: { from: 'sex', span: { amount: 120, unit: 'hours' } },
        actions: ['Ask a pharmacist, your clinic or an online prescriber for ella today.'],
        afterClose: 'If your period is more than a week late, take a pregnancy test and talk to a clinician about your options.',
        sources: [
          { cite: 'FDA label, ella', title: 'ella (DailyMed)', url: ELLA_LABEL, quote: 'Take one tablet of ella orally as soon as possible within 120 hours (5 days) after unprotected intercourse' },
          { cite: 'CDC U.S. SPR 2024', title: 'Emergency contraception', url: CDC_SPR_EC, quote: 'UPA has been observed to be more effective than the LNG formulation 3–5 days after unprotected sexual intercourse.' },
        ],
      },
      {
        id: 'iud',
        title: 'Get a copper IUD put in',
        whose: 'you',
        urgency: 'urgent',
        stakes: 'A copper IUD placed within 5 days of sex is highly effective emergency contraception, and it keeps preventing pregnancy for years.',
        window: { from: 'sex', span: { amount: 5, unit: 'days' }, closesAt: 'exact' },
        actions: ['Call a family planning clinic or your doctor and say you need a copper IUD for emergency contraception.'],
        afterClose: 'If your period is more than a week late, take a pregnancy test and talk to a clinician about your options.',
        sources: [
          { cite: 'CDC U.S. SPR 2024', title: 'Emergency contraception', url: CDC_SPR_EC, quote: 'The Cu-IUD may be placed within 5 days of the first act of unprotected sexual intercourse as emergency contraception.' },
        ],
      },
    ],
    alsoKnow: ['Emergency contraception prevents a pregnancy from starting. It doesn’t end one.', 'If there was also a risk of HIV, see “You might have been exposed to HIV”: that window is 72 hours.'],
    resources: [{ name: 'Bedsider (Power to Decide)', detail: 'Where to get emergency contraception', url: 'https://www.bedsider.org/' }],
    related: ['hiv-exposure'],
  },
  {
    id: 'sexual-assault',
    title: 'You were sexually assaulted',
    summary: 'What happened is not your fault. Some care only works within days, and you can get it without reporting to police.',
    category: 'body',
    sensitive: true,
    keywords: ['rape', 'sexual assault', 'assaulted', 'raped', 'forensic exam', 'rape kit', 'sane exam', 'drugged'],
    scope: 'the US Department of Justice national exam protocol (2024) and CDC guidelines',
    checked: 'December 2026',
    questions: [{ id: 'when', kind: 'datetime', label: 'When did it happen?', help: 'Your best guess is fine.', quick: ['now', '3h', 'yesterday', '2d'] }],
    clocks: [
      {
        id: 'pep',
        title: 'Ask about HIV PEP',
        whose: 'you',
        urgency: 'emergency',
        stakes: 'Medicine that prevents HIV after an exposure (PEP) must start within 72 hours, and works best the sooner it starts.',
        window: { from: 'when', span: { amount: 72, unit: 'hours' } },
        actions: ['Go to an emergency room, or call the hotline below to find a hospital with a trained examiner. Ask about PEP, emergency contraception and medicine for infections.'],
        afterClose: 'You can still get tested and treated for infections, and get care and support. It is never too late to get help.',
        sources: [{ cite: 'CDC STI treatment guidelines', title: 'Sexual assault and abuse: adults and adolescents', url: CDC_STI_SA, quote: 'as soon as possible after and <72 hours after the assault' }],
      },
      {
        id: 'ec',
        title: 'Emergency contraception',
        whose: 'you',
        urgency: 'urgent',
        stakes: 'If pregnancy is possible, emergency contraception is offered within 120 hours (5 days), and works best as soon as possible.',
        window: { from: 'when', span: { amount: 120, unit: 'hours' } },
        actions: ['Ask for it at the hospital, or get levonorgestrel (Plan B) at a pharmacy without a prescription.'],
        afterClose: 'Take a pregnancy test if your period is late, and talk to a clinician or the hotline about your options.',
        sources: [{ cite: 'DOJ National Protocol, 2024', title: 'A National Protocol for Sexual Assault Medical Forensic Examinations (3rd ed.)', url: DOJ_PROTOCOL, quote: 'Most programs offer emergency contraception if they are seen within 120 hours of the assault.' }],
      },
      {
        id: 'exam',
        title: 'Forensic medical exam',
        whose: 'you',
        urgency: 'urgent',
        stakes:
          'A sexual assault forensic exam gives medical care and can collect evidence, best within 5 days but sometimes longer. It must be free, and you don’t have to report to police or decide whether to.',
        window: { from: 'when', span: { amount: 5, unit: 'days' }, closesAt: 'exact' },
        actions: [
          'Call the National Sexual Assault Hotline (1-800-656-4673) to find the nearest hospital with a trained examiner. Someone can go with you.',
          'If you can, don’t shower or throw away clothes first, but go even if you have.',
        ],
        afterClose: 'Go anyway. Evidence can sometimes still be collected later, the time limits must not be used to refuse you care, and medical care is always available.',
        sources: [
          { cite: 'DOJ National Protocol, 2024', title: 'A National Protocol for Sexual Assault Medical Forensic Examinations (3rd ed.)', url: DOJ_PROTOCOL, quote: 'Sexual assault samples should be collected from any consenting patient seeking care as soon as possible and up to five (5) days or longer post-assault.' },
          { cite: 'DOJ National Protocol, 2024', title: 'A National Protocol for Sexual Assault Medical Forensic Examinations (3rd ed.)', url: DOJ_PROTOCOL, quote: 'timeframes are offered only as a benchmark for consideration and should not be used as the basis to deny medical forensic care' },
          { cite: 'DOJ National Protocol, 2024', title: 'A National Protocol for Sexual Assault Medical Forensic Examinations (3rd ed.)', url: DOJ_PROTOCOL, quote: 'to arrange for patients to receive examinations free of charge regardless of the level of their participation in the criminal justice process' },
        ],
      },
    ],
    resources: [{ name: 'National Sexual Assault Hotline (RAINN)', detail: 'Free, confidential, 24/7', phone: '1-800-656-4673', url: 'https://www.rainn.org/' }],
    related: ['hiv-exposure', 'pregnancy-risk'],
  },
  {
    id: 'animal-bite',
    title: 'An animal bit or scratched you, or a bat was in your room',
    summary: 'Any bite or scratch from a mammal, or waking up with a bat in the room, even with no bite you can see.',
    category: 'body',
    keywords: ['dog bite', 'cat bite', 'cat scratch', 'bat', 'bat in room', 'raccoon', 'rabies', 'animal bite', 'fox', 'skunk', 'tetanus'],
    scope: 'CDC and WHO rabies guidance and CDC tetanus guidance',
    checked: 'December 2026',
    questions: [
      { id: 'when', kind: 'datetime', label: 'When did it happen?', quick: ['now', '3h', 'yesterday', '2d'] },
      {
        id: 'animal',
        kind: 'choice',
        label: 'What animal?',
        choices: [
          { value: 'pet', label: 'A dog, cat or ferret' },
          { value: 'bat', label: 'A bat (including one found in a room where someone was asleep)' },
          { value: 'wild', label: 'A raccoon, skunk, fox, coyote or other wild animal' },
          { value: 'small', label: 'A squirrel, rabbit, mouse, rat or other small rodent' },
        ],
        defaultValue: 'pet',
      },
    ],
    clocks: [
      {
        id: 'wash',
        title: 'Wash the wound for 15 minutes',
        whose: 'you',
        urgency: 'urgent',
        openFrom: 'when',
        stakes: 'Wash any bite or scratch right away with soap and water for at least 15 minutes. It’s one of the most effective things you can do against rabies and infection.',
        actions: ['Wash with soap and running water (or water alone) for 15 minutes.'],
        afterClose: 'Wash it now even if time has passed, then get it checked.',
        sources: [
          { cite: 'WHO', title: 'Rabies fact sheet', url: WHO_RABIES, quote: 'should immediately and always wash the wound with water and soap for at least 15 minutes' },
          { cite: 'CDC Health Alert, Sept. 2026', title: 'Health Alert Network advisory 00533 (rabies)', url: CDC_HAN_533, quote: 'Wash any wounds immediately with water and soap (or water alone) for 15 minutes.' },
        ],
      },
      {
        id: 'rabies',
        title: 'Get checked for rabies shots',
        whose: 'you',
        urgency: 'urgent',
        openFrom: 'when',
        stakes:
          'Rabies is almost always fatal once symptoms start, but shots after an exposure prevent it. Doctors call it a medical urgency, not an emergency: go the same day. There’s no cutoff for starting while you have no symptoms, even after a delay.',
        actions: [
          'See a doctor, urgent care or emergency room today, and say what animal it was and where.',
          'Call your local health department or animal control: they can test or watch the animal.',
          'Any direct contact with a bat counts, as does waking up with a bat in the room, unless a bite can be ruled out. If you can do it safely without touching it, keep the bat for testing.',
        ],
        afterClose: 'If you were exposed and haven’t had shots, it’s still worth starting now. See a clinician today.',
        sources: [
          { cite: 'CDC (ACIP), 2008', title: 'Human rabies prevention: ACIP recommendations', url: ACIP_RABIES_2008, quote: 'Administration of rabies postexposure prophylaxis is a medical urgency, not a medical emergency' },
          { cite: 'CDC', title: 'Rabies post-exposure prophylaxis', url: CDC_RABIES_PEP, quote: 'regardless of the interval between exposure and initiation of treatment' },
          { cite: 'CDC', title: 'Rabies: clinical assessment', url: CDC_RABIES_DX, quote: 'They had direct contact with bats unless a bite or scratch can be definitively ruled out.' },
          { cite: 'CDC, MMWR Jan. 2026', title: 'MMWR 75(2)', url: MMWR_BAT_2026, quote: 'who have slept in a room where a bat is present and are at increased risk for unrecognized exposure should receive PEP' },
        ],
      },
      {
        id: 'tetanus',
        title: 'Check your tetanus shot',
        whose: 'you',
        urgency: 'standard',
        openFrom: 'when',
        stakes: 'For a wound that isn’t clean and minor, a tetanus booster is recommended if your last one was 5 or more years ago.',
        actions: ['Ask about a tetanus booster at the same visit.'],
        afterClose: 'Get the booster now if you’re due.',
        sources: [{ cite: 'CDC', title: 'Tetanus: clinical guidance', url: CDC_TETANUS, quote: 'People with a complete tetanus primary series who received their last tetanus vaccine 5 or more years ago.' }],
      },
      {
        id: 'observe',
        title: 'The animal is watched for 10 days',
        info: true,
        whose: 'them',
        urgency: 'standard',
        appliesIf: { animal: 'pet' },
        stakes:
          'A healthy dog, cat or ferret that bit someone is usually confined and watched for 10 days. If it stays healthy, rabies shots aren’t needed for that bite.',
        window: { from: 'when', span: { amount: 10, unit: 'days' } },
        actions: ['Get the owner’s contact details and report the bite to animal control or the health department.'],
        afterClose: 'If the animal stayed healthy for 10 days, rabies shots aren’t needed for this bite. If it got sick, died or ran off, tell your doctor and the health department now.',
        sources: [
          { cite: 'CDC (ACIP), 2008', title: 'Human rabies prevention: ACIP recommendations', url: ACIP_RABIES_2008, quote: 'A healthy domestic dog, cat, or ferret that bites a person should be confined and observed for 10 days' },
          { cite: 'CDC Health Alert, Sept. 2026', title: 'Health Alert Network advisory 00533 (rabies)', url: CDC_HAN_533, quote: 'PEP is not recommended when the animal is available for a 10-day post-exposure observation' },
        ],
      },
    ],
    resources: [{ name: 'Your local health department', detail: 'Rabies questions and animal testing' }],
  },
  {
    id: 'tick-bite',
    title: 'You found a tick attached to you',
    summary: 'A tick bit you and you’ve removed it, or you’re about to.',
    category: 'body',
    keywords: ['tick', 'tick bite', 'lyme', 'lyme disease', 'deer tick', 'blacklegged tick', 'doxycycline'],
    scope: 'CDC clinician guidance on tick bites',
    checked: 'December 2026',
    questions: [{ id: 'removed', kind: 'datetime', label: 'When did you remove the tick?', quick: ['now', '3h', 'yesterday', '2d'] }],
    clocks: [
      {
        id: 'lyme-dose',
        title: 'Ask about a doxycycline dose',
        whose: 'you',
        urgency: 'standard',
        stakes:
          'Where Lyme disease is common, one dose of the antibiotic doxycycline can help prevent it if started within 72 hours of removing the tick. A clinician decides, based on the kind of tick, where you were, and whether it was attached for about 36 hours or more.',
        window: { from: 'removed', span: { amount: 72, unit: 'hours' } },
        actions: [
          'Call your doctor or use telehealth. Say where you picked up the tick and roughly how long it was attached.',
          'Save the tick in a sealed bag or on tape, or take a photo, so it can be identified.',
        ],
        afterClose: 'The single dose isn’t given after 72 hours. Watch for fever, rash or flu-like illness in the weeks after the bite, and see a clinician if any appear.',
        sources: [
          { cite: 'CDC clinician handout', title: 'Caring for patients after a tick bite', url: CDC_TICK_HANDOUT, quote: 'Prophylaxis can be started within 72 hours of tick removal.' },
          { cite: 'CDC clinician handout', title: 'Caring for patients after a tick bite', url: CDC_TICK_HANDOUT, quote: 'The estimated time of attachment is ≥36 hours based on the degree of tick engorgement with blood or likely time of exposure to the tick' },
        ],
      },
    ],
    alsoKnow: [
      'To remove a tick: grip it close to the skin with fine tweezers and pull upward with steady, even pressure. Don’t twist or jerk it.',
      'Watch for fever, rash or flu-like illness in the weeks after a tick bite, and mention the bite to your clinician if you get sick.',
    ],
  },
  {
    id: 'measles',
    title: 'You were around someone with measles',
    summary: 'You shared a room or air with someone who has measles, or were told you were exposed.',
    category: 'body',
    keywords: ['measles', 'measles exposure', 'mmr', 'exposed to measles', 'immune globulin'],
    scope: 'CDC measles guidance',
    checked: 'December 2026',
    questions: [{ id: 'exposure', kind: 'datetime', label: 'When were you first exposed?', help: 'If it was over several days, use the first day.', quick: ['now', 'yesterday', '2d', '3d'] }],
    clocks: [
      {
        id: 'mmr',
        title: 'Get an MMR shot',
        whose: 'you',
        urgency: 'urgent',
        stakes: 'If you can’t show you’re immune to measles, an MMR vaccine dose within 72 hours of your first exposure can protect you.',
        window: { from: 'exposure', span: { amount: 72, unit: 'hours' } },
        actions: ['Call your doctor or the local health department today and say you were exposed to measles. Call ahead before going in, so you don’t expose others.'],
        afterClose: 'An immune globulin shot within 6 days may still be an option (next clock). Get vaccinated anyway for future protection.',
        sources: [{ cite: 'CDC', title: 'Measles vaccine recommendations', url: CDC_MEASLES_VAX, quote: 'MMR vaccine, if administered within 72 hours of initial measles exposure' }],
      },
      {
        id: 'ig',
        title: 'Immune globulin, if advised',
        whose: 'you',
        urgency: 'urgent',
        stakes: 'For some people who can’t get the vaccine in time or can’t take it, an immune globulin shot within 6 days of exposure can help. Public health officials help decide who should get it.',
        window: { from: 'exposure', span: { amount: 6, unit: 'days' } },
        actions: ['Ask the health department or your doctor whether immune globulin is right for you or your child.'],
        afterClose: 'Watch for symptoms and follow the health department’s instructions about staying home.',
        sources: [{ cite: 'CDC', title: 'Measles vaccine recommendations', url: CDC_MEASLES_VAX, quote: 'Immunoglobulin (IG), if administered within 6 days of exposure' }],
      },
    ],
    alsoKnow: ['If you get a fever, cough, runny nose, red eyes or a rash, call a doctor before going in so they can keep others from being exposed.'],
  },
];
