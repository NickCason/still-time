<script lang="ts">
  import { situations } from '../data';
  const clockCount = situations.reduce((n, s) => n + s.clocks.length, 0);
  const sourceCount = new Set(situations.flatMap((s) => s.clocks.flatMap((c) => c.sources.map((x) => x.url)))).size;
</script>

<article class="about">
  <h1>About Still Time</h1>

  <section>
    <h2>Why it exists</h2>
    <p>
      People lose treatments, money and rights every day without being wrong about anything. They were late. A pill that
      prevents HIV has to start within 72 hours. A stolen debit card reported in two business days costs at most $50. An IRS
      deficiency notice gives you 90 days to go to Tax Court, and no one can extend it. These rules are public, but they are
      scattered across medical guidelines and federal regulations, and the clock is usually invisible to the person it is
      running against.
    </p>
    <p>
      Still Time puts the clocks in one place. It covers {situations.length} situations and {clockCount} clocks today,
      drawn from {sourceCount} primary sources.
    </p>
  </section>

  <section>
    <h2>How deadlines are counted</h2>
    <ul>
      <li>
        Hours are real elapsed hours, so 72 hours is 72 hours even across a daylight-saving change.
      </li>
      <li>
        Days follow the legal habit: the day something happens does not count, and the window closes at the end of the last day,
        11:59 PM where you are.
      </li>
      <li>
        “Business days” are not one thing. Banks, debt collectors, the Truth in Lending Act and the FTC Cooling-Off Rule each
        define them differently, and Still Time uses each rule’s own definition, holidays included.
      </li>
      <li>
        When a rule or your answer can be read two ways, your own deadlines use the earliest reading, and deadlines a company or
        agency owes you use the latest. Every clock has a “How we counted” section that shows the steps.
      </li>
      <li>If you give a date without a time, an hour-based window is counted from the start of that day.</li>
    </ul>
  </section>

  <section>
    <h2>Where the rules come from</h2>
    <p>
      Every clock quotes its source: the regulation (eCFR, US Code) for legal deadlines, and public-health bodies such as the
      CDC and WHO for medical windows. Each situation shows when its facts were last checked. If a source and Still Time ever
      disagree, the source wins. Please report it so it can be fixed. <a href="#/sources">See every quoted rule on one page.</a>
    </p>
  </section>

  <section>
    <h2>Privacy</h2>
    <p>
      Still Time is a static page with no server behind it. What you enter stays in your browser. It is kept only if you press
      “Save on this device”, and “Forget” removes it. There are no accounts, cookies, analytics or ads. Once it has loaded, it
      works offline. Calendar files are made on your device and go straight to your calendar app.
    </p>
  </section>

  <section>
    <h2>Limits</h2>
    <ul>
      <li>It is information, not legal or medical advice, and it does not know your full situation.</li>
      <li>
        Legal clocks are US federal rules. Your state may add shorter or longer ones, and papers you receive (a summons, a
        notice) may name a date. Always use the earliest date you see.
      </li>
      <li>Medical windows describe when a treatment is known to work. Only a clinician can tell you whether it is right for you.</li>
      <li>In an emergency, call 911 (or your local emergency number) first.</li>
    </ul>
  </section>

  <section>
    <h2>Open source</h2>
    <p>
      The code and every rule are public at
      <a href="https://github.com/NickCason/still-time" target="_blank" rel="noopener noreferrer">github.com/NickCason/still-time</a>.
      Found a mistake, or a clock that’s missing? Open an issue there.
    </p>
  </section>
</article>

<style>
  .about {
    max-width: var(--measure);
    margin: 0 auto;
    padding: 2rem 1rem 4rem;
  }
  h1 {
    font-size: var(--fs-5);
  }
  section {
    margin-top: 2rem;
  }
  h2 {
    font-size: var(--fs-3);
  }
  p {
    margin-top: 0.6rem;
  }
  ul {
    margin: 0.6rem 0 0;
    padding-left: 1.25rem;
  }
  li + li {
    margin-top: 0.45rem;
  }
</style>
