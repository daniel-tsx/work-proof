# Cookd — Marketing Plan (superseded)

Status: **superseded** · Last updated: **2026-06-21** · Owner: Daniel (Eastbase Studio)

> **Superseded 2026-06-22** by
> [`../../strategy/LAUNCH_MARKETING_PLAN_2026.md`](../../strategy/LAUNCH_MARKETING_PLAN_2026.md),
> which explicitly replaces this plan. Kept for history. Some claims below were
> true when written but are stale now (e.g. "no privacy policy in the repo" —
> `/privacy`, `/terms`, `/refund-policy` have shipped since). Do not act on this
> doc; use the current plan.

A practical, solo-builder marketing plan for **Cookd** (`cookd.work`), a product
under **Eastbase Studio** (`https://eastbase.studio`). Written to be executed by
one person, in spare hours, without fake traction or growth hacks.

> **How to read this:** Sections 1–3 are the foundation (understand, position,
> message). Sections 4–8 are channels. Sections 9–18 are execution. Section 19
> is the short "do this first" list. Items marked **[Needs clarification]** are
> assumptions I could not confirm from the code/docs — answer those before
> spending money or making promises on the landing page.

---

## 0. Assumptions to confirm first

These shape the whole plan. None are guesses presented as fact — confirm them:

1. **[Needs clarification] Is Cookd publicly reachable right now?** Memory says
   it rebranded to `cookd.work` and was pushed to `main`, but there's no
   `vercel.json`/CI in-repo and the deploy is a runbook, not a confirmed live
   site. The launch plan assumes "deploy + harden first, market second."
2. **[Needs clarification] Is billing turned on?** `LEMONSQUEEZY_*` is built but
   env-flagged off. With it off, the app runs with **no plan limits** (everyone
   gets Pro-equivalent access). Pricing messaging only ships once billing is on.
3. **[Needs clarification] Auth stability.** Memory notes "local sign-in 500s."
   A broken signup/login kills every acquisition channel. Treat this as a
   launch blocker, not a marketing item.
4. **[Needs clarification] AI data handling.** AI flows send the user's wins to
   Google Gemini when a key is set. There is no privacy policy / DPA in the repo.
   The "private by default" claim is defensible (single-user, no sharing, works
   with AI fully off), but you must publish a plain-English privacy note before
   leaning on "private" in marketing.
5. **[Needs clarification] Primary ICP.** Brand and example output skew toward
   software engineers; the underlying tool fits any knowledge worker with formal
   reviews. This plan recommends **engineers as the beachhead** and explains why.

---

## 1. Product understanding

**What it is.** Cookd is a private, single-user tool that helps knowledge
workers capture work "wins" continuously and turn them into career evidence:
brag docs, performance-review drafts, promotion-readiness reports, resume
bullets, and weekly manager updates. Tagline in-product: *"You cook at work.
Keep the receipts."*

**Core objects:** *wins* (situation / action / result + impact category, metric,
skills, people, evidence links), organized by *projects* and *review cycles*,
plus generated *brag docs*. AI flows: Quick Capture (paste → structured draft),
Strengthen-a-win (grounded coaching), Insights (trends/streak), Promotion prep
(competency-gap analysis vs a track/level, default or custom rubric), Weekly
reflection (recent wins → one-click status update).

**Who it's for.** Individual contributors and managers at companies with formal
review/promotion processes who need to *prove* their impact periodically.
Beachhead: **software engineers and tech ICs** (the "brag doc" and "promo packet"
concepts are native to this audience and the founder can speak to it credibly).

**The painful problem.** Impact is scattered across tasks, docs, messages, and
meetings; you forget your wins (especially the invisible ones — mentoring,
unblocking, quiet fixes); and review season becomes a stressful, last-minute
reconstruction that rarely does your work justice.

**Why it matters.** Reviews, promotions, and raises are decided on *articulated*
evidence, not effort. People routinely get under-leveled or passed over not
because they didn't do the work, but because they couldn't recall and frame it
under pressure. The cost of forgetting is measured in money and titles.

**What makes it different.**
- **Honest AI.** Every flow is grounded *only* in your own wins. It never
  invents metrics, names, dates, or outcomes — where a number is missing it
  *asks* instead of fabricating. This is the opposite of the "AI resume tool
  that makes you sound impressive" category. It is also the single most
  on-brand, trust-building angle for the whole plan.
- **Works with AI fully off.** Every flow has a deterministic, no-network
  fallback. The app is 100% usable with no API key — useful even to the
  AI-skeptical.
- **Private by default.** Single-user, no team sharing, no required integrations.
  You get value on day one with nothing connected.
