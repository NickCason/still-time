# Still Time

**When something goes wrong, a clock starts. Usually nobody tells you.**

Still Time is a free web app for the moment after something happens: a condom breaks, a debit card is stolen, a layoff, a letter from the IRS, a dog bite. You say what happened and when. It shows every time-limited window that just started, the minute each one closes, and the one thing that stops each clock. Every deadline shows how it was counted and quotes the rule or guideline it comes from.

**Use it:** https://nickcason.github.io/still-time/

It runs entirely on your device. There is no server, account, cookie or analytics, and it works offline once loaded.

<table>
  <tr>
    <td><img src="docs/home.png" width="260" alt="Home: a live ruler shows real windows, from 2 business days to 90 days, counted from this minute"></td>
    <td><img src="docs/layoff.png" width="260" alt="After a layoff: two windows still open, COBRA closes February 12"></td>
    <td><img src="docs/debit-dark.png" width="260" alt="Dark mode: report a stolen debit card within 2 business days to cap your loss at $50"></td>
  </tr>
</table>

## Why

People lose treatments, money and rights every day without being wrong about anything. They were late.

- HIV post-exposure prophylaxis has to start within **72 hours**.
- A stolen debit card reported within **2 business days** caps your loss at **$50**. Wait, and it can be $500.
- An IRS Notice of Deficiency gives **90 days** to petition the Tax Court. No one can extend it.
- After a layoff you have **60 days** to elect COBRA. If you're 65 or older, missing an 8-month Medicare window can mean a lifelong penalty.

The rules are public, but they are scattered across federal regulations and medical guidelines. Still Time puts the clocks in one place and counts them to the minute.

## What makes it different

- **The window ruler.** A logarithmic time axis on which the next hour gets as much room as the next month. A 60-minute window and a 90-day window can sit on one line. Night bands show when a window closes while clinics are shut. Weekend bands show why business days run slow.
- **Each rule's own idea of a "business day".** For bank transfers (Regulation E) it means the days *your* bank is open, which can include Saturdays. Regulation F counts weekdays minus legal public holidays. Truth in Lending rescission counts Saturdays, and keeps counting the observed Friday of a Saturday holiday. The FTC Cooling-Off Rule counts Saturdays and skips any federal holiday. Airline refunds count Monday to Friday. These differences change real deadlines, and the tests include the regulators' own worked examples.
- **Safe by construction.** When a rule or an answer can be read two ways, deadlines *you* must meet use the earliest reading. Deadlines an institution owes *you* use the latest. A date without a time counts an hour-based window from the start of that day.
- **Their clocks too.** When you mark "I reported it", the bank's 10-business-day investigation clock starts. When you file a dispute, the card issuer's clocks start.
- **Never a dead end.** Every closed window says what you can still do.
- **Shows its work.** "How we counted" lists each counted and skipped day. Every clock links and quotes its primary source.

## How the facts were checked

Every clock quotes the primary text it's counted from: the eCFR, US Code, Federal Rules, agency manuals, or public-health guidance. Quotes were matched against those sources as they stood on December 11–14, 2026, by direct fetch where the source allows it. Checking found real errors in the first drafts:

- The FTC Cooling-Off Rule skips *any* federal holiday, including Martin Luther King Jr. Day (since its 2015 amendment).
- A Regulation E "business day" depends on your bank, and the regulator's own example counts a Saturday.
- For skilled nursing, home health and hospice, Medicare's regulation and Medicare's manual state the fast-appeal deadline differently. The app computes both and shows the earlier.

Where sources disagree or leave a gap, the app says so in "How we counted". Medical windows come from the newest guidance: the CDC's 2025 HIV PEP guideline, the AHA/ASA 2026 stroke guideline, IADT 2020 for teeth, burn associations, Poison Control and others. A number that couldn't be confirmed in a primary source doesn't ship as a clock. Five health situations researched for this release (chickenpox, hepatitis A, mpox, shingles, COVID-19) were held back for that reason.

## How it's built

- Svelte 5 + TypeScript + Vite, deployed to GitHub Pages as an offline-capable PWA.
- [Luxon](https://moment.github.io/luxon/) for time zones and calendar arithmetic, [@18f/us-federal-holidays](https://github.com/18F/us-federal-holidays) for federal holidays and their weekend shifts, [ics](https://github.com/adamgibbons/ics) for calendar files (the only way a serverless site can remind you later), [Fuse.js](https://www.fusejs.io/) for typo-tolerant search.
- Atkinson Hyperlegible Next, a typeface designed by the Braille Institute for low-vision readers, self-hosted.

```
src/lib/engine/    calendars, deadline computation, show-your-work steps (unit-tested)
src/lib/data/      every situation, question, clock and source
src/lib/components ruler, plates, questions, pages
```

## Adding or fixing a clock

Each situation lives in `src/lib/data/*.ts`. A clock says where it starts, how long it runs, and what counts as a day:

```ts
window: { from: 'learned', span: { amount: 2, unit: 'business_days', calendar: 'bank_days' } }
```

Every clock must carry at least one source with a URL and a verbatim quote. `npm test` fails if a clock is unsourced, counts from a question that doesn't exist, or produces no deadline when the questions are answered. Please open an issue with the source if you find a mistake.

```
npm install
npm run dev      # http://localhost:5173/still-time/
npm test         # engine + data integrity
npm run build
```

## Limits

Still Time gives information, not legal or medical advice. Legal clocks are US federal rules: states add their own, and papers you receive may set a different date. Always use the earliest date you see. Medical windows say when a treatment is known to work; a clinician decides whether it is right for you. In an emergency, call 911.

## License

MIT. Quoted passages belong to their sources. US government works are public domain.
