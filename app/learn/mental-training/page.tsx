import { withAlpha } from "@/lib/color";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Mental Training for Freediving — Visualization & Relaxation | FAI",
  description:
    "Master the psychological side of freediving: pre-dive relaxation protocols, visualization scripts, CO₂ tolerance mindset, and competition preparation. India's guide to freediving mental training.",
  keywords: [
    "freediving mental training",
    "freediving visualization",
    "breath hold relaxation",
    "freediving anxiety",
    "static apnea mindset",
    "freediving meditation",
    "CO2 tolerance mindset",
  ],
  alternates: { canonical: "https://freedivingindia.org/learn/mental-training" },
  openGraph: {
    title: "Mental Training for Freediving | FAI",
    description:
      "Pre-dive relaxation, visualization scripts, urge-to-breathe management, and competition mindset for freedivers.",
    url: "https://freedivingindia.org/learn/mental-training",
    type: "article",
  },
};

const faqs = [
  {
    q: "How important is mental training compared to physical training in freediving?",
    a: "Many elite freedivers say mental training accounts for 70–80% of performance at advanced levels. Once you have the physical capacity, the ability to stay relaxed, maintain technique under CO₂ stress, and manage fear is what separates plateaus from breakthroughs.",
  },
  {
    q: "What is the best breathing technique for pre-dive relaxation?",
    a: "Most freedivers use a slow, deep diaphragmatic breathing cycle — inhale for 4–6 seconds, exhale for 6–8 seconds — for 3–5 minutes before a dive. The longer exhale activates the parasympathetic nervous system and slows heart rate. Avoid hyperventilation (fast, deep breathing) which is dangerous.",
  },
  {
    q: "What is visualization and does it actually work for freediving?",
    a: "Visualization means mentally rehearsing your dive before you enter the water — seeing the descent, feeling the pressure, executing your turn, rising on the ascent. Research in sports psychology consistently shows that mental rehearsal activates the same neural pathways as physical practice. Freedivers who visualize make fewer technical errors under stress.",
  },
  {
    q: "Why do I panic during dives even when I know I can hold my breath longer?",
    a: "Panic usually stems from CO₂ buildup triggering the urge to breathe, combined with an involuntary fear response. Your rational brain knows you're safe, but your brainstem interprets the CO₂ signal as danger. Mental training teaches you to recognize this response, label it ('this is just CO₂, not a real emergency'), and consciously relax rather than surface.",
  },
  {
    q: "What does a good pre-dive mental routine look like?",
    a: "A typical 5-minute pre-dive routine: (1) arrive at the water 15 minutes early, (2) close eyes and do a slow body scan from toes to crown, consciously releasing tension, (3) 5–10 slow breathing cycles to lower heart rate, (4) visualize the full dive from entry to surface, then (5) one final exhale and enter. Consistency across sessions trains the nervous system to enter a relaxed state on cue.",
  },
  {
    q: "How do I manage equalization anxiety?",
    a: "Equalization anxiety often creates a self-fulfilling cycle: you tense up worrying about your ears, which tightens the throat and jaw, which makes equalization harder. The fix is deliberate facial and jaw relaxation during descent, a slower descent rate, and practising equalization in dry runs. Pair this with a mantra ('soft face, open throat') to interrupt the anxiety loop.",
  },
  {
    q: "How should I prepare mentally for a freediving competition?",
    a: "For competitions: establish your OT (official top) ritual 30–45 minutes before your dive, avoiding conversation that raises arousal. Use the same pre-dive routine from training — consistency is protective. Set a process goal (execute technique) not an outcome goal (hit a number). If you feel nervous, reframe arousal as excitement — the physiological states are identical.",
  },
  {
    q: "What daily habits help build the freediving mental skillset?",
    a: "Daily practices that carry over to the water: 10 minutes of breath-focused meditation (builds the ability to observe rather than react to body sensations), progressive muscle relaxation (systematic tension-and-release), yoga nidra (body scan awareness), box breathing or 4-7-8 breathing for CO₂ exposure tolerance, and journalling dive sessions to track mental patterns.",
  },
];

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Mental Training for Freediving — Visualization & Relaxation",
  description:
    "Pre-dive relaxation protocols, visualization scripts, CO₂ tolerance mindset, and competition preparation for freedivers.",
  url: "https://freedivingindia.org/learn/mental-training",
  publisher: {
    "@type": "Organization",
    name: "Freediving Association of India",
    url: "https://freedivingindia.org",
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function MentalTrainingPage() {
  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-4xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <JsonLd data={articleSchema} />
      <JsonLd data={faqSchema} />

      {/* Header */}
      <div className="mb-16">
        <span
          className="block font-label text-xs uppercase tracking-[0.15em] mb-3"
          style={{ color: "var(--fai-accent)" }}
        >
          Learn · Freediving Psychology
        </span>
        <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface mb-6">
          Mental Training for Freediving
        </h1>
        <p className="font-body text-xl text-on-surface-variant max-w-2xl leading-relaxed">
          Physical capacity sets your ceiling — mental skill determines how often you
          reach it. This guide covers relaxation, visualization, urge-to-breathe
          management, and competition mindset for freedivers at every level.
        </p>
      </div>

      {/* Section 1: Why it matters */}
      <section className="mb-16">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-6">
          Why Mental Training Matters
        </h2>
        <p className="font-body text-on-surface-variant leading-relaxed mb-4">
          Freediving is uniquely psychological. Unlike most sports where the body fails
          before the mind, in freediving the <em>mind usually gives up first</em>. Your
          body can hold its breath for far longer than it feels comfortable doing so.
          The CO₂ stimulus that triggers the urge to breathe is a warning signal, not an
          emergency — but without training, the brain treats it as one.
        </p>
        <p className="font-body text-on-surface-variant leading-relaxed mb-4">
          Elite freedivers consistently report that at advanced levels, 70–80% of
          performance improvement comes from psychological work: the ability to stay
          relaxed under CO₂ stress, execute technique without conscious effort, and
          maintain equanimity in deep, dark, pressurised water.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          {[
            { icon: "self_improvement", label: "Relaxation", body: "Lower resting heart rate, less O₂ consumed per minute — more time underwater." },
            { icon: "visibility", label: "Visualization", body: "Neural rehearsal means fewer errors under stress. Your brain treats mental reps as real." },
            { icon: "psychology", label: "CO₂ Tolerance", body: "Mental framing of the urge to breathe as information, not danger, extends dives safely." },
          ].map((c) => (
            <div key={c.label} className="glass p-6 neon-border">
              <span className="material-symbols-outlined text-3xl mb-3 block" style={{ color: "var(--fai-accent)" }}>
                {c.icon}
              </span>
              <h3 className="font-headline text-lg font-bold text-on-surface mb-2">{c.label}</h3>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Pre-dive relaxation protocol */}
      <section className="mb-16">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-6">
          Pre-Dive Relaxation Protocol
        </h2>
        <p className="font-body text-on-surface-variant leading-relaxed mb-8">
          A consistent pre-dive routine trains the nervous system to enter a calm state
          on cue — the same way a musician&apos;s fingers know a piece before the brain
          consciously starts. Run this sequence before every training session and it
          becomes automatic before every competition.
        </p>
        <div className="space-y-4">
          {[
            {
              step: "01",
              title: "Arrive early — 15 minutes before entering",
              body: "Use this time to observe conditions, not socialise. Avoid stimulating conversations. Sit quietly and notice your current arousal level. High? Give yourself more time.",
            },
            {
              step: "02",
              title: "Body scan — toes to crown",
              body: "Close your eyes. Start at your feet and slowly move your awareness upward, consciously releasing any muscle tension you find. Jaw, forehead, hands, and diaphragm are common holding spots for freedivers.",
            },
            {
              step: "03",
              title: "Slow breathing — 5–10 cycles",
              body: "Inhale for 4–5 seconds, exhale for 6–8 seconds. Do not force the inhale — let the lungs fill naturally. The extended exhale activates the vagus nerve and slows heart rate. Never hyperventilate.",
            },
            {
              step: "04",
              title: "Visualize the complete dive",
              body: "Run the dive in real time in your mind. Feel the water on your skin, the pressure building at depth, the turn, the ascent. See yourself reaching the surface calmly and in control. End the visualization on the surface with a clean recovery breath.",
            },
            {
              step: "05",
              title: "Set your intention",
              body: "Choose one process focus for the dive — not a number, but a feeling or technique. 'Soft face on the descent.' 'Relaxed kick rhythm.' One intention is enough.",
            },
            {
              step: "06",
              title: "One final exhale — then enter",
              body: "A slow, complete exhale before your final inhale clears residual tension. Take your packing breath (or full inhale), relax the face, and enter the water on your own schedule — not the clock's.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="flex gap-6 glass p-6"
              style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}
            >
              <div
                className="font-headline text-2xl font-bold flex-shrink-0 w-12"
                style={{ color: "var(--fai-accent)" }}
              >
                {item.step}
              </div>
              <div>
                <h3 className="font-headline text-lg font-bold text-on-surface mb-1">{item.title}</h3>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Visualization */}
      <section className="mb-16">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-4">
          Visualization Techniques
        </h2>
        <p className="font-body text-on-surface-variant leading-relaxed mb-8">
          Visualization works because the motor cortex cannot distinguish between
          vividly imagined movement and actual movement. Freedivers use three types.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: "Internal visualization",
              desc: "You are inside your body, experiencing the dive as you would in reality — feeling the water, the pressure, the rhythm of your kick. Most effective for technique refinement.",
              tag: "Most effective",
              tagColor: "var(--fai-accent)",
            },
            {
              title: "External visualization",
              desc: "You watch yourself dive from outside, like watching a video. Useful for reviewing your body position and overall form, less effective for emotional state management.",
              tag: "Form review",
              tagColor: "#7B61FF",
            },
            {
              title: "Outcome visualization",
              desc: "You imagine the result — touching the plate, surfacing clean, the scoreboard. Used sparingly for confidence, but do not use as your primary method — it raises anxiety.",
              tag: "Use sparingly",
              tagColor: "#f59e0b",
            },
          ].map((v) => (
            <div
              key={v.title}
              className="glass p-6"
              style={{ border: `1px solid ${withAlpha(v.tagColor, "25")}` }}
            >
              <span
                className="font-label text-[10px] uppercase tracking-widest px-2 py-0.5 inline-block mb-3"
                style={{ background: `${withAlpha(v.tagColor, "12")}`, color: v.tagColor, borderRadius: 3 }}
              >
                {v.tag}
              </span>
              <h3 className="font-headline text-lg font-bold text-on-surface mb-2">{v.title}</h3>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
        <div
          className="mt-8 p-6 rounded-lg"
          style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}
        >
          <h3 className="font-headline text-lg font-bold text-on-surface mb-2">Visualization script template</h3>
          <p className="font-body text-sm text-on-surface-variant leading-relaxed">
            <em>
              &quot;I float face-down at the surface. My body is heavy and warm. I take my
              final breath and relax my face. I duck-dive — the water closes over me. I
              feel my body become weightless. My arms are at my side, my kick is slow and
              rhythmic. The pressure builds around my ears — I equalize — no resistance.
              The blue fades to deep indigo. I reach the plate, touch it, and begin
              rising. The light grows. I surface — my airway opens — I breathe easily.
              I&apos;m calm. I&apos;m complete.&quot;
            </em>
          </p>
        </div>
      </section>

      {/* Section 4: Managing urge to breathe */}
      <section className="mb-16">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-4">
          Managing the Urge to Breathe
        </h2>
        <p className="font-body text-on-surface-variant leading-relaxed mb-6">
          The urge to breathe is triggered by rising CO₂, not falling O₂. This is
          critical to understand: <strong>you feel the urge to breathe long before your
          O₂ drops to dangerous levels</strong>. Mental training teaches you to interpret
          contractions and the urge to breathe as information — not emergency signals.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="glass p-6" style={{ border: "1px solid rgba(255,113,108,0.2)" }}>
            <h3 className="font-headline text-base font-bold mb-3" style={{ color: "#ff716c" }}>
              The panic cycle (untrained)
            </h3>
            <ol className="font-body text-sm text-on-surface-variant space-y-2 list-decimal list-inside">
              <li>Contraction occurs — CO₂ is rising</li>
              <li>Brain interprets this as danger</li>
              <li>Arousal increases, O₂ consumption rises</li>
              <li>More contractions come faster</li>
              <li>Diver surfaces early or panics</li>
            </ol>
          </div>
          <div className="glass p-6" style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.2)" }}>
            <h3 className="font-headline text-base font-bold mb-3" style={{ color: "var(--fai-accent)" }}>
              The relaxation cycle (trained)
            </h3>
            <ol className="font-body text-sm text-on-surface-variant space-y-2 list-decimal list-inside">
              <li>Contraction occurs — diver labels it &quot;CO₂, not danger&quot;</li>
              <li>Brain does not escalate arousal</li>
              <li>Diver consciously relaxes face and shoulders</li>
              <li>O₂ consumption stays low</li>
              <li>Dive continues safely for longer</li>
            </ol>
          </div>
        </div>
        <p className="font-body text-on-surface-variant leading-relaxed">
          The labelling technique — silently naming what you feel (&quot;contraction&quot;, &quot;urge&quot;,
          &quot;CO₂&quot;) — creates psychological distance from the sensation. Instead of
          <em> being</em> the panic, you are <em>observing</em> it. This metacognitive
          shift is trainable through meditation and is one reason why experienced meditators
          often progress quickly in freediving.
        </p>
      </section>

      {/* Section 5: Equalization anxiety */}
      <section className="mb-16">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-4">
          Dealing with Equalization Anxiety
        </h2>
        <p className="font-body text-on-surface-variant leading-relaxed mb-6">
          Fear of failing to equalize is one of the most common psychological blockers
          in freediving. It creates a self-reinforcing cycle: tension in anticipation of
          failure → tighter jaw and throat → equalization actually becomes harder →
          confirms the fear. Breaking this cycle requires both technique work and mental
          reframing.
        </p>
        <div className="space-y-4">
          {[
            { label: "Slow your descent", text: "Most equalization failures happen because divers descend too fast. Slowing to 0.5–1 m/s gives you time to equalize every 1–2 metres before pressure builds pain." },
            { label: "Relax the jaw consciously", text: "Before each equalization attempt, consciously drop your jaw slightly and soften the back of your tongue. Tension in the face directly impedes airway openness." },
            { label: "Use a mantra", text: "Choose a short phrase ('soft face, open throat') and repeat it mentally during the descent. Mantras interrupt the anxiety thought loop and redirect attention to a physical cue." },
            { label: "Dry practice daily", text: "Practising Frenzel equalization dry — away from the water — removes the time pressure. Ten minutes a day builds the muscle memory that makes it automatic at depth." },
          ].map((item) => (
            <div
              key={item.label}
              className="flex gap-4 p-4 rounded-lg"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}
            >
              <span
                className="material-symbols-outlined text-xl flex-shrink-0 mt-0.5"
                style={{ color: "var(--fai-accent)" }}
              >
                check_circle
              </span>
              <div>
                <strong className="font-body text-sm text-on-surface">{item.label}: </strong>
                <span className="font-body text-sm text-on-surface-variant">{item.text}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 6: Competition mindset */}
      <section className="mb-16">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-4">
          Competition & Performance Mindset
        </h2>
        <p className="font-body text-on-surface-variant leading-relaxed mb-8">
          Competitions introduce anxiety that does not exist in training. The key is
          treating the competition environment as an extension of your training routine,
          not a departure from it.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="font-headline text-xl font-bold text-on-surface mb-4">Before the dive</h3>
            <ul className="space-y-3 font-body text-sm text-on-surface-variant">
              {[
                "Establish your OT ritual at least 30–45 minutes before the dive",
                "Use the identical pre-dive sequence from training — consistency is protection",
                "Set a process goal (technique) not an outcome goal (depth number)",
                "Avoid discussing performance with other athletes right before your dive",
                "If you feel very nervous, reframe: 'arousal = readiness' — the physiology is the same",
              ].map((tip) => (
                <li key={tip} className="flex gap-3">
                  <span style={{ color: "var(--fai-accent)" }}>→</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-headline text-xl font-bold text-on-surface mb-4">During the dive</h3>
            <ul className="space-y-3 font-body text-sm text-on-surface-variant">
              {[
                "Your only job is to execute the dive you visualized — nothing else exists",
                "If something feels wrong, turn early — a clean safe dive is always the win",
                "Focus on one technical cue, not the depth counter",
                "The urge to breathe will come — it is normal, it is not the end",
                "The ascent is the most dangerous phase mentally — maintain stroke rhythm",
              ].map((tip) => (
                <li key={tip} className="flex gap-3">
                  <span style={{ color: "#7B61FF" }}>→</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Section 7: Daily practices */}
      <section className="mb-16">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-4">
          Daily Mental Training Practices
        </h2>
        <p className="font-body text-on-surface-variant leading-relaxed mb-8">
          These habits build your psychological toolkit between dives. Consistency
          across 4–6 weeks produces measurable changes in breath-hold performance.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { icon: "self_improvement", title: "Breath-focused meditation", duration: "10 min/day", desc: "Sit, close eyes, watch the breath. When thoughts arise, notice them without engaging. Builds the observer mindset you need during contractions." },
            { icon: "health_and_safety", title: "Progressive muscle relaxation", duration: "10 min before sleep", desc: "Tense each muscle group for 5 seconds, then release. Moving from feet to head, this trains your ability to release tension on demand." },
            { icon: "bedtime", title: "Yoga nidra", duration: "20–30 min", desc: "Guided body-scan meditation that induces the hypnagogic state. Dramatically improves body awareness and tension recognition." },
            { icon: "air", title: "Box breathing", duration: "5 min/day", desc: "4 seconds in, 4 hold, 4 out, 4 hold. Used by military divers for stress inoculation. Builds CO₂ tolerance and calms the nervous system." },
            { icon: "edit_note", title: "Dive journalling", duration: "5 min post-session", desc: "Write: what you planned, what happened, what mental state you were in. Patterns reveal whether anxiety, distraction, or technique is your limiter." },
            { icon: "sports", title: "Dry static practice", duration: "1–2 sessions/week", desc: "Lie on a mat, hyperventilate safely (2–3 breaths only), then hold. Observe contractions without acting. Always have a buddy present." },
          ].map((p) => (
            <div key={p.title} className="glass p-6 card-hover" style={{ border: "1px solid rgba(255,255,255,0.07)" }}>
              <span className="material-symbols-outlined text-2xl mb-3 block" style={{ color: "var(--fai-accent)" }}>
                {p.icon}
              </span>
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="font-headline text-base font-bold text-on-surface">{p.title}</h3>
                <span
                  className="font-label text-[9px] uppercase tracking-widest px-2 py-0.5 flex-shrink-0"
                  style={{ background: "rgba(var(--fai-accent-rgb),0.1)", color: "var(--fai-accent)", borderRadius: 3 }}
                >
                  {p.duration}
                </span>
              </div>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mb-16">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-8">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {faqs.map((faq) => (
            <details
              key={faq.q}
              className="glass p-6 group"
              style={{ border: "1px solid rgba(255,255,255,0.07)" }}
            >
              <summary className="font-headline text-base font-bold text-on-surface cursor-pointer list-none flex justify-between items-start gap-4">
                {faq.q}
                <span
                  className="material-symbols-outlined text-xl flex-shrink-0 transition-transform group-open:rotate-180"
                  style={{ color: "var(--fai-accent)" }}
                >
                  expand_more
                </span>
              </summary>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed mt-4">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section
        className="glass neon-border p-10 text-center"
      >
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-4">
          Put It Into Practice
        </h2>
        <p className="font-body text-on-surface-variant mb-8 max-w-xl mx-auto">
          Mental training is most effective when combined with structured physical
          programming. Pair this guide with the training plans and breathing tables.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/training" className="fai-btn">
            Training Plans & Drills
          </Link>
          <Link href="/tools/breathing-tables" className="fai-btn" style={{ background: "transparent", border: "1px solid rgba(var(--fai-accent-rgb),0.4)" }}>
            Breathing Table Generator
          </Link>
          <Link href="/learn/physiology" className="fai-btn" style={{ background: "transparent", border: "1px solid rgba(var(--fai-accent-rgb),0.4)" }}>
            Physiology Guide
          </Link>
        </div>
      </section>
    </main>
  );
}