- **Promotion-grade output.** Competency-framework mapping and custom rubrics
  (paste your company's leveling rubric) — not just a journal, but a readiness
  report.
- **Distinctive brand.** "Editorial Archive" design (Fraunces serif, brass
  accent, letterpress/ledger feel) + memorable "keep the receipts" hook. It does
  not look like a generic AI SaaS template.

**Maturity.** MVP in active development. Feature-complete for a v1 (capture →
AI → exports → promo prep → billing → admin → observability all built). Billing,
observability, rate limiting, admin are **env-flagged and off by default**. No
automated test suite. No public users/traction yet. Best described publicly as
*"early access / just launched,"* not *"battle-tested."*

**Main risks / unclear assumptions.** See Section 0. In short: confirm it's
live and sign-in works; publish a privacy note; decide whether billing is on at
launch; lock the beachhead ICP.

---

## 2. Positioning

**One-sentence positioning.**
Cookd is the private career logbook that captures your work wins as they happen
and turns them into review drafts, promotion cases, and resume bullets — with AI
that only ever uses what you actually did.

**Homepage-style value proposition (short).**
*Keep the receipts for your best work.* Capture wins in seconds, strengthen them
with AI that never makes things up, and walk into any review, promo, or raise
with the proof already written.

**Longer explanation.**
Most people do far more good work than they can remember when it counts. Cookd
gives that work a calm, private home: a quick habit of logging wins — pasted from
a Slack message, PR, or note — that quietly compounds into a record. When review
or promo season arrives, Cookd turns that record into a performance-review draft,
a promotion-readiness report mapped to your company's rubric, or polished resume
bullets. The AI is deliberately conservative: it sharpens your wording and flags
what's missing, but it's grounded only in your own wins and never invents a
metric. It even works fully without AI. Your record stays private to you.

**Best target customer (beachhead ICP).**
Mid-to-senior **software engineers and tech ICs** (SWE, infra, data, ML, PM-eng)
at companies with formal leveling and twice-a-year review cycles, who:
- have a promotion in mind or a review coming up,
- already half-believe in "brag docs" (many have read Julia Evans' post),
- do a lot of *invisible* glue work that doesn't show up in tickets,
- are comfortable adopting a tool solo without asking their org.

**Secondary audiences.**
- New/aspiring engineering managers prepping their own and others' cases.
- Designers and PMs at the same companies (same review machinery, same pain).
- Job-switchers who need resume bullets fast (entry via the resume use case).
- Broader knowledge workers (consulting, marketing, ops) at review-driven orgs —
  expand here *after* the engineer beachhead works.

**Who it's NOT for (say this honestly).**
- Teams wanting shared/manager visibility — Cookd is single-user by design.
- People who want auto-import from Jira/GitHub/Slack today — not in the MVP.
- Anyone wanting AI to *inflate* their accomplishments — Cookd refuses to.
- Freelancers/founders with no review process (weak pain; deprioritize).

**Main emotional trigger.** The quiet dread and unfairness of review/promo
season: *"I did the work, but I can't prove it — and someone louder will get the
credit."* Plus relief: walking in prepared instead of scrambling.

**Main practical trigger.** A concrete upcoming event — self-review due, promo
packet deadline, skip-level, resume refresh for a job hunt.

**Main objections + answers.**

| Objection | Answer |
| --- | --- |
| "I can just use a Notion doc / Google Doc." | You can — and most people abandon it by week three. Cookd's value is the *low-friction habit* (paste a Slack message, done) plus turning the raw log into review-ready output and a promo-readiness map. The doc is the easy part; keeping it and shaping it is the hard part. |
| "Another AI tool that hallucinates my accomplishments." | Cookd is built the other way. It's grounded only in your own wins, never invents a metric, and asks when a number's missing. It also works fully with AI turned off. |
| "Is my career data private/safe?" | Single-user, no team sharing, no required integrations. Works with AI fully off. *(Ship a plain-English privacy note — see §0.4.)* |
| "Logging every win is too much work." | Quick Capture turns a pasted note/PR into a structured draft; gentle weekly nudges and a one-click reflection mean ~2 minutes a week, not a journaling chore. |
| "Why pay?" | The free tier is genuinely useful year-round; Pro is for review/promo season power use (unlimited AI, PDF/formatted export, custom rubrics). *(Only surface once billing is on.)* |

---

## 3. Messaging

Avoid fake metrics. The product has no traction yet — never imply users it
doesn't have. Lead with the *idea* and the *honest-AI* stance, not social proof.

**5 headlines**
1. You cook at work. Keep the receipts.
2. Walk into your review with the proof already written.
3. The career logbook that remembers your wins so you don't have to.
4. AI for your performance review that refuses to make things up.
5. Stop reconstructing six months of impact the night before your review.

**5 subheadlines**
1. Capture wins in seconds, strengthen them with grounded AI, and turn them into review drafts, promo cases, and resume bullets.
2. A two-minute weekly habit that quietly compounds into a promotion case.
3. Private by default. Useful on day one. No integrations required.
4. Grounded only in your own work — it sharpens your wording, it never invents your metrics.
5. From scattered Slack messages and PRs to a review-ready record.

**5 short taglines**
1. Keep the receipts.
2. Proof, not memory.
3. Your work, on the record.
4. Receipts for your best work.
5. Evidence beats effort.

**5 one-line descriptions**
1. Cookd is a private logbook that turns your everyday wins into review drafts, promo cases, and resume bullets.
2. A career evidence tool with AI that's grounded only in what you actually did.
3. Capture work wins continuously; let AI shape them when review season hits.
4. The honest "brag doc" app — structured capture, grounded AI, PDF export.
5. Turn six months of scattered impact into a record you can actually use.

**3 short elevator pitches**
1. *(15s)* "Most people do far more good work than they can remember at review time. Cookd is a private logbook for your wins — paste a Slack message or PR, and it becomes structured evidence you can turn into a review draft or promo case. The AI only uses what you actually did; it never makes things up."
2. *(plain)* "You know how every review you scramble to remember what you did for six months? Cookd is where you keep that as you go, in two minutes a week, so the brag doc writes itself when you need it."
3. *(dev-flavored)* "It's a brag doc that doesn't rot. Quick-capture from your PRs and notes, grounded AI to tighten the STAR wording and flag gaps, and a promo-readiness map against your company's leveling rubric. Works fully offline-of-AI too."

**3 longer product descriptions**
1. *(general)* "Cookd helps you capture work wins as they happen — with light situation/action/result structure, impact category, metric, skills, people, and evidence links — organized by project and review cycle. When you need to make your case, it generates performance-review drafts, promotion-readiness reports, resume bullets, and weekly manager updates, with live preview and PDF export. The AI is deliberately conservative: grounded only in your own wins, it sharpens wording and flags what's missing but never fabricates a number. It's private to you and fully usable even with AI turned off."
2. *(engineer)* "If you've ever read Julia Evans' brag-doc post, nodded, started a doc, and abandoned it — Cookd is the version that sticks. Paste a merged PR or a Slack thread and Quick Capture drafts a structured win. Strengthen-a-win tightens your STAR wording and flags missing evidence. Promotion prep maps your wins onto your ladder's competencies — paste your company's actual rubric — and shows coverage and gaps. Then export a clean review draft or promo packet. Grounded only in your own work; deterministic fallback when you don't want to use AI at all."
3. *(career/outcome)* "Reviews and promotions reward the work you can *articulate*, not the work you did. Cookd closes that gap. It's a quiet, private habit — a couple minutes a week — that builds into a record of your real impact, including the invisible work that never shows up in a ticket. When the conversation matters, you walk in with the evidence already organized and the wording already drafted."

**5 pain-focused angles**
1. The night-before-review scramble — and why memory is a terrible evidence base.
2. Invisible work (mentoring, unblocking, quiet fixes) that never gets rewarded.
3. Getting under-leveled because you couldn't articulate impact you actually had.
4. Watching someone louder take credit for outcomes you drove.
5. The resume refresh where you stare at a blank "accomplishments" section.

**5 benefit-focused angles**
1. Walk into any review/promo/raise already prepared.
2. Two minutes a week instead of a weekend of reconstruction.
3. A promotion-readiness map against your real rubric, with the gaps named.
4. Review draft, promo packet, and resume bullets from one record.
5. A private record that's yours — portable across jobs and managers.

**5 proof / demo angles**
1. The `/example` brag doc: real-looking output, every line traceable to a win.
2. Side-by-side: a raw pasted Slack message → a structured, strengthened win.
3. "Watch the AI *refuse* to add a metric I didn't give it" (honesty demo).
4. A promo-readiness screen showing strong/thin/none coverage per competency.
5. The same record exported four ways (review draft, packet, bullets, update).

**5 contrarian / discussion-first angles**
1. "Most AI career tools are lying for you. That's the problem, not the feature."
2. "Brag docs don't fail because they're a bad idea — they fail because nobody keeps them. Here's the habit design that fixes it."
3. "Your performance review is an information-retrieval problem, not a writing problem."
4. "Promotions reward articulation, not effort. That's unfair — so instrument for it."
5. "I built an AI feature whose main job is to say 'I don't know that — add it yourself.'"

---

## 4. Channel strategy

Reality check for a solo builder: you cannot run all of these well. The plan
ranks them. **Tier 1 (do now):** Eastbase Lab + X + LinkedIn + Reddit/HN for
discrete drops. **Tier 2 (do as content accrues):** SEO/blog, Indie Hackers,
dev.to. **Tier 3 (only when ready):** Product Hunt, ads, outreach, partnerships.

### Eastbase Studio Lab — **Tier 1, primary hub**
- **Suitable:** Yes. It's your owned channel and the home for long-form. Every
  other channel repurposes from here.
- **Why:** Builds durable trust and SEO equity under your brand; no algorithm
  risk; positions Cookd inside the Eastbase portfolio.
- **Works:** Engineering notes, honest-AI deep dives, build-in-public, dogfooding
  reports, practical career guides. The honest-AI design story is your best Lab
  asset.
- **Avoid:** Thin "announcement" posts with no substance; SEO-stuffed listicles.
- **Frequency:** 1 substantial post every 1–2 weeks.
- **Example posts:** "Designing an AI feature that refuses to lie," "The brag doc
  that doesn't rot: habit design for career logging," "Why Cookd works with AI
  turned off."
- **Effort:** High per post (3–6 hrs). **Impact:** High, compounding.

### X / Twitter — **Tier 1**
- **Suitable:** Yes, strongly — dev + build-in-public + indie audiences live here,
  and the "keep the receipts" brand is X-native.
- **Why:** Best fit for build-in-public, honest-AI takes, and short demo clips/
  screenshots; good for reaching engineers and other builders.
- **Works:** Short opinionated takes, before/after screenshots, GIFs of Quick
  Capture, build updates, threads repurposed from Lab posts.
- **Avoid:** Engagement-bait, fake metrics, over-hashtagging, "🚀 launching" with
  nothing to show.
- **Frequency:** 3–5×/week (mix of standalone + repurposed).
- **Example posts:** see §7. **Effort:** Low–medium. **Impact:** Medium–high
  (your most likely first-traction channel).

### LinkedIn — **Tier 1**
- **Suitable:** Yes — this is literally a career/performance-review tool; the
  audience and context match perfectly.
- **Why:** Review/promo pain is a LinkedIn-native topic; reaches ICs and managers
  beyond the dev bubble; good for the career-education pillar.
- **Works:** First-person career lessons, "how to write your self-review" guides,
  the invisible-work angle, honest take on AI in careers. Slightly more polished
  than X but still human.
- **Avoid:** Corporate hustle voice, humble-bragging, "thrilled to announce."
  Soften the slangy "Cookd / you cooked" framing here — lead with the value.
- **Frequency:** 2–3×/week.
- **Example posts:** "The work that never makes it into your review," "A 2-minute
  weekly habit that changed how my reviews go."
- **Effort:** Low–medium. **Impact:** Medium–high.

### Reddit — **Tier 1 for learning, discussion-first only**
- **Suitable:** Conditionally. Great for audience insight and the occasional
  well-placed share; hostile to promotion. See full strategy in §8.
- **Why:** r/ExperiencedDevs, r/cscareerquestions, etc. discuss exactly this pain
  constantly — but will remove anything that smells like an ad.
- **Works:** Genuine discussion posts, answering questions, sharing a free
  template, occasional "I built this, feedback?" in the right subs only.
- **Avoid:** Link-dropping, multi-sub blasting, replying to every thread with
  your product.
- **Frequency:** Comment regularly; *post* rarely (1–2×/month max, value-first).
- **Effort:** Low–medium. **Impact:** Medium (and high for product feedback).

### Hacker News — **Tier 1 for a single Show HN, opportunistic otherwise**
- **Suitable:** Yes, carefully. The brag-doc topic and "honest AI" stance can
  resonate; HN is brutal about hype and privacy.
- **Why:** Engineer-dense, values the contrarian honest-AI framing and the
  works-without-AI design. One good Show HN can deliver your first cohort.
- **Works:** A single "Show HN: Cookd – a private brag doc with AI that won't
  invent your metrics," plus genuine comments on relevant threads. The
  engineering write-up ("AI that refuses to lie") could earn a front-page slot
  on its own merits.
- **Avoid:** Re-posting; defensiveness in comments; any whiff of fabricated AI
  output (HN will test that immediately).
- **Frequency:** One Show HN at launch; otherwise comment when relevant.
- **Effort:** Medium (prep). **Impact:** High variance — could be your best day
  or a quiet one. Worth one honest shot.

### Indie Hackers — **Tier 2**
- **Suitable:** Yes — build-in-public and Eastbase Studio story fit the audience.
- **Why:** Supportive of solo builders; good for the studio narrative and
  milestone posts; modest direct traffic but useful relationships.
- **Works:** Build logs, revenue/learning transparency (only real numbers),
  "building a portfolio of products" Eastbase angle.
- **Avoid:** Pure launch spam. **Frequency:** 1–2×/month. **Effort:** Low.
  **Impact:** Low–medium.

### Dev.to / Hashnode / Medium — **Tier 2, syndication only**
- **Suitable:** Yes for the engineering posts — as *canonical-tagged
  syndication* of Lab articles, not primary.
- **Why:** Extra distribution and backlinks for the technical pillar with low
  marginal effort.
- **Works:** "Designing an AI feature that refuses to lie," Next.js 16 / AI SDK
  build notes, "graceful AI degradation" patterns.
- **Avoid:** Duplicating non-technical/marketing posts here; skipping
  `canonical_url` (hurts SEO).
- **Frequency:** Mirror 1–2 technical Lab posts/month. **Effort:** Low.
  **Impact:** Low–medium.

### SEO / blog content — **Tier 2 now, compounding bet**
- **Suitable:** Yes — this category has real evergreen search intent ("brag
  document template," "self-review examples," "how to get promoted engineer").
- **Why:** It's the most durable acquisition channel for a low-touch prosumer
  tool, but it's slow (3–6+ months). Start now, expect returns later.
- **Works:** Practical guides + templates that rank and naturally lead to the
  product. See §10. **Avoid:** Keyword stuffing, thin AI-spun pages, chasing
  head terms you can't rank for.
- **Frequency:** Bake SEO into the Lab cadence (most Lab guides double as SEO).
- **Effort:** Medium. **Impact:** High long-term.

### Communities / forums — **Tier 2**
- Relevant: r/ExperiencedDevs, r/cscareerquestions, r/EngineeringManagers,
  r/PerformanceReview-adjacent threads, Rands Leadership Slack, dev Discords,
  women-in-tech career communities, the Pragmatic Engineer comment sphere.
- **Works:** Helpful participation; share the free template/guide when on-topic.
- **Avoid:** Joining only to promote. **Effort:** Low–medium. **Impact:** Medium.

### Direct outreach — **Tier 3, reframed (see §13)**
- Not for cold-DMing end users (spammy, low yield for a low-ACV prosumer tool).
- *Is* worth it for **creators/curators**: career-content writers, eng-management
  newsletters, bootcamp career services. **Impact:** Medium if selective.

### Partnerships / integrations — **Tier 3, later**
- **Suitable:** Not yet (no integrations in MVP). Future: a Slack/GitHub capture
  integration is itself a marketing event when it ships. Content partnership with
  a career newsletter is the nearer-term version. **Impact:** Medium, deferred.

### Newsletter / email — **Tier 2, start collecting now**
- **Suitable:** Yes. Even pre-launch, capture emails (waitlist / "notify me").
  Post-launch, a low-frequency "review-season prep" newsletter fits the seasonal
  pain perfectly.
- **Works:** Monthly Eastbase studio note + Cookd career tips around review
  seasons (Q1/Q3 peaks). **Effort:** Low. **Impact:** Medium, owned audience.

### YouTube / video — **Tier 3, optional**
- **Suitable:** Only one asset is worth it early: a **60–90s silent screen-capture
  demo** (Quick Capture → strengthen → export) used on the landing page, X, and
  Product Hunt. Skip a YouTube channel. **Effort:** Medium one-time. **Impact:**
  Medium (conversion aid more than a channel).

### Paid ads — **Tier 3, hold (see §14).**
- Not until the landing page converts organically and pricing is live.

---

## 5. Content pillars

Five pillars, chosen for *this* product (honest-AI + career-evidence + solo
build + dogfooding). Each repurposes across channels.

### Pillar 1 — Career evidence & self-advocacy (problem education)
- **Purpose:** Own the "how do I prove my impact" conversation; top-of-funnel.
- **Audience:** Engineers/ICs/managers facing reviews and promos.
- **Best channels:** LinkedIn, Reddit, SEO/Lab, X.
- **Example topics:** brag docs that don't rot; the invisible-work problem;
  self-review writing; promo packets; articulation > effort.
- **Why it works:** Pulls in people with the pain *before* they're tool-shopping,
  and you can help genuinely without selling.

### Pillar 2 — Honest AI (the signature pillar)
- **Purpose:** Differentiate hard; convert AI-skeptics; build trust. This is your
  wedge and it maps directly to your personal "AI value, not hype" positioning.
- **Audience:** Engineers, AI-skeptical knowledge workers, HN/Reddit.
- **Best channels:** Lab, HN, X, dev.to.
- **Example topics:** "an AI feature designed to refuse"; grounding rules; why it
  works with AI off; how fabrication-prone resume tools backfire in real reviews.
- **Why it works:** Contrarian and credible; nobody else in this category leads
  with "our AI won't lie for you."

### Pillar 3 — Build-in-public / Eastbase Studio
- **Purpose:** Distribution via the builder audience; ties Cookd to the studio.
- **Audience:** Indie builders, other devs, X/IH.
- **Best channels:** X, Indie Hackers, Lab.
- **Example topics:** building a billing/observability/AI layer solo; env-flagged
  everything; shipping a polished MVP without a team; the studio model.
- **Why it works:** Builders amplify builders; honest progress earns goodwill.

### Pillar 4 — Engineering notes (technical depth)
- **Purpose:** Earn respect from the engineer ICP; SEO for technical terms.
- **Audience:** Senior engineers (your peers and your buyers).
- **Best channels:** Lab → dev.to/Hashnode syndication, HN, X.
- **Example topics:** Next.js 16 server actions + AI SDK; deterministic AI
  fallbacks; grounded `generateObject` with Zod; design-system "Editorial
  Archive" build.
- **Why it works:** Demonstrates the craft you're selling; the buyer *is* the
  reader.

### Pillar 5 — Dogfooding reports
- **Purpose:** Proof without users — *you* are the first credible case study.
- **Audience:** Everyone skeptical that the habit works.
- **Best channels:** Lab, LinkedIn, X.
- **Example topics:** "I logged every win for a quarter — here's what my review
  looked like"; what Cookd surfaced that I'd have forgotten; gaps it found in my
  own promo case.
- **Why it works:** Honest first-person evidence beats testimonials you don't
  have yet.

---

## 6. Long-form content plan (Eastbase Studio Lab)

Ten articles, ordered by leverage. Each lists target reader, main point,
outline, CTA, repurposing, and type. Prioritize #1–#4 — they build trust fastest
and each spins off a week of social content.

### Article 1 — "I built an AI career tool whose main job is to say 'I don't know'"
- **Type:** Opinion + engineering (Pillar 2). **Reader:** Engineers, AI-skeptics.
- **Main point:** Honest, grounded AI is more useful for high-stakes career
  writing than impressive-sounding AI that fabricates.
- **Outline:** the fabrication trap in AI resume/review tools → why a made-up
  metric is a *liability* in a real review → Cookd's grounding rules (only your
  data, never invent, ask instead) → the deterministic fallback → screenshots of
  the AI refusing to add a number → what this costs in "wow" and why it's worth it.
- **CTA:** Try the example brag doc; start your own record.
- **Repurpose:** X thread (the "refusal" screenshots), LinkedIn essay (trust
  angle), HN Show-adjacent comment, dev.to syndication.

### Article 2 — "The brag doc that doesn't rot"
- **Type:** Practical guide + product lesson (Pillars 1+3). **Reader:** Anyone
  who started a brag doc and abandoned it.
- **Main point:** Brag docs fail on *habit*, not concept; design for capture
  friction and seasonal recall.
- **Outline:** Julia Evans' brag doc, and why yours died → the three failure
  modes (friction, formlessness, recall) → capture-in-seconds, light structure,
  weekly nudge, review-cycle organization → how Cookd encodes each.
- **CTA:** Start a record in two minutes.
- **Repurpose:** LinkedIn carousel-style post, X thread, Reddit discussion seed
  (§8).

### Article 3 — "Your performance review is a retrieval problem, not a writing problem"
- **Type:** Opinion (Pillar 1). **Reader:** ICs/managers who dread reviews.
- **Main point:** The hard part isn't writing well; it's *remembering* what you
  did. Solve retrieval and the writing gets easy.
- **Outline:** the night-before scramble → memory as a bad evidence base →
  invisible work decays fastest → instrument capture as you go → AI as the
  *shaper*, not the *source*.
- **CTA:** Example doc + signup. **Repurpose:** LinkedIn (strong), X, newsletter.

### Article 4 — "Shipping a polished solo SaaS MVP: the Eastbase build log for Cookd"
- **Type:** Build-in-public (Pillar 3). **Reader:** Indie builders, devs.
- **Main point:** How one person shipped capture + grounded AI + billing +
  observability + admin, all env-flagged and degradable.
- **Outline:** the stack (Next.js 16, Drizzle, BetterAuth, AI SDK/Gemini, Lemon
  Squeezy) → the "everything optional, fails open/graceful" principle → what I cut
  from the MVP and why → the studio model.
- **CTA:** Follow the build; try Cookd. **Repurpose:** Indie Hackers post, X
  thread, dev.to.

### Article 5 — "The work that never makes it into your review (and how to catch it)"
- **Type:** Problem education (Pillar 1). **Reader:** ICs, especially "glue work"
  doers. **Main point:** Mentoring/unblocking/process fixes are high-value and
  systematically forgotten.
- **Outline:** taxonomy of invisible work → why it disappears → a capture habit
  that catches it → categorizing impact so it shows up at review time.
- **CTA:** signup. **Repurpose:** LinkedIn (very strong here), X, Reddit.

### Article 6 — "How to write a self-review that doesn't undersell you (with examples)"
- **Type:** Practical guide / SEO (Pillar 1). **Reader:** review-season searchers.
- **Main point:** A repeatable structure (STAR + metric + impact category) beats a
  blank page. **Outline:** common self-review mistakes → STAR with a real metric →
  before/after examples → how to assemble from a log → template.
- **CTA:** Free template → signup. **Repurpose:** evergreen SEO, LinkedIn,
  newsletter around review season.

### Article 7 — "Mapping your wins to a promotion rubric: a worked example"
- **Type:** Practical guide (Pillars 1+4). **Reader:** engineers eyeing promo.
- **Main point:** Promotions are decided against a competency rubric; map your
  evidence to it and find the gaps *before* your manager does.
- **Outline:** how leveling rubrics work → coverage vs gaps → a worked mapping →
  what "thin" evidence looks like and how to strengthen it → Cookd's readiness
  view + custom rubric. **CTA:** signup. **Repurpose:** LinkedIn, X, Reddit
  (r/ExperiencedDevs gold).

### Article 8 — "I tracked every win for a quarter. Here's what my review looked like." (dogfooding)
- **Type:** Dogfooding report (Pillar 5). **Reader:** skeptics of the habit.
- **Main point:** Honest first-person account — what it surfaced, what I'd have
  forgotten, what it didn't help with.
- **Outline:** my setup → the two-minute weekly habit → surprises (forgotten
  wins, thin categories) → the generated draft vs what I'd have written cold →
  limitations. **CTA:** start your own quarter. **Repurpose:** X thread,
  LinkedIn, the most authentic launch asset you have.

### Article 9 — "Designing 'Editorial Archive': giving a career tool a memorable look" (engineering/design)
- **Type:** Engineering/design notes (Pillar 4). **Reader:** devs/designers.
- **Main point:** Why a brag-doc tool leans into a ledger/letterpress aesthetic
  and how it's built (Fraunces, brass tokens, grain utilities, shadcn base-nova).
- **CTA:** soft. **Repurpose:** X (visuals), dev.to, designer communities.

### Article 10 — "Why Cookd works with the AI turned off" (technical/opinion)
- **Type:** Engineering + opinion (Pillars 2+4). **Reader:** privacy/AI-skeptics,
  engineers. **Main point:** Deterministic fallbacks for every AI flow → the
  product isn't a thin GPT wrapper; AI is an enhancement, not a dependency.
- **Outline:** the wrapper critique → fallback design per flow → what you lose/keep
  without a key → the privacy upside. **CTA:** signup. **Repurpose:** HN, X,
  dev.to.

> Backlog (write as needed): "Promo packet template," "STAR method for
> engineers," "Resume bullets from real work (without lying)," "Quarterly career
> review with yourself."

---

## 7. Social content plan (X + LinkedIn)

Natural, human, not over-polished. No fake metrics. "Link" = product link, "Lab"
= article link, "none" = pure value/no link (best for reach).

| # | Angle | Format | Supports | Link? | Platform |
| --- | --- | --- | --- | --- | --- |
| 1 | "Most AI career tools lie for you. Mine refuses to add a metric you didn't give it." + screenshot | Screenshot + 1 line | Honest AI | none (reply w/ link) | X |
| 2 | The night-before-review scramble — a short story everyone recognizes | Short narrative | Pain (Pillar 1) | none | both |
| 3 | "Brag docs don't fail because they're a bad idea. They fail because nobody keeps them." → 3 fixes | Thread / post | Habit (Pillar 2/1) | Lab (Art. 2) | both |
| 4 | Quick Capture demo: pasted Slack msg → structured win | 8–12s GIF | Capture | link | X |
| 5 | List of invisible work that never makes it into reviews | List post | Invisible work | none | LinkedIn |
| 6 | "Promotions reward articulation, not effort. That's unfair — instrument for it." | Opinion | Pillar 1 | none | both |
| 7 | Build-in-public: "Everything in Cookd is env-flagged and degrades gracefully. Here's why." | Thread | Pillar 3 | Lab (Art. 4) | X |
| 8 | Before/after: weak win vs strengthened STAR win | Side-by-side image | Strengthen | link | both |
| 9 | Dogfooding: "A win Cookd surfaced that I'd completely forgotten" | Short story | Pillar 5 | none | both |
| 10 | "Your performance review is a retrieval problem, not a writing problem." | Hook + mini-essay | Pillar 1 | Lab (Art. 3) | LinkedIn |
| 11 | Promo-readiness screenshot: strong/thin/none coverage per competency | Screenshot | Promo prep | link | X |
| 12 | "Why I built a career tool that works with the AI turned off" | Short post | Pillar 2 | Lab (Art. 10) | both |
| 13 | The "Editorial Archive" look — why a brag doc should feel like a ledger | Visual post | Pillar 4 | none/Lab | X |
| 14 | Honest status: "Cookd is early. Here's what works today and what's next." | Plain update | Build-in-public | link | both |

Cadence: queue ~3 X + 2 LinkedIn per week from this list; refill from Lab posts.
Voice rule: write like a DM to a smart colleague — no "thrilled to announce," no
emoji-rockets, no manufactured urgency. Soften the slangy "Cookd / you cooked"
framing on LinkedIn.

---

## 8. Reddit strategy

Reddit is **not** a sales channel for Cookd. Treat it as (a) the best place to
*listen* and (b) an occasional, value-first share channel. One promotional misstep
gets you shadow-removed and resented.

**Relevant subreddits (inferable; verify rules per sub before posting).**
- r/ExperiencedDevs — your richest audience; strict, anti-promo, high quality.
- r/cscareerquestions — high volume, review/promo questions constantly.
- r/EngineeringManagers — manager-side framing.
- r/cscareerquestionsEU / regional variants.
- r/jobs, r/resumes — for the resume-bullets use case (resumes is strict).
- r/productivity, r/Notion — for the "system for tracking work" angle.
- r/SideProject, r/indiehackers — for build-in-public/feedback posts (promo-tolerant).

**Posts that get accepted:** genuine questions and discussions; detailed,
generous answers in others' threads; sharing a *free, ungated* template or guide
when directly on-topic; "I built this, brutal feedback welcome" — but only in
SideProject/indie subs, not career subs.

**Posts that get removed:** link-drops to cookd.work; "Check out my app";
duplicate posts across subs; thinly veiled ads disguised as questions; anything
ignoring a sub's self-promo rules.

**3–5 discussion-first post ideas (career subs):**
1. "How do you track your wins through the year for review season — or do you just reconstruct it the night before?" (Pure question; you mostly *listen* and reply.)
2. "What actually goes into a promo packet at your company? Trying to understand how much the rubric matters vs the narrative."
3. "Engineers: how do you make invisible work (mentoring, unblocking) count at review time?"
4. "Anyone else's brag doc die after three weeks? What made one stick for you?"
5. "Self-reviews: do you write metrics-first or narrative-first? Examples welcome."

**2–3 technical/practical sharing posts:**
1. r/SideProject: "I built a private brag-doc tool with AI that refuses to invent your metrics — looking for honest feedback." (Lead with the honest-AI design, link allowed here.)
2. r/ExperiencedDevs (only if a thread invites tools): share the *free template* +
   a one-line mention that you built a tool around it, clearly optional.
3. dev-adjacent: "Designing an AI feature that's allowed to say 'I don't know'" —
   the engineering write-up, framed as a build story, not a pitch.

**How to mention the product without being spammy:** earn it. Add real value
first; mention Cookd only when someone asks "is there a tool for this?" or in an
explicitly promo-friendly sub. One sentence, no link unless asked, disclose that
you built it.

**When NOT to post:** when you have nothing to add but a link; when the sub's
rules forbid self-promo; when you're tempted to post the same thing to five subs;
when you're feeling defensive about earlier criticism.

**Responding to comments:** reply to every substantive comment; thank critics
and ask follow-ups; never argue; treat "I'd just use Notion" as a real data point,
not an attack; admit limitations openly (no integrations, early stage).

**Turning Reddit feedback into product:** log recurring objections (privacy,
effort, "why not Notion") as landing-page FAQ items; turn requested workflows
into roadmap candidates (Slack/GitHub capture is already deferred — Reddit demand
helps you sequence it); harvest the exact *words* people use about their pain and
feed them back into headlines (§3).

---

## 9. Launch plan (phased)

The product is feature-rich but unproven and possibly not yet live (§0). Sequence:
**fix & deploy → soft launch to a friendly audience → public launch.** Do not run
a Product Hunt launch until soft launch confirms the funnel works.

### Pre-launch (≈ weeks 1–4)
**Launch blockers (do first):** confirm site is live and stable; fix sign-in
500s; decide billing on/off; publish a plain-English privacy note; ensure the
`/example` page and a demo asset exist.

**Landing page checklist** (details in §11): clear hero, honest-AI section,
how-it-works, real example, FAQ with objection handling, single primary CTA,
email capture for "not ready yet" visitors, working signup, meta/OG tags + OG
image.

**Waitlist / email capture:** add a lightweight "notify me / get review-season
tips" email capture (even just a form → a list) so traffic from early content
isn't wasted while you stabilize.

**Demo assets:** a 60–90s silent screen-capture (Quick Capture → strengthen →
export PDF); 3–4 clean screenshots (capture, insights, promo readiness, brag
doc); the "AI refuses to add a metric" screenshot; an OG image.

**Initial content:** publish Lab articles #1, #2, #3 (honest-AI, brag-doc habit,
retrieval-problem) before launch so you have substance to point to and repurpose.

**Social proof alternatives (no users yet):** the live `/example` output; the
dogfooding report (§6 #8); the honest-AI engineering write-up; transparent
"here's what's built / what's next." Never fabricate testimonials or counts.

**Community soft validation:** run Reddit discussion posts §8 #1–#4 to pressure-
test the pain language and collect words for your copy.

**Private beta / dogfooding:** you are user zero — log your own wins for the
quarter. Recruit 5–15 friendly engineers (your network) for a private beta;
watch where they drop off; fix onboarding before public launch.

### Soft launch (≈ weeks 5–8)
- **Where first:** your own X + LinkedIn ("I built this, early, would love
  feedback"), Eastbase Lab announcement, Indie Hackers, r/SideProject. *Not* HN
  or Product Hunt yet.
- **Measure:** signup conversion from landing; signup → first win captured;
  first win → first AI generation; week-2 return. (These tell you if the funnel
  works before you spend a launch.)
- **Collect feedback:** a one-question in-app prompt + a "reply/DM me" ask;
  short calls with 3–5 beta users.
- **Avoid:** big paid pushes; HN/PH; over-claiming maturity; adding features
  instead of fixing the funnel.
- **Iterate:** rewrite the hero and FAQ using the exact objections/words you
  collect; fix the worst drop-off step; only then scale.

### Public launch (≈ weeks 9–12, once funnel works)
- **Product Hunt:** worth it *if* the demo, example, and funnel are solid.
  Tuesday–Thursday; line up a handful of genuine supporters (no fake upvotes);
  founder-story angle in the first comment; have the silent demo as the hero
  asset; offer something concrete (e.g., extended Pro trial if billing is on).
- **Show HN:** "Show HN: Cookd – a private brag doc with AI that won't invent
  your metrics." Lead with the honest-AI + works-without-AI angle (HN's catnip).
  Be present all day, answer every comment, stay non-defensive.
- **X / LinkedIn:** a real founder-story thread/post — why you built it, the
  honest-AI stance, what's early. Pin it. Repurpose the dogfooding report.
- **Reddit / community:** the r/SideProject feedback post; helpful presence in
  career subs (no link-dropping); share the free template where on-topic.
- **Eastbase announcement:** a Lab launch post that frames Cookd within the
  studio's "practical, honest products" thesis, linking your other work.
- **Founder/build story angle:** "A senior frontend dev got tired of scrambling
  every review season and built the honest version of a brag-doc tool." Personal,
  specific, no hype.
- **Launch-day checklist:** demo + screenshots ready; example page live; signup
  tested on mobile; analytics events firing (signup, first win, first AI gen);
  privacy note linked; you're free all day to reply; a single clear CTA
  everywhere; pricing correct (or hidden if billing off).

### Post-launch (ongoing)
- **Follow-up content:** "what I learned launching Cookd"; respond to the most
  common objection with a dedicated post.
- **Feature update posts:** each shipped item (Slack/GitHub capture, DOCX export,
  rubric parsing) = one build-in-public post + one Lab note.
- **User feedback posts:** share (with permission) real workflows and requests.
- **Case studies:** once you have a willing user, a real before/after.
- **SEO articles:** publish the §10 guides on a steady cadence.
- **Retention/onboarding:** instrument and fix the first-win drop-off; lean on
  the weekly reflection nudge as the retention loop.

---

## 10. SEO strategy

**Search intent analysis.** Three intent clusters matter:
- **Problem/how-to (top funnel, evergreen):** "how to write a self review,"
  "brag document template," "how to get promoted software engineer," "performance
  review examples," "STAR method examples." High volume, moderate competition,
  strong fit — your guides answer these and lead naturally to the product.
- **Solution/category (mid funnel):** "work accomplishment tracker," "brag doc
  app," "performance review prep tool," "promotion packet template." Lower volume,
  higher intent — target with use-case and product-adjacent pages.
- **Branded/comparison (bottom funnel):** "Cookd," "Cookd vs Notion brag doc."
  Tiny now; grows with awareness.

**Keyword themes (not exhaustive; validate volumes before committing):**
brag document / brag doc · self-review & self-evaluation · performance review
prep · promotion packet / promo doc · getting promoted (engineer) · STAR method ·
work/accomplishment journal · resume bullet points (honest) · competency / leveling
framework · invisible work / glue work.

**Landing page SEO suggestions.** Give the homepage a clear `<title>` and meta
description targeting the category (see §11). Add at least one indexable
**use-case page** beyond `/example` (e.g. `/for-engineers`) so the site ranks for
more than the brand. Ensure OG tags + image. Add `/example` variations later by
role/level (each is a thin but real landing page).

**10–20 blog/article topics (SEO-leaning; overlaps with §6 by design):**
1. How to write a brag document (with a template)
2. Performance review self-evaluation examples for engineers
3. How to get promoted as a software engineer
4. What goes in a promotion packet (with example)
5. STAR method examples for performance reviews
6. How to track your accomplishments at work
7. Self-review mistakes that make you sound less impressive
8. How to make invisible work count at review time
9. Resume bullet points from your actual work (without exaggerating)
10. How to prepare for a performance review in a week
11. Brag doc vs Notion vs spreadsheet: which actually sticks
12. Mapping your work to a competency/leveling rubric
13. Quarterly self-review: a 30-minute career checkup
14. How to ask for a promotion (with evidence)
15. Weekly work journal templates that you'll actually keep
16. What to write in a manager update / status report
17. How managers evaluate impact (and how to give them evidence)
18. AI for performance reviews: useful vs dangerous (the fabrication problem)
19. Glossary: what is a brag document? / promotion packet? / STAR? / leveling?
20. End-of-year review checklist for engineers

**Comparison pages.** One is worth building: **"Cookd vs a Notion/Google Doc
brag doc"** — because the real competitor is DIY, and you can win on honesty
("here's what a doc does better, here's what we do better"). Skip generic
"alternative to [competitor]" pages — there's no single dominant incumbent to
target, so they'd be low-value.

**Alternative-to pages.** Low priority for the reason above. Revisit only if a
specific competitor starts sending you comparison search traffic.

**Use-case pages (build these):** `/for-engineers`, `/for-managers`,
`/performance-review-prep`, `/promotion-prep`, `/resume-bullets`. Each: the
specific pain, the relevant Cookd flow, an example, one CTA.

**Glossary/education pages.** A small `/glossary` (brag document, promotion
packet, STAR, competency framework, self-review) — cheap, evergreen, internally
links to guides and use-case pages.

**Internal linking with Eastbase Studio.** Every Cookd Lab post links back to the
Eastbase Studio hub and to 1–2 related Cookd guides; the Eastbase site links to
Cookd as a portfolio product. Build a simple hub-and-spoke: guides → use-case
pages → signup; engineering posts → studio → other products. This concentrates
authority and helps the whole portfolio.

**What not to waste time on:** keyword stuffing; thin AI-spun pages; chasing
high-competition head terms ("resume builder") you can't rank for as a new
domain; building 15 comparison pages before a single guide ranks; backlink
schemes. Win a few specific guides first, then expand.

---

## 11. Landing page recommendations

The current page is already strong (clear problem section, honest example, good
brand). Recommended improvements, in priority order:

**Hero.** Keep "You cook at work. Keep the receipts." as the brand line, but make
sure the *subhead* states plainly what it is and the honest-AI promise, because
the headline is wordplay. Suggested subhead: *"A private logbook for your work
wins — turned into review drafts, promo cases, and resume bullets by AI that only
ever uses what you actually did."* Keep both CTAs (start / view example).

**Section order (recommended):**
1. Hero (with the clarifying subhead + silent demo GIF or screenshot, not only
   the 3D seal).
2. Problem (existing — strong, keep).
3. How it works (existing 4 steps — keep).
4. **Honest-AI section (NEW)** — the differentiator deserves its own block:
   "Grounded only in your work. It strengthens your wording and flags gaps — it
   never invents a metric. Works with AI turned off." Include the "refusal"
   screenshot.
5. Product preview / example (existing — keep; link to `/example`).
6. Use cases (existing — keep).
7. **Pricing (NEW, only if billing is on)** — Free vs Pro, honest and simple.
8. **FAQ (NEW)** — objection handling.
9. Final CTA (existing — keep).

**Missing sections to add:** honest-AI block; FAQ; pricing (if billing on);
optional silent demo; a one-line "from Eastbase Studio" trust/credibility note
linking the studio.

**CTA strategy.** One primary CTA throughout: *Start tracking wins* (signup).
Secondary: *View example brag doc*. Add an email-capture fallback ("not ready?
get review-season tips") for visitors who won't sign up yet. Don't introduce a
third competing CTA.

**Trust-building elements (no fake proof):** the live example output; the honest-
AI promise + screenshot; "private by default / works without AI"; the privacy
note link; "built by a senior engineer at Eastbase Studio"; transparent "early
access" framing. Avoid fake logos, fake counts, fake testimonials.

**Demo / screenshot suggestions:** silent 60–90s capture→strengthen→export GIF in
the hero or how-it-works; the promo-readiness coverage screenshot; the
before/after strengthened-win image; the AI-refusal screenshot in the honest-AI
block.

**Pricing / free-trial positioning (if billing on).** Be honest and generous:
Free is "useful all year" (10 AI generations/month, plain Markdown export); Pro is
"for review/promo season" (unlimited AI, PDF + formatted export, custom rubrics).
Lead with value per plan, not feature gates. If billing is *off*, omit pricing
entirely rather than implying a price.

**FAQ topics (answer the §2 objections):** Is my data private? Does the AI make
things up? Do I need to connect Slack/GitHub? How is this different from a Notion
doc? Does it work without AI? Is it free? What happens to my data if I cancel?
Who's behind it (Eastbase Studio)?

**Objection handling:** put the "vs Notion doc," "does it hallucinate," and
"privacy" answers literally on the page (FAQ + honest-AI block) — these are your
top three from §2 and Reddit will confirm them.

**SEO title/meta suggestions.**
- `<title>`: *Cookd — Keep the receipts for your best work | Brag doc & review prep*
- `meta description`: *A private logbook for your work wins. Capture in seconds,
  strengthen with grounded AI, and turn it into review drafts, promotion cases,
  and resume bullets. Private by default; works without AI.*
- OG image: the seal + "Keep the receipts" + one-line value prop.

---

## 12. Product-led growth ideas

Be honest about a structural constraint: **Cookd is private and single-user by
design, so classic viral loops (invite teammates, public reports, embeds) do not
fit** — and forcing them would contradict the positioning. Growth here is
content-led and template-led, not loop-led. The ideas that *do* fit:

- **Shareable example outputs (highest fit).** Expand `/example` into a small
  gallery by role/level (engineer, EM, designer; mid/senior/staff). Each is a
  shareable, SEO-friendly artifact that demonstrates value without exposing any
  real user's data. *This is your best PLG asset.*
- **Free "brag doc / self-review" template (lead magnet).** An ungated Notion/
  Google-Doc template or a tiny no-login web "self-review starter." Genuinely
  useful, infinitely shareable on Reddit/LinkedIn, and a natural top-of-funnel for
  the product. Low effort, high leverage.
- **Honest-AI demo as an artifact.** A short shareable clip/screenshot of the AI
  refusing to fabricate — inherently discussion-worthy.
- **Personal year/quarter recap (later).** A private, exportable "your year in
  wins" summary the user can choose to share a sanitized version of (their call,
  never automatic). Seasonal, opt-in, on-brand.
- **Future capture integrations as growth events.** When Slack/GitHub capture
  ships, each integration is a launchable moment and an SEO page ("turn your PRs
  into a brag doc").

**Explicitly NOT recommended** (conflict with private-by-default): public user
profiles, "powered by Cookd" embeds on shared docs, forced invite walls,
leaderboard/benchmark pages built from user data. Skip these.

---

## 13. Direct outreach strategy

**Cold outreach to end users: not recommended.** Cookd is a low-ACV, personal,
prosumer tool. Cold-DMing individuals about their performance reviews is intrusive
and converts poorly. Don't do it.

**Reframe outreach as creator/community partnership** — high-leverage, low-volume:

**Who to contact (curators, not buyers):**
- Career-content creators and newsletter authors in eng/management (e.g.
  Pragmatic Engineer–adjacent writers, eng-management and career newsletters).
- Authors of popular "brag doc" / promotion content who already own this topic.
- Bootcamp and university career-services teams (resume/promo prep relevance).
- Moderators/organizers of dev career communities and Slacks.

**Where to find them:** Substack/newsletter directories, X, LinkedIn, the comment
spheres of the canonical brag-doc posts, dev community Slacks/Discords.

**Pain to lead with:** *their audience's* pain (proving impact at review/promo
time), and a genuinely useful free asset (the template / a guide) — not "please
feature my product."

**3 outreach templates** *(short, specific, no flattery padding):*

1. *Creator, value-first:*
   > "Hi [name] — your piece on [brag docs / promo packets] is the one I send
   > people. I built a free [self-review template / honest-AI brag-doc tool] that
   > follows that approach and works without sending anything to AI. Happy to
   > share it for your readers, no strings — would it be useful? Either way,
   > thanks for the writing."

2. *Career-services:*
   > "Hi [name] — I built a free tool/template that helps people turn their work
   > into review-ready evidence (STAR + metrics, no fabrication). Thought it might
   > help students prepping self-reviews or resumes. Can I send it over for you to
   > evaluate? No cost, no catch."

3. *Community organizer:*
   > "Hi [name] — I run a small studio and built Cookd, a private brag-doc tool
   > with AI that won't invent your metrics. Before sharing anything in [community],
   > I wanted to ask what's allowed — and whether a free template or a 'how I think
   > about review prep' write-up would be welcome rather than a product link."

**Follow-up sequence:** one polite follow-up after ~5–7 days; then stop. Never a
third. Respect a non-reply as a no.

**What to offer:** the free template/guide, an honest walkthrough, early Pro
access — value to *their* audience, not a referral ask.

**What not to say:** no fake urgency, no "revolutionary AI," no inflated claims,
no mass-personalized spam. Disclose you built it.

**Avoiding spam vibes:** ≤5 genuinely-researched contacts per week, each message
specific to that person's work, value before ask, easy opt-out tone.

---

## 14. Ads strategy

**Should you test ads now? No.** Hold until: (1) the site is live and sign-in is
stable, (2) the landing page converts organically at a believable rate, (3)
pricing is live (otherwise you can't measure the conversion that matters), and (4)
at least one piece of content has proven it resonates. Spending before this just
buys expensive proof that the funnel isn't ready.

**When ready, best channels (in order):**
- **Reddit Ads** to r/ExperiencedDevs / r/cscareerquestions — closest match to
  the ICP and pain, relatively cheap.
- **X Ads** promoting your single best-performing organic post (not the homepage).
- **Google Search** on high-intent bottom-funnel terms ("brag document template,"
  "performance review prep") *only* once a guide already ranks adjacent — small,
  exact-match.
- Skip Meta/Instagram/TikTok — wrong intent for this audience.

**Minimum budget test:** ~$100–$200 total across 1–2 weeks on one channel, one
audience, one creative/post. Treat it as a *signal* test, not a growth lever.

**What to promote:** your best-performing **article or post** (e.g. the honest-AI
piece or the brag-doc-habit guide), or a **use-case page** — never the bare
homepage cold. Send paid traffic to proven content.

**Conversion to measure:** email capture or signup-with-first-win (not raw
clicks). If billing is on, secondarily watch signup → activation. A click that
never captures a win is worthless here.

**When to stop:** if cost-per-meaningful-action is wildly above what a free
prosumer tool can sustain after a fair test, stop and go back to content.

**When to scale:** only after a channel shows repeatable, sane cost-per-activation
*and* you see week-2 retention from those users — scale slowly, 2× at a time.

**What not to boost:** the homepage cold; anything with no clear next action; the
slangy brand line on its own; posts with no proven organic engagement.

---

## 15. Metrics & tracking

You already have PostHog + Sentry wired (env-flagged) — turn PostHog on for
launch. Track few things well.

**North-star metric:** **Weekly active capturers** — users who capture ≥1 win in
a given week. The entire product thesis is "a habit that compounds"; this measures
the habit directly. (Secondary NSM once monetizing: paying users who stay active.)

**Awareness:** impressions (X/LinkedIn), unique site visits, social engagement
(saves/replies > likes), referral traffic by source, Lab article views.

**Activation:** signup rate (visit → account); **signup → first win captured**
(the key activation event); first AI generation; reached the "aha" (generated a
brag doc or readiness report).

**Retention:** week-2 / week-4 return; weekly-active-capturer rate; reflection-
nudge → action; feature adoption (insights, promo prep, exports).

**Revenue (only when billing on):** Free → Pro conversion; Pro MRR; monthly vs
annual mix; churn / cancel-but-resume; CAC (only if running ads).

**Content:** article views, scroll/read depth, Lab → signup clickthrough, link
clicks per post, comments/replies, saves/bookmarks, newsletter signups.

**3–5 leading indicators (predict the NSM):**
1. Signup → first-win-captured rate (activation quality).
2. Weekly reflection/nudge engagement (habit forming).
3. New Lab article → signup clickthrough (content→product fit).
4. Week-2 return rate of new signups.
5. Reddit/X discussion engagement on pain-led posts (top-of-funnel resonance).

**What NOT to overvalue:** raw signups (a signup that never logs a win is noise);
likes/impressions without saves or clicks; HN/PH spike traffic (vanity unless it
activates); follower count; total registered users vs *active capturers*.

---

## 16. 30 / 60 / 90-day action plan (solo-realistic)

Assumes ~5–8 focused hours/week on marketing alongside building. Dates anchored
to today (2026-06-21).

### Days 0–30 (by ~late July 2026) — Foundation
- Resolve §0 blockers: confirm live + sign-in works; publish privacy note; decide
  billing on/off.
- Finalize positioning + messaging (§2–3); rewrite hero subhead + add honest-AI
  block + FAQ to the landing page (§11).
- Turn on PostHog; instrument signup, first-win, first-AI-gen events.
- Write + publish Lab articles #1 (honest-AI) and #2 (brag-doc habit).
- Set up X + LinkedIn posting cadence; post 6–8 from §7 (no link pressure yet).
- Start dogfooding: log your own wins weekly (you're case-study #0).
- Run Reddit discussion posts §8 #1, #3 (listen, collect pain language).
- Stand up email capture.

### Days 31–60 (by ~late Aug 2026) — Content + early users
- Publish Lab #3 (retrieval problem) and #6 (self-review guide / SEO).
- Recruit 5–15 friendly beta users; do 3–5 feedback calls; fix the worst
  onboarding drop-off.
- Build the free template lead magnet (§12) + one use-case page (`/for-engineers`).
- Begin SEO foundation: ship 2 guides from §10; set up internal links to Eastbase.
- Keep social cadence (3 X + 2 LinkedIn/week), now repurposing Lab posts with
  links.
- Syndicate one technical post to dev.to (canonical).
- Refine landing copy using collected objections/words.

### Days 61–90 (by ~late Sep 2026) — Launch + scale content
- Soft launch (X/LinkedIn/IH/r/SideProject) once funnel metrics look sane.
- Public launch: Show HN + Product Hunt (if funnel proven) + Eastbase launch post
  + founder story.
- Publish the dogfooding report (#8) as the launch's authenticity asset.
- Publish 2–3 more SEO guides; add `/for-managers` + `/glossary`.
- Start creator/community outreach (§13), ≤5/week.
- *Only if* funnel converts: a $100–$200 ads signal test on the best post (§14).
- Write the first real case study if a willing user emerges.

---

## 17. Content calendar (4 weeks, lightweight)

CTA default = "View the example → start your record," except where noted. Effort
in focused hours.

**Week 1 — Honest-AI foundation**
- *Write:* Lab Article #1 "AI that says 'I don't know'." (Effort: 4–6h)
- *Post:* X #1 (refusal screenshot, no link); LinkedIn #6 (articulation > effort).
- *Reddit:* discussion post §8 #1 (listen).
- *Repurpose:* none yet (article publishes end of week → seeds Week 2).
- *CTA:* soft (example page).

**Week 2 — Brag-doc habit**
- *Write:* Lab Article #2 "The brag doc that doesn't rot." (4–6h)
- *Post:* X #3 thread (link to Art. #2); LinkedIn #2 (review-scramble story); X #4
  (Quick Capture GIF, link). (2h)
- *Repurpose:* Article #1 → X thread + LinkedIn essay + dev.to syndication.
- *CTA:* signup (from the thread).

**Week 3 — Invisible work + proof**
- *Write:* Lab Article #5 "Work that never makes it into your review." (3–5h)
- *Post:* LinkedIn #5 (invisible-work list); X #9 (dogfooding: forgotten win); X
  #11 (promo-readiness screenshot, link). (2h)
- *Reddit:* §8 #3 (invisible work) — value-first.
- *Repurpose:* Article #2 → LinkedIn carousel-style post + X thread.
- *CTA:* example → signup.

**Week 4 — Retrieval problem + soft proof**
- *Write:* Lab Article #3 "Performance review is a retrieval problem." (3–5h)
- *Post:* LinkedIn #10 (link to Art. #3); X #12 (works-without-AI); X #2
  (scramble story). (2h)
- *Build:* free template lead magnet (share on LinkedIn + r/SideProject).
- *Repurpose:* Article #5 → LinkedIn + X; template → Reddit/communities.
- *CTA:* "grab the free template" (email capture) + signup.

Rhythm to keep after week 4: **one Lab post / 1–2 weeks**, each spinning off
~3–5 social posts; 3 X + 2 LinkedIn weekly; 1–2 value-first Reddit posts/month.

---

## 18. Risk analysis

| Risk | Why it applies to Cookd | Mitigation |
| --- | --- | --- |
| **Category feels "nice to have"** | Win-tracking is easy to defer until review season | Lead with the seasonal *event* (review/promo deadline) and the cost of forgetting; time content to review seasons (Q1/Q3); use the dogfooding report as concrete proof |
| **Pain isn't urgent enough day-to-day** | Reviews are 1–2×/year; capture is daily | Sell the *habit* benefit (2 min/week) + seasonal payoff; nudges + weekly reflection do the retention work; SEO catches people at the urgent moment |
| **"I'll just use Notion/a doc"** | The real competitor is DIY and free | Win on habit + structured output + honest-AI + promo mapping; put the comparison literally in the FAQ and a `vs Notion doc` page |
| **AI positioning triggers skepticism** | Market is flooded with hype-y AI resume tools that fabricate | This is your *advantage*: lead with "AI that won't invent your metrics" + works-without-AI; let the honesty be the pitch |
| **Privacy concerns about career data** | Wins are sensitive; AI sends data to Gemini when keyed | Publish a plain privacy note; emphasize single-user/no-sharing/works-with-AI-off; never overstate ("private by default," not "we can't see anything") |
| **Product looks early / unproven** | No users, no tests, MVP | Frame as honest "early access"; use the example + dogfooding as proof; recruit a small beta before public launch; don't fake traction |
| **Reddit rejects promotion** | Career subs are anti-promo | Discussion-first only; value before any mention; share free template not links (§8) |
| **SEO is slow** | New domain, 3–6+ month horizon | Start now, treat as a compounding bet, not a launch lever; rely on social/community for early traffic |
| **Brand wordplay ("Cookd/cooked") misreads** | Slang may read as unserious for a career tool, or confuse some | Always pair the wordplay with a literal subhead; soften slang on LinkedIn; keep the serious "Editorial Archive" visual to signal substance |
| **Engineers prefer to build their own** | Your ICP can DIY | Emphasize the unglamorous parts they won't build (habit design, grounded AI, promo mapping, export polish); the honest-AI engineering write-up earns their respect |
| **Solo bandwidth** | One person, many channels | Stick to the channel tiers; repurpose ruthlessly from Lab; one Lab post seeds a week of social; don't open channels you can't sustain |
| **Single-user limits virality** | No invite/loop mechanics | Accept it: grow via content + template + SEO, not loops (§12); don't bolt on sharing that breaks the privacy promise |

---

## 19. Final recommendations

- **Best initial marketing angle:** *Honest AI for high-stakes career writing* —
  "AI that strengthens your wording but refuses to invent your metrics, and works
  even with AI turned off." It's true, differentiated, and the exact thing your
  ICP is skeptical about. It also *is* your personal positioning.
- **Best first article to write:** Lab #1 — *"I built an AI career tool whose main
  job is to say 'I don't know.'"* Most differentiated, most repurposable, sets the
  trust tone for everything else.
- **Best first X post:** the honest-AI **refusal screenshot** — "Most AI career
  tools lie for you. Mine refuses to add a metric you didn't give it." (no link;
  reply with the example).
- **Best first LinkedIn post:** *"The work that never makes it into your review"* —
  the invisible-work list. Native to LinkedIn, value-first, no hard sell.
- **Best first Reddit discussion post:** r/ExperiencedDevs (or r/cscareerquestions)
  — *"How do you track your wins through the year for review season — or do you
  reconstruct it the night before?"* Pure question; listen and harvest language.
- **Best first community/channel to test:** **X** (build-in-public + honest-AI fit
  + the brand is X-native) — your fastest first-traction loop. Eastbase Lab is the
  hub it all repurposes from.
- **Most important landing-page improvement:** add the **honest-AI section** (with
  the refusal screenshot) and a clarifying **hero subhead**, so the wordplay
  headline is immediately backed by a concrete, differentiated promise.
- **One strategy to avoid:** forcing **viral/invite loops or paid ads early**.
  They fight the private-by-default positioning and burn money before the funnel
  is proven. Grow on content, SEO, and community instead.
- **One high-leverage thing to do this week:** confirm the site is live and
  sign-in works, then publish the honest-AI article and post the refusal
  screenshot to X. If sign-in is broken, fixing it *is* this week's marketing.
```
