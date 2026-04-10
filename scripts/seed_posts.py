#!/usr/bin/env python3
"""Seed blog posts into Supabase."""
import json
import urllib.request
import urllib.error

SUPABASE_URL = "https://dypxiteqclbxdeyislec.supabase.co"
ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR5cHhpdGVxY2xieGRleWlzbGVjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU0MTUyMTksImV4cCI6MjA5MDk5MTIxOX0.N79rJoZxNsDCnC3oPAOjmEVBpK6p4UFB5hhQ0DF591M"

POSTS = [
    {
        "title": "The Mammalian Dive Reflex: How Your Body Is Built for the Ocean",
        "slug": "mammalian-dive-reflex",
        "meta_description": "When you submerge your face in cold water, your heart rate drops, blood vessels constrict, and your spleen contracts. This is the mammalian dive reflex — and it is why humans can hold their breath far longer underwater than on land.",
        "content": """When you submerge your face in cold water, your heart rate drops, blood vessels constrict, and your spleen contracts. This is the mammalian dive reflex — and it is why humans can hold their breath far longer underwater than on land.

The dive reflex is not a skill you can train directly. It is a hardwired physiological response shared by all mammals, including humans. But understanding it — and knowing how to work with it — is fundamental to freediving.

What Happens When You Dive

The moment your face touches water, three things happen almost simultaneously:

1. Bradycardia — your heart rate slows. In trained freedivers, heart rate can drop from 60–80 bpm at rest to as low as 20–30 bpm at depth. This dramatically reduces oxygen consumption by the heart.

2. Peripheral vasoconstriction — blood vessels in your limbs constrict, rerouting blood to your core organs, heart, and brain. Your hands and feet receive less circulation; your vital organs are protected.

3. Blood shift — as you descend below 30–40 metres, the increasing pressure would collapse your lungs if your body did not compensate. Instead, blood plasma floods the lung tissue, maintaining lung volume and preventing squeeze. This is unique to diving mammals.

In addition, the spleen contracts and releases a surge of red blood cells into circulation, boosting the oxygen-carrying capacity of your blood by up to 10% within seconds of submersion.

Why Cold Water Amplifies the Effect

Facial temperature matters enormously. Cold water on the forehead and around the eyes triggers the reflex most powerfully — specifically the trigeminal nerve, which sends a direct signal to the brainstem. This is why even splashing cold water on your face can lower your heart rate, and why freedivers are advised to pre-cool with a wet mask before a competition dive.

Warm water produces a weaker reflex. Freedivers training in the warm waters of the Andaman Sea (28–30°C) will experience a less pronounced bradycardia than those training in cooler conditions.

Training the Response

While you cannot consciously trigger the dive reflex, you can train conditions that amplify it:

— Regular breath-hold training builds CO2 tolerance and teaches your body to sustain a relaxed state despite hypoxic stress.

— Apnea walks (breath-holds during slow walking) train the body to maintain oxygen-conserving responses during physical activity.

— Static apnea in water consistently exposes the reflex to repeated activation, gradually lowering resting heart rate in trained athletes.

— Cold exposure — cold showers, facial cold water immersion — desensitises the discomfort of cold and may amplify the vagal response over time.

What This Means for Indian Freedivers

India's freediving waters are warm. This is wonderful for comfort and equalization, but it means Indian freedivers training exclusively in the Andamans or Lakshadweep may develop a weaker dive reflex than those training in cooler water. Incorporating cold-water exposure into dry-land training — even via cold showers — can help compensate.

Understanding the dive reflex also explains why remaining calm and still at depth is so valuable: any movement increases muscle oxygen consumption and overrides the vasoconstriction response. A relaxed freediver at 30m uses significantly less oxygen than one who is tense or kicking unnecessarily.

The ocean did not shape us for the surface. The dive reflex is the evidence that our bodies remember the deep.""",
        "is_published": True,
    },
    {
        "title": "How to Start Breath-Hold Training at Home",
        "slug": "breath-hold-training-at-home",
        "meta_description": "You do not need a pool to improve your freediving. A structured dry training routine — breathwork, CO2 tables, and apnea walks — can dramatically increase your performance in the water.",
        "content": """You do not need a pool to improve your freediving. A structured dry training routine — breathwork, CO2 tables, and apnea walks — can dramatically increase your performance in the water. Here is how to build one.

Why Dry Training Works

Most freediving gains happen in the nervous system, not the lungs. You are training your brain to stay calm under hypoxic stress, your diaphragm to manage contractions, and your mind to distinguish between CO2 discomfort (which is harmless) and genuine oxygen danger (which requires surfacing).

All of this can be trained without water.

The Foundation: Diaphragmatic Breathing

Before every session, spend 5 minutes practising diaphragmatic breathing:

— Lie flat on your back. Place one hand on your chest, one on your belly.
— Inhale slowly through your nose for 4 seconds. Your belly should rise; your chest should stay relatively still.
— Exhale slowly through pursed lips for 6–8 seconds. Complete the exhale fully.
— Repeat 10–15 cycles.

This activates the parasympathetic nervous system, lowers resting heart rate, and prepares the body for a breath-hold attempt.

CO2 Tolerance Tables

CO2 tables build your tolerance to the uncomfortable sensation of breathlessness — which is driven by CO2 buildup, not oxygen depletion. The basic structure:

— Fixed recovery period, increasing hold time across sets.
— Example: 8 rounds of 2-minute rest / 1:30 hold, then 8 rounds of 2-minute rest / 1:45 hold, then 2-minute rest / 2:00 hold.

Start conservatively. The goal is discomfort, not blackout. Never do static apnea training alone, even dry.

Apnea Walks

An apnea walk is a dry breath-hold performed while walking slowly. It is highly effective for building CO2 tolerance and simulating the demands of a dynamic apnea:

— Take a full breath and hold.
— Walk at a slow, even pace. Count steps.
— Stop before you feel urgent distress — the goal is to extend the comfortable hold, not to push into danger.
— Recover fully between attempts.

Start with 30–40 steps and build over weeks to 80–100+ steps.

Yoga Pranayama

Several pranayama techniques transfer directly to freediving:

— Nadi Shodhana (alternate nostril breathing): calms the nervous system, balances breath awareness.
— Bhramari (humming bee breath): trains the exhalation phase and reduces heart rate.
— Kumbhaka (breath retention): internal and external holds that build CO2 and O2 tolerance progressively.

A qualified yoga teacher familiar with pranayama is the safest guide for kumbhaka practice.

Safety Rules for Dry Training

— Never do any breath-hold practice alone, even on land.
— Do not hyperventilate before a hold. Slow, relaxed breathing only.
— Stop if you feel dizzy, lightheaded, or tingling in your face.
— Keep sessions short: 20–30 minutes of focused work is enough. Quality over duration.

Building a Weekly Routine

For a beginner adding dry training to their life:

— Monday: 10 min diaphragmatic breathing + 15 min CO2 table
— Wednesday: Apnea walk session (4–6 attempts, full recovery between)
— Friday: 10 min pranayama + 15 min CO2 table
— Weekend: Pool or open water session if available

Consistency over 8–12 weeks produces measurable increases in static time and open-water comfort. The ocean will feel calmer because you will be calmer.""",
        "is_published": True,
    },
    {
        "title": "Freediving in India: The Scene, the Community, and Where It's Headed",
        "slug": "freediving-india-scene-community",
        "meta_description": "India's freediving community is growing fast. From a handful of practitioners a decade ago to national records, AIDA affiliation, and a thriving Andaman scene — here is where Indian freediving stands today.",
        "content": """India's freediving community is growing fast. From a handful of practitioners a decade ago to national records, AIDA affiliation, and a thriving Andaman scene — here is where Indian freediving stands today.

A Decade of Growth

Ten years ago, freediving in India was essentially invisible. A few adventurous scuba divers were quietly exploring breath-hold techniques, mostly self-taught, mostly outside any formal structure. There were no certification courses being offered regularly, no national records being tracked, no governing body.

That has changed entirely.

Today India has certified AIDA instructors, a national governing body (FAI), athletes setting and breaking national records in multiple disciplines, and a growing pool of recreational freedivers who discovered the sport through yoga, spearfishing, or underwater photography.

The Andaman Effect

The Andaman Islands were the catalyst. Havelock Island, with its extraordinary visibility and warm water, became a natural laboratory for freediving. A handful of dive schools began offering basic freediving courses alongside their scuba operations, and freedivers visiting from Southeast Asia brought new techniques and culture with them.

Word spread through Instagram and YouTube. A generation of young Indians who had grown up watching world champions like William Trubridge and Alexey Molchanov online arrived in the Andamans already motivated to learn. The schools were there, the water was perfect, and a community formed rapidly.

National Records and AIDA Recognition

The Freediving Association of India was established to formalise what the community had already built organically — a national identity for the sport. FAI's AIDA affiliation means Indian athletes can now compete internationally under an official national flag, and national records are verified against AIDA standards.

Current national record holders — Archana Thiagarajan for women, Bux Khurana for men in depth disciplines — represent the tip of a pyramid that is growing at its base. For every athlete setting national records, hundreds of recreational freedivers are completing their first AIDA 2 course in the Andamans.

The Challenge of Geography

India's greatest asset — 7,500km of coastline — is also its greatest logistical challenge. The freediving community is geographically fragmented. Serious depth training happens only in the Andamans and occasionally in Lakshadweep. Pool discipline training requires infrastructure that exists only in a handful of cities. Instructors are concentrated in Havelock and Chennai.

Building a cohesive national community across this geography requires digital infrastructure — leaderboards, a directory, shared content — as much as physical gatherings.

Where It's Headed

The trajectory is clear. Freediving is growing in every major Indian city as yoga practitioners and swimmers discover that breath training transfers directly to the water. The number of AIDA certifications issued in India is increasing year on year. Athletes who took their first course three or four years ago are now pursuing competitive depths.

The next phase will likely involve dedicated freediving pools in urban centres (currently, athletes train in scuba pools or open water), more frequent national competitions, and eventually Indian athletes qualifying for AIDA world championships in multiple disciplines.

The ocean is patient. India is catching up.""",
        "is_published": True,
    },
]


def insert_post(post: dict) -> None:
    url = f"{SUPABASE_URL}/rest/v1/posts"
    headers = {
        "apikey": ANON_KEY,
        "Authorization": f"Bearer {ANON_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=minimal,resolution=ignore-duplicates",
    }
    data = json.dumps(post).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req) as resp:
            print(f"  OK ({resp.status}): {post['slug']}")
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8")
        if "duplicate" in body.lower() or e.code == 409:
            print(f"  SKIP (already exists): {post['slug']}")
        else:
            print(f"  ERROR {e.code}: {post['slug']}: {body[:200]}")


if __name__ == "__main__":
    print("Seeding blog posts...")
    for post in POSTS:
        insert_post(post)
    print("Done.")
