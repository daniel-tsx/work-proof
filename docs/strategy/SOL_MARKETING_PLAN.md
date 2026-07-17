# Cookd Product Marketing and Distribution Plan

Status: **current research recommendation** · Last researched: **2026-07-17**

This plan was developed independently from Cookd's existing marketing and
launch documents. It is based on the implemented product, the current user
journey, fresh external market research, and solo-founder constraints. Existing
strategy documents were reviewed only after the independent recommendation was
complete, and only for conflicts or useful operational context.

Evidence labels used below:

- **Verified:** supported by code or a cited source.
- **Inference:** a conclusion drawn from verified evidence.
- **To validate:** an assumption that should drive an experiment, not a claim.

## 1. Executive summary

Cookd is a private career-evidence system. It helps an individual capture wins,
goals, learning, metrics, feedback, and evidence; connect that material to
projects, review cycles, and competency rubrics; then turn it into performance
reviews, promotion packets, raise notes, manager updates, resume bullets, and
other career documents.

The strongest initial ICP is:

> Senior and Staff-track software engineers at mid-size or large companies with
> formal performance reviews and explicit competency ladders—especially those
> within 90 days of a self-review, promotion discussion, manager change, or
> calibration cycle.

Their strongest pain is not writing. It is reconstructing six to twelve months
of fragmented work, proving impact beyond code output, and mapping that evidence
to the criteria a manager or promotion committee will use.

Recommended positioning:

> Cookd is the private career-evidence system for software engineers who need
> to prove their impact at review time.

Recommended value proposition:

> Keep the evidence your next review will ask for, map it to your company's
> expectations, and turn it into a grounded review or promotion case without
> inventing metrics.

The top three distribution opportunities are:

1. **Review-window evidence clinics:** recruit engineers with an imminent
   review and help them turn five messy work bullets plus their company rubric
   into an evidence-gap map and grounded first draft. This is the fastest way
   to test urgency, activation, trust, and willingness to pay.
2. **Manager and career-coach distribution:** managers benefit when reports
   bring organized evidence; coaches benefit from a structured between-session
   record. Small workshops and evidence clinics can produce qualified users
   without requiring a large audience.
3. **Privacy-minimal agent capture:** if validated, let engineers log a reviewed
   work win from Claude, Cursor, Codex, or a terminal without uploading code.
   This reduces the habit burden and creates discoverability in agent and
   developer ecosystems.

Major risks:

- "AI brag-doc generation" is already crowded and frequently free.
- Cookd's strongest implemented differentiation—connected evidence, goals,
  learning, and custom rubrics—is meaningful but not yet unique or externally
  proven.
- The product asks people to store sensitive employer-related information in
  an unknown SaaS.
- The recurring habit is harder than the one-time review output.
- Demand may be intense but episodic, creating seasonal churn and weakening
  subscription economics.
- There is currently no customer proof, no recipient-side loop, and no formal
  activation measurement.
- Promotions remain political and constrained by budgets; Cookd cannot
  credibly promise a promotion or raise.

What should be done first:

> Run a two-week, 10-person Review Evidence Clinic using the current product
> and manually track whether qualified users can move from five messy bullets
> to three reviewed wins and one usable artifact—and whether they would pay for
> that outcome.

Do not start with Product Hunt, paid ads, broad content production, or a major
integration.

## 2. Product and funnel diagnosis

### What was inspected

The research covered the implemented marketing pages, authentication, first-run
dashboard, capture flows, wins, goals, learning, review cycles, promotion
readiness, document generation, exports, AI providers and fallbacks, pricing,
billing, upgrade surfaces, reminders, email infrastructure, legal pages,
analytics, metadata, structured data, machine-readable discovery files, sample
data, and marketing assets.

### Implemented user journey

| Stage | Current experience | Diagnosis |
| --- | --- | --- |
| Discovery | The homepage promises "Two minutes now. A promotion case in December." It has SoftwareApplication and FAQ schema, a public example, pricing, legal pages, metadata, screenshots, a sitemap, robots rules, `llms.txt`, and `ai-discovery.json`. See `src/app/(marketing)/page.tsx`. | Visually strong and specific, but the indexable surface is small. There are no Cookd-domain use-case, comparison, integration, template, research, or documentation pages. |
| Promise | Keep a private work record and turn it into review-ready evidence. | The promise is substantially implemented. It is not merely an AI writing wrapper. |
| Signup | Name, email, password, Turnstile, and optional Google; no credit card. Successful signup redirects to `/dashboard`. See `src/components/auth/auth-form.tsx`. | Reasonable friction, but there is no review-trigger question, review date, role-specific onboarding, or sample experience. |
| First session | The empty dashboard says "Open your record," offering "Catch up your archive" and "Capture one win." See `src/app/(app)/dashboard/page.tsx`. | Good empty-state copy, but the user must infer the shortest path to value. |
| Capture | Users can enter a structured win, use Quick Capture, backfill multiple notes, or paste a messy recap that is separated into wins, goals, and learning. Drafts must be reviewed before saving. See `src/app/(app)/capture/page.tsx` and `src/components/capture/capture-inbox.tsx`. | Stronger than a generic journal. Review-before-save supports the "grounded and user-controlled" position. |
| Product value | Wins can be linked to skills, evidence, people, projects, goals, and review cycles. Users can map evidence to a default or custom rubric and generate seven document types. | The core value is the connected evidence model, not the text generation alone. |
| Output | Performance review, promotion packet, raise discussion notes, resume bullets, LinkedIn highlights, weekly/monthly update, and manager 1:1 prep. Outputs can be edited, copied, downloaded as Markdown, or exported in formatted/PDF form on Pro. See `src/app/(app)/brag-docs/page.tsx` and `src/components/brag-docs/brag-doc-editor.tsx`. | Good breadth. The missing question is whether first-time users reach a useful artifact before losing interest. |
| Return | Weekly or biweekly in-app nudges, reflection, goals, learning synthesis, review-cycle deadlines, and a reminder-email code path. | The archive becomes more valuable over time, but this is a behavior-change product. The reminder cron exists in `vercel.json` and `src/lib/reminders.ts`, but production enablement is not verified. |
| Pay | Free includes manual capture and 10 AI generations/month. Pro is $9.99/month or $99/year, with unlimited AI, custom rubrics, advanced goal/learning coaching, and premium exports. See `src/app/(marketing)/pricing/page.tsx` and `src/lib/billing/plans.ts`. | The strongest pay trigger is likely an imminent review or promotion case, not generic ongoing AI usage. Production billing enablement remains unverified. |
| Share | Users copy or download outputs. There are no private links, invitations, collaboration, public profiles, or referral flows. | Usage currently creates almost no attributable exposure. |
| Exit/control | Individual records can be deleted; complete account deletion is requested through support. | The homepage says users can delete their whole account whenever they want, while the terms direct them to email support. This trust-relevant inconsistency should be resolved before a larger launch. |

### Activation event

The code does not currently define a formal activation event.

Recommended measurement model:

- **Leading activation indicator:** `first_evidence_saved` — the user saves one
  reviewed win within 10 minutes of signup.
- **Canonical activation event:** `first_evidence_set_completed` — within seven
  days, the user saves at least three reviewed wins and generates either a
  review/promotion artifact or a readiness report mapped to a rubric.

The second event is the real activation point because it demonstrates Cookd's
full promise. Saving one note proves the interface works; turning several
approved facts into a useful decision artifact proves the product works.

### Retention mechanism

Retention is based on four reinforcing jobs:

1. Weekly or biweekly capture keeps evidence from disappearing.
2. The accumulated archive becomes more valuable than a new blank document.
3. Goals, learning, and rubric coverage make the record useful before review
   season.
4. Review, promotion, resume, and manager-update outputs reuse the same
   evidence.

The retention risk is that the reward is delayed. Users may understand the
value intellectually but still abandon capture. That makes reminder efficacy,
review-date urgency, and low-friction capture more important than adding more
document formats.

### Willingness-to-pay hypothesis

**Inference:** willingness to pay will be highest when all of these are true:

- a review or promotion decision is within 30–90 days;
- the user has fragmented evidence but no coherent case;
- their company has explicit competencies or leadership principles;
- the resulting artifact is good enough to use with limited editing;
- Cookd's privacy posture clears their employer-data concerns.

The current recurring price is plausible for a high-earning tech IC, but
category alternatives are cheaper or free. Bloomly is $49.99/year,
BragJournal is $50/year, BragBook is $8.99/month, and BragDoc/MyBrag are
currently free or in beta. This makes the $99 annual plan a hypothesis, not an
established market price.

A one-time "Review Sprint" or seasonal pass may better match the trigger, but
it should be tested against the current subscription before changing packaging.

### Major friction

- No guided onboarding or immediate sample output.
- No review-date or promotion-trigger segmentation at signup.
- No import, email forwarding, voice input, browser extension, CLI, API, or
  MCP.
- No private sharing or manager/coach review link.
- No testimonials, case studies, ratings, or independent mentions.
- Employer confidentiality and data-ownership concerns.
- Legal pages still require human review and include operational assumptions.
- The "bragging" frame can feel narcissistic or politically distasteful.
- Users may believe their manager should already track this work.
- Free documents plus ChatGPT/Claude can satisfy low-intensity users.
- The `isPrivate` field can display "Shareable," even though no sharing
  mechanism exists.
- Machine-readable pages say Gemini is the AI engine, while the current
  provider code prefers OpenAI when configured. Compare
  `src/lib/ai/provider.ts` with `public/llms.txt` and
  `public/ai-discovery.json`.

### Existing distribution surfaces

Cookd already has:

- a polished homepage and public example;
- pricing and legal pages;
- strong product screenshots and launch artwork;
- social, PWA, sitemap, robots, and structured metadata;
- machine-readable product files;
- generated documents that users can copy or download;
- transactional email and a reminder-email code path;
- PostHog, Sentry, and Vercel analytics integrations;
- grounded AI and deterministic fallbacks.

What it lacks is more consequential: independent proof, recipient exposure,
ecosystem presence, partner distribution, and content based on original user
evidence.

## 3. Audience segments

| Segment | Pain and trigger | Current alternative | Willingness to pay | Discoverability | Priority |
| --- | --- | --- | --- | --- | --- |
| Senior/Staff-track software engineer with a review or promotion discussion in 30–90 days | Must reconstruct impact, non-code leadership, mentoring, and cross-team work; needs evidence mapped to the next-level rubric | Google Doc/Notion, Slack/Jira/GitHub search, calendar, ChatGPT/Claude | **High relative to category**, if the output is credible and private | LinkedIn, engineering newsletters, career creators, managers, private communities, AI recommendations | **Primary** |
| Mid-level engineer building a Senior case over 6–12 months | Does not know what evidence matters or where rubric gaps exist | Weekly notes, manager 1:1 doc, doing nothing | Medium; urgency is lower but retention potential is higher | Career communities, manager recommendation, role-specific search | Secondary |
| New Senior/Staff engineer or engineer with a new manager | Needs continuity, expectations, and a portable record when organizational memory resets | Personal notes, previous review documents | Medium-high during transition | Manager/coach recommendation, leadership newsletters, LinkedIn | Secondary trigger within primary ICP |
| Engineering manager or tech lead | Needs reports to bring organized evidence and reduce review-writing burden | Shared 1:1 docs, Jira/HRIS, personal notes | Low as direct buyer today; high as influencer/recipient | LeadDev, Rands Leadership Slack, manager newsletters | Influencer, not primary user |
| Product managers, designers, analysts, and operations leads with formal reviews | Similar evidence problem; less code-centric and potentially more praise/decision artifacts | Notion, OneNote, email folders, career journals | Medium | Profession-specific communities and creators | Later secondary ICP |
| Career coach or promotion consultant | Needs clients to maintain evidence between sessions | Worksheets, shared Docs, coaching platforms | Could pay or recommend if workflow supports them | Creator businesses, coaching directories, newsletters | Partner/influencer |
| Job seeker who only needs resume bullets | Wants a one-time writing result | Free generators and general AI | Low | Search and AI assistants | Poor fit |
| Freelancer/consultant seeking a public portfolio | Needs client-facing proof and case studies | Portfolio builders, LinkedIn, Notion | Medium, but Cookd lacks the required public surface | Creator/freelancer communities | Poor fit today |
| HR or People team seeking performance management | Needs multi-user workflows, calibration, administration, compliance, and reporting | Lattice, Culture Amp, Workday, 15Five | Potentially high but completely different product and sales motion | HR marketplaces and sales | Avoid |
| Student, junior engineer, or worker without formal reviews | Pain is hypothetical or infrequent | Notes or nothing | Low | Broad social/search | Avoid |

### User, buyer, recipient, influencer, beneficiary

- **User:** the individual tech IC maintaining the record.
- **Buyer:** usually the same person, using personal funds.
- **Recipient:** manager, skip-level manager, promotion reviewer, mentor, resume
  reviewer, or career coach.
- **Influencer:** manager, respected senior engineer, career creator, coach,
  community operator, or AI assistant recommending a workflow.
- **Beneficiary:** both the user and the manager who must write or advocate for
  the review.
- **Possible later buyer:** learning-and-development or professional-development
  budget owner, but there is no evidence yet that this route is viable.

## 4. Market and competitive research

### Demand evidence

The behavior is real and recurrent:

- Julia Evans' canonical brag-document guide explains that people and managers
  forget work, that broader themes and glue work matter, and that sharing a
  prepared record makes a reviewer's job easier. It also describes workshops
  and paired sessions as useful ways to start the habit.
  [Julia Evans' brag-document guide](https://jvns.ca/blog/brag-documents/)
- A 2025 r/ExperiencedDevs discussion with more than 1,600 votes describes the
  exact workflow: searching Slack and Jira before reviews, shifting to a
  five-minute Friday habit, and tying bullets to company role expectations.
  [ExperiencedDevs discussion](https://www.reddit.com/r/ExperiencedDevs/comments/1n7zuba/a_5_min_weekly_habit_completely_changed_my/)
- A July 2026 software-development discussion shows current alternatives:
  Markdown, Jira/Azure DevOps, contribution logs, spreadsheets, private Notion,
  and AI summaries. It also surfaces the strongest objections: NDAs, data
  breaches, portability, and the belief that discipline—not software—is the
  real problem.
  [Current software-development discussion](https://www.reddit.com/r/softwaredevelopment/comments/1uugepk/how_do_you_keep_track_of_your_work_throughout_the/)
- Amazon employees describe mapping evidence to leadership principles,
  metrics, and artifacts while keeping personal records away from
  company-controlled devices.
  [Amazon employee discussion](https://www.reddit.com/r/amazonemployees/comments/1sj5s7t/how_do_amazonians_document_impact_and/)
- Harvard Kennedy School's 2025 field research found that self-evaluation
  visibility can affect manager ratings and that demographic differences in
  self-rating can carry into reviews. This supports the value of honest
  evidence and structured self-advocacy, but not any promise of promotion.
  [Harvard Kennedy School research](https://www.hks.harvard.edu/faculty-research/policy-topics/gender-race-identity/self-ratings-and-bias-performance-reviews)

### Competitive landscape

| Competitor/substitute | Current wedge | Pricing/evidence | Implication for Cookd |
| --- | --- | --- | --- |
| [BragBook](https://bragbook.io/) | Tech-focused accomplishment timeline, one-click sharing, public profiles, and automatic GitHub, Linear, Jira, Asana, and Dovetail imports | Free for 25 entries; $8.99/month Premium | It owns a stronger integration and recipient-exposure story. Cookd cannot claim "no integrations" as a competitive advantage without framing it as a deliberate privacy boundary. |
| [Bloomly](https://bloomly.cc/) | iPhone-first career journal with voice, share-sheet capture, screenshot/PDF artifacts, email forwarding, role context, reports, testimonials, tools, templates, comparisons, and role pages | Free typed journal; $49.99/year or $12.99/month Pro ([pricing](https://bloomly.cc/pricing/)) | This is the strongest capture and content-distribution competitor. It demonstrates that "career journal" is an understandable category and that capture convenience matters. |
| [BragDoc](https://www.bragdoc.ai/how-it-works) | Privacy-oriented CLI that analyzes Git locally and sends only extracted achievements to the cloud | Free open beta; stated future price of $4.99/month ([pricing](https://www.bragdoc.ai/pricing)) | Git-derived capture and local processing are already claimed territory. Cookd would need a broader, user-controlled evidence model—not another automatic commit summarizer. |
| [MyBrag](https://www.mybrag.app/) | Engineers can log accomplishments from Claude, Cursor, any MCP client, or a REST API; BYO model key | Free public beta | Validates agent-native capture, but removes its novelty. Any Cookd MCP must win on privacy, review-before-save, and rubric mapping. |
| [Bragduck](https://www.producthunt.com/products/bragduck) | Goals/OKRs, AI documents, heatmaps, CLI, GitHub/GitLab/Jira sync | Launched on Product Hunt in 2026 with a free Pro period | Shows that even the combination of goals, documents, and developer integrations is already entering the category. |
| [BragJournal](https://bragjournal.ai/pricing) | Achievements, KPIs, email proof, and evidence-backed documents | $6/month, $50/year, or current $45 early lifetime offer | Competes on lower price and explicit proof. |
| [Redline](https://redlinehq.dev/) | Free, no-account performance-review generator for engineers and managers; local browser storage and stateless AI generation | Free | Makes the final review draft itself a commodity. Cookd must sell the maintained evidence record and rubric coverage, not "AI writes your review." |
| Notion, Docs, OneNote, Obsidian, spreadsheets | Flexible, familiar, portable, often company-approved | Free or already paid for | The primary competitor is often a document plus discipline, not another startup. |
| ChatGPT, Claude, Gemini | Turn pasted notes and a rubric into a draft | Already used and often already paid for | Generic generation is not a defensible premium feature. Cookd must own evidence quality, continuity, source linkage, and workflow. |
| Jira, GitHub, Slack, calendar, email | Contain source material | Already embedded in work | They retain tasks and fragments, but not always the user's narrative, invisible work, learning, influence, or portable career history. |

### Customer-language findings

The recurring language is:

- "I go blank at review time."
- "I search Slack, Jira, GitHub, and my calendar."
- "Five minutes on Friday."
- "Tie it to my company's expectations."
- "My manager cannot remember everything."
- "The small/glue work disappears."
- "I do not want company data in an unknown tool."
- "A manager should already be doing this."
- "Promotion decisions are political."
- "A bullet list I maintain is better than a complex system I abandon."

Cookd should use "evidence," "record," "review," "promotion case," "company
expectations," and "work you approved." It should use "brag" primarily as an
understood search term, not as the emotional center of the brand.

### Market trends

- The market is crowded at the feature level and immature at the proof level.
  Many competitors are 2025–2026 products, free betas, or lightly reviewed
  launches.
- Capture methods are differentiating more than generation: mobile voice,
  share sheets, email forwarding, Git/CLI, Jira/Linear import, and MCP.
- Privacy messaging is common, making vague "private and secure" statements
  table stakes. Specific data boundaries are more valuable.
- Free generators and general AI have compressed the value of standalone
  output generation.
- Review and promotion triggers create real urgency, but they also create
  seasonality.
- Public profiles may work for recruiters and portfolios, but they conflict
  with Cookd's current private, employer-sensitive value proposition.

### Underserved opportunities

1. **Rubric-first evidence rather than generic accomplishment writing.**
2. **Non-code impact:** mentoring, incident leadership, coordination,
   decisions, influence, and operational improvements.
3. **A recipient-ready evidence brief that helps a manager advocate without
   exposing the entire private archive.**
4. **User-selected, local or privacy-minimal capture from developer agents.**
5. **A trigger-based Review Sprint that delivers immediate value before asking
   for a year-round habit.**
6. **Portable evidence when changing managers, teams, or employers.**

No reliable market-size, revenue, competitor-usage, or search-volume figures
were found, so none are asserted here. No discontinued product was found whose
failure provides decisive evidence; current evidence is dominated by rapid new
entry and feature convergence.

## 5. Positioning recommendation

### Category

**Primary category:** private career-evidence system.

**Bridge to known language:** a work record that becomes a brag document,
self-review, or promotion packet.

Avoid leading with "work-memory coach." It is distinctive internally but
requires explanation and can sound like a generic AI assistant.

### One-line positioning

> Cookd is the private career-evidence system for software engineers preparing
> for reviews and promotions.

### Primary value proposition

> Keep the evidence your next review will ask for, map it to your company's
> expectations, and turn it into a grounded case without inventing metrics.

### Ideal homepage message

**Headline:**

> Your promotion case should not depend on memory.

**Supporting message:**

> Cookd keeps a private record of what you shipped, improved, led, and
> learned—then maps that evidence to your company's rubric and drafts the
> review materials from work you approved.

**Primary CTA:**

> Build my evidence record

**Trigger-specific CTA:**

> Prepare for my review

### Three benefit pillars

1. **Capture without ceremony**
   Paste a messy weekly recap and review the wins, goals, and learning Cookd
   finds before anything is saved.
2. **Prove impact against the real criteria**
   Connect work to skills, goals, review cycles, and the competency rubric your
   company actually uses.
3. **Reuse one grounded record**
   Turn approved evidence into a self-review, promotion case, manager update,
   raise notes, or resume bullets without reconstructing the year.

### Differentiation assessment

Cookd's differentiation is meaningful but not yet defensible:

- Better than a blank document because it connects recurring evidence, goals,
  learning, review cycles, and rubrics.
- Better than a generic AI prompt because the output is grounded in stored,
  user-approved facts and deterministic fallbacks exist.
- Better than task trackers for non-code and career-specific context.
- Weaker than several competitors in capture convenience, integrations,
  sharing, and social proof.
- The visual design is distinctive, but design alone is cosmetic
  differentiation in this category.
- Custom rubrics and promotion readiness are the strongest implemented wedge,
  but Bloomly and several adjacent products already score against role context
  or expectations.

### AI's role

AI is a supporting capability, not the category.

The benefit is:

- sorting messy notes;
- asking for missing context;
- mapping evidence;
- synthesizing patterns;
- generating a grounded draft.

"AI-powered" should not be the headline. The target audience already has
access to general AI and increasingly distrusts unsupported output.

### Proof required

Before stronger claims or a broad launch, Cookd needs:

- observed time from signup to first saved evidence;
- observed time to first usable artifact;
- examples showing every output claim traces to approved input;
- a precise data-flow and retention explanation;
- three to five consented case studies or attributable reviews;
- evidence that rubric mapping changes how users prepare;
- evidence of repeat capture across at least two weeks;
- actual paid conversions or clear behavioral willingness-to-pay evidence;
- confirmation of account deletion, billing, reminder, and export behavior.

### Claims to avoid

- "Get promoted."
- "Secure your next raise."
- "Never miss a win again."
- "Automatically captures everything."
- "Enterprise-grade security" without the supporting controls and audits.
- "AI knows what promotion committees want."
- "Bias-free reviews."
- "Proven to improve compensation."
- Any user, revenue, usage, rating, or time-saving number that has not been
  measured.
- "Delete your entire account instantly" until that flow exists.
- "Powered by Gemini" or any model-specific claim that can drift from the
  implementation.

### Repeatable explanation

> It's a private work record that turns my weekly wins into a review or
> promotion case against my company's rubric.

## 6. AI-era implications

### How discovery is changing

A 2026 G2 buyer report says more than half of surveyed B2B software buyers
start with an AI chatbot more often than Google, and that peer reviews become
more influential during evaluation. G2 benefits commercially from this
framing, so its exact figures should be treated cautiously, but the directional
behavior is important.
[G2 2026 AI Search report](https://learn.g2.com/g2-2026-ai-search-insight-report)

For developers specifically, AI use and AI trust are diverging. Stack
Overflow's 2025 survey found 46% of respondents distrusted AI accuracy,
compared with 33% who trusted it.
[Stack Overflow Developer Survey](https://survey.stackoverflow.co/2025/ai)

Traditional organic clicks are also under pressure. Pew observed that users
clicked a conventional result on 8% of Google visits with an AI summary versus
15% without one; only 1% clicked a source inside the summary. Reddit, YouTube,
and Wikipedia were among the most frequently cited sources.
[Pew Research Center](https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/)

### Traditional tactics that still matter

- Technical crawlability and indexation.
- Clear product facts in visible text.
- High-intent use-case, alternative, comparison, and pricing pages.
- Real peer reviews and independent mentions.
- Helpful communities and trusted creators.
- Email lifecycle and triggered reminders.
- Product quality and credible examples.
- Original research and first-party evidence.

### Tactics that need adaptation

- **SEO:** optimize for qualified use and citations, not raw informational
  traffic.
- **Content:** publish first-party experiments, anonymized evidence patterns,
  and real workflow analysis—not generic career advice.
- **Social:** use it to recruit research participants and distribute original
  findings, not to maintain a daily content treadmill.
- **Directories:** prioritize those used by the ICP or AI systems; avoid
  mass-submission campaigns.
- **Product documentation:** make pricing, limits, privacy, AI behavior, and
  current features explicit enough for both humans and agents to compare.
- **Integrations:** treat them as value and distribution surfaces, but only
  where permission and employer-data concerns are manageable.

### Tactics likely to waste time

- Large volumes of generic AI-written "how to write a performance review"
  articles.
- Programmatic role pages that repeat the same advice.
- Daily posting across X, LinkedIn, Reddit, and other platforms.
- Treating `llms.txt` as a ranking mechanism.
- Product Hunt before activation and proof.
- Broad paid social.
- Expensive newsletter sponsorships before activated-user economics are
  known.
- A directory-submission blitz.
- An affiliate program before partners know the product converts.
- Building Jira, GitHub, Linear, Slack, and email integrations simultaneously.

### Becoming discoverable and recommendable by AI systems

1. Correct the current factual drift across the website, `llms.txt`,
   `llms-full.txt`, and `ai-discovery.json`.
2. Create one canonical, dated product-facts page covering who Cookd is for,
   actual features and non-features, current price and limits, privacy and AI
   data flow, export/deletion behavior, example outputs, and last verified
   date.
3. Keep structured data consistent with visible page content.
4. Publish evidence-rich use-case and comparison pages that answer natural
   questions such as:
   - "What should a software engineer track for promotion?"
   - "How do I map accomplishments to a career ladder?"
   - "Brag document app vs Notion."
   - "How to prepare evidence for a Staff-engineer promotion packet."
5. Publish public, sanitized examples with traceable input-to-output
   transformations.
6. Earn independent citations from workshops, newsletters, reviews, GitHub,
   and public resources.
7. Add API/MCP documentation only when an actual integration exists.
8. If agent capture is validated, publish it through npm/GitHub and the
   [official MCP Registry](https://modelcontextprotocol.io/registry/quickstart).
9. Manually monitor 10 representative recommendation prompts monthly across
   ChatGPT, Gemini, Claude, and Perplexity. Record the cited sources, not just
   whether Cookd is mentioned.
10. Track AI referrers and assisted conversions where referrer data is
    available.

Google explicitly says no special AI file or schema is required for AI
Overviews or AI Mode; ordinary SEO fundamentals, visible text, and accurate
structured data remain the foundation.
[Google Search documentation](https://developers.google.com/search/docs/appearance/ai-features)
Therefore, `llms.txt` is useful supplementary documentation, not a primary
distribution strategy.

## 7. Product-led growth opportunities

| Loop | User action and exposure | Recipient value and natural branding | Conversion and measurement | Work | Risk | Priority |
| --- | --- | --- | --- | --- | --- | --- |
| Private evidence brief | User creates an expiring, read-only, sanitized review or promotion brief and sends it to a manager, mentor, or coach | Recipient gets organized evidence and a simpler review conversation. A quiet "Prepared with Cookd" footer is natural; forced branding in the content is not. | `brief_created -> recipient_opened -> recipient_cta_clicked -> signup -> activation` | Medium | Confidentiality, accidental exposure, link forwarding, indexing | **High concept test** |
| Manager/peer evidence request | User requests one specific example of impact or feedback | Recipient can validate an achievement and make the record more credible | Request sent, response rate, accepted evidence, recipient signup | Medium-high | Spam, workplace pressure, harassment, sensitive feedback | Later |
| Promotion Evidence Gap Audit | User runs a private audit against a rubric and optionally shares the gap summary with a mentor | The recipient sees specific evidence gaps rather than a vanity score | Audit completed, save-to-Cookd, signup, mentor referral | Medium | False precision; could imply promotion likelihood | **High utility** |
| Public-rubric template library | User or Cookd applies a properly licensed public engineering ladder to a sanitized example | Searchers and AI agents get a useful, citeable resource; users can clone a structure | Organic landing, template clone, rubric import, activation | Medium | Licensing, stale frameworks, company-specific inaccuracies | Secondary |
| Agent/CLI/MCP capture | User tells an agent to log an approved work win | Exposure occurs in GitHub, npm, the MCP Registry, and agent recommendations; no recipient is required | Install, authentication, first draft, approved save, repeat save | Medium-high | API-token security, source-code leakage, employer policy | **Strategic experiment** |
| Praise-email forwarding | User forwards a kudos email to a private address | Primarily improves lifecycle and evidence quality; little external exposure | Forward received, evidence approved, later artifact generated | Medium | Email content may contain PII or confidential information | Medium |
| Branded export | User sends a PDF or document containing a small Cookd footer | Manager sees the brand, but the artifact is high-stakes and personal | Export, downstream visit using document code | Low | Forced branding may reduce professionalism and trust | Low; never intrusive |
| Explicit referral | Activated user invites a peer to create their own record | Peer gets a practical workflow, not a discount gimmick | Referral sent, signup, activation, paid conversion | Low | Premature before users are genuinely satisfied | Later |
| Public profile/badge/leaderboard | User publishes achievements or a score | Potential recruiter exposure | Public views and signups | High | Directly conflicts with privacy, employer confidentiality, and product position | **Avoid** |

Minimum controls for any recipient loop:

- private by default;
- explicit field-by-field inclusion;
- no raw learning or private notes;
- expiry, revocation, access logs, and `noindex`;
- optional password or email verification;
- no recipient emails without explicit user action;
- no promotion-likelihood score;
- no forced brand mark on paid artifacts.

## 8. Strategy scorecard

These are ordinal judgments, not forecasts. Five is best. For **Ease** and
**Low $**, five means lower burden and lower cost.

| Candidate | ICP | Intent | Fit | Speed | Founder | Ease | Low $ | Scale | Defend | Measure | AI durability | Classification |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Review-window clinic + targeted outreach | 5 | 5 | 5 | 5 | 4 | 3 | 5 | 3 | 3 | 5 | 5 | **Primary** |
| Review Sprint activation/lifecycle | 5 | 5 | 5 | 4 | 4 | 3 | 5 | 5 | 4 | 5 | 5 | **Primary** |
| Manager/coach evidence workshops | 4 | 4 | 5 | 3 | 4 | 3 | 4 | 4 | 4 | 4 | 5 | **Primary** |
| Agent/CLI/MCP capture | 4 | 3 | 4 | 2 | 5 | 2 | 4 | 5 | 3 | 5 | 5 | **Secondary; validate first** |
| High-intent utility + search/answer pages | 3 | 4 | 4 | 2 | 4 | 3 | 5 | 5 | 3 | 5 | 4 | **Secondary** |
| Private recipient brief | 4 | 4 | 5 | 2 | 4 | 2 | 5 | 4 | 4 | 5 | 5 | **Experimental** |
| Event-based Review Sprint packaging | 5 | 5 | 4 | 4 | 4 | 4 | 5 | 4 | 2 | 5 | 5 | **Experimental** |
| Small niche newsletter placement | 4 | 2 | 4 | 3 | 4 | 4 | 2 | 3 | 2 | 4 | 4 | **Experimental only after conversion proof** |
| Product Hunt/Hacker News launch | 2 | 2 | 3 | 4 | 4 | 4 | 5 | 2 | 1 | 4 | 2 | **Avoid for now** |
| Broad Reddit promotion | 4 | 3 | 4 | 3 | 2 | 2 | 5 | 2 | 3 | 2 | 5 | **Avoid** |
| GitHub/Linear/Jira marketplace apps | 4 | 3 | 4 | 1 | 4 | 1 | 2 | 5 | 4 | 5 | 5 | **Avoid for now** |
| Paid LinkedIn/search acquisition | 3 | 3 | 3 | 4 | 4 | 4 | 1 | 4 | 1 | 5 | 3 | **Avoid for now** |
| Generic blog/pSEO volume | 2 | 2 | 2 | 1 | 3 | 2 | 5 | 4 | 1 | 3 | 1 | **Avoid** |

## 9. Recommended marketing strategy

### Primary strategy 1: Review-Window Evidence Clinic

| Element | Recommendation |
| --- | --- |
| Target | Senior/Staff-track engineers with a review, promotion discussion, or new-manager transition within 90 days |
| Customer insight | Urgency appears when the user must assemble evidence, not while casually considering a journaling habit |
| Why Cookd fits | Backfill, structured wins, custom rubrics, promotion readiness, and document generation already support the end-to-end job |
| Why now | Free writing tools have commoditized prose, but the evidence-reconstruction and rubric-mapping problem remains |
| Offer | "Bring five messy work bullets and your company rubric. Leave with an evidence-gap map and a grounded first review draft." |
| Required assets | One focused offer page, privacy/data-boundary explanation, sanitized sample, 90-second demo, clinic worksheet |
| Product changes | None for the first cohort; use the current product manually |
| Execution | Recruit 12 interviewees; select 10 qualified clinic users; observe them; follow up after seven and fourteen days |
| First signal | 1–2 weeks |
| Cost | Very low cash cost |
| Founder effort | Approximately 6–8 hours/week for two weeks |
| Scalability | Moderate initially; high if converted into a self-serve audit, partner workshop, and trigger page |
| Risks | Concierge support can overstate self-serve value; participants may only want a free draft |
| Primary metric | Percentage producing a usable artifact from at least three reviewed wins |
| Continue | At least 6/10 complete the artifact, 4/10 rate it at least 8/10 for real use, and 3/10 pay or make a credible payment commitment |
| Stop/reframe | Fewer than 3/10 complete, or most say a document plus ChatGPT is sufficient |

### Primary strategy 2: Review Sprint activation and lifecycle

| Element | Recommendation |
| --- | --- |
| Target | New signups entering through an imminent review or promotion trigger |
| Customer insight | A blank archive has delayed value; users need to see the complete transformation before being asked to maintain a habit |
| Why Cookd fits | Universal Capture and Backfill can populate several wins quickly |
| Why now | The current empty dashboard presents multiple paths without explicitly guiding the shortest route to value |
| Required assets | Review Sprint onboarding copy, three-win checklist, sample artifact, triggered email sequence |
| Product changes | Ask review date/trigger; guide users through backfilling three wins; automatically suggest the first artifact; instrument activation |
| Execution | Establish current baseline, implement only after clinic evidence, compare cohorts |
| First signal | 2–4 weeks after implementation |
| Cost | Low |
| Founder effort | One to three development days plus analysis |
| Scalability | High |
| Risks | A guided sprint may optimize one-time output while weakening year-round retention |
| Primary metric | `first_evidence_set_completed` within seven days |
| Continue | At least 35% save a first win and at least 20% reach canonical activation, or the new flow doubles a reliable baseline |
| Stop/revise | Most users abandon at rubric/company context, or activated users do not return in week two |

Lifecycle should then transition from urgency to continuity:

- reminder tied to the user's selected cadence;
- monthly evidence-coverage summary;
- 30-day and 7-day review countdown;
- after-artifact prompt to continue the record;
- non-promotional request for one sentence of feedback;
- churn/cancel reason capture.

### Primary strategy 3: Manager and career-coach distribution

| Element | Recommendation |
| --- | --- |
| Target | Engineering managers, senior-engineer coaches, promotion consultants, and small career communities |
| Customer insight | Managers need better evidence from reports; coaches need a durable record between sessions |
| Why Cookd fits | The product turns fragmented notes into evidence and manager-ready outputs without becoming an HR system |
| Why now | Trusted intermediaries matter more as generic AI marketing becomes abundant |
| Required assets | 30-minute workshop, manager checklist, partner landing link, privacy sheet, sample evidence brief |
| Product changes | None initially; private recipient brief only after concept validation |
| Execution | Approach five carefully selected small partners after the first clinic; offer a useful evidence workshop, not an affiliate pitch |
| First signal | 3–6 weeks |
| Cost | Low unless paid sponsorship is used |
| Founder effort | 3–5 hours per workshop including preparation |
| Scalability | Moderate; can become repeatable with a recorded workshop and partner kit |
| Risks | Larger creators may be expensive; manager audiences may not convert to personal buyers |
| Primary metric | Activated users per partner session |
| Continue | Two of five partners agree to a pilot and a session produces at least five qualified signups or three activated users |
| Stop | No partner sees client/member value, or sessions attract general career interest without activation |

### Secondary strategy 1: Privacy-minimal agent capture

Start with demand validation, not code.

The proposed product is not "scan my repository." It is:

> A local skill or CLI that accepts user-selected text or metadata, drafts a
> Cookd entry, shows exactly what will leave the machine, and saves only after
> explicit approval.

Required later:

- scoped API tokens;
- draft-only API;
- revocation and auditability;
- documented data boundary;
- no automatic source-code upload;
- local or BYO-model option where practical;
- npm/GitHub package and official MCP Registry metadata.

Continue only if at least half of agent-using interviewees identify capture
friction as a top objection and a prototype produces repeat saves.

### Secondary strategy 2: High-intent utility and answer visibility

Build one useful acquisition surface, not a content library:

> Promotion Evidence Gap Audit for Software Engineers

Input:

- current level and target level;
- public or pasted rubric;
- five sanitized work bullets;
- optional review date.

Output:

- evidence-covered competencies;
- gaps requiring better proof;
- questions to ask the manager;
- example structure without invented achievements;
- option to save the reviewed inputs into Cookd.

Start as a guided/concierge process. Productize only if it produces activated
users.

### Controlled experiments

1. Private manager/coach evidence-brief prototype.
2. Current subscription versus a one-time Review Sprint offer.
3. Local agent-capture prototype.

### Channels to avoid during the next phase

- A broad public launch.
- Paid social or search.
- Daily posting.
- Direct promotion in r/ExperiencedDevs or r/cscareerquestions. The former
  restricts surveys/advertising, and current r/cscareerquestions moderation
  explicitly removes self-promotional content.
  [ExperiencedDevs rule discussion](https://www.reddit.com/r/ExperiencedDevs/comments/o8ngea),
  [recent cscareerquestions removal](https://www.reddit.com/r/cscareerquestions/comments/1u103tx/removed/)
- Large creator sponsorships.
- Full Jira, Linear, GitHub, Slack, calendar, and email integrations.
- An affiliate program.
- Public profiles, leaderboards, or forced referral mechanics.
- Generic career-advice content.

## 10. SEO, content, social, and agent-visibility plan

### SEO

Meaningful search demand appears to exist, but it is fragmented among:

- brag document templates;
- tracking work accomplishments;
- software-engineer self-review examples;
- performance-review generators;
- promotion packet templates;
- career journals;
- promotion evidence;
- mapping work to a career ladder.

Commercial output terms are crowded by free generators. Informational
questions are especially vulnerable to AI summaries.

Priority surfaces:

1. Software-engineer performance-review use case.
2. Senior/Staff promotion-evidence use case.
3. Company-rubric-to-promotion-case workflow.
4. Interactive Promotion Evidence Gap Audit.
5. Engineering brag-document plus rubric-map template.
6. Honest alternatives page: Cookd vs a document plus ChatGPT/Claude.
7. Honest comparisons with specific competitors only after first-hand product
   evaluation.
8. Integration pages only after the integration exists.

Programmatic SEO is not justified now. Reconsider it only if Cookd develops a
genuinely useful, maintained collection of at least 20 licensed public rubrics
or original benchmark resources with non-duplicative value.

SEO goals should be qualified starts, audit completions, signups, canonical
activations, and cited mentions—not article count or raw impressions.

### Content

Maximum sustainable cadence: two substantive pieces per month.

Recommended formats:

- An anonymized report on where real promotion evidence breaks down, based on
  consented clinic data.
- A teardown of a public engineering ladder, with transparent example mapping.
- A reproducible founder experiment comparing reconstruction from Git, Jira,
  calendar, Slack, and memory.
- A privacy/data-boundary explanation for career-evidence tools.
- A real before/after artifact with every claim tied to supplied evidence.
- A manager guide to evaluating self-review evidence without rewarding
  self-promotion style.
- A review-season field note based on actual user interviews.

Do not publish a benchmark or "what gets engineers promoted" report until
Cookd has real, consented data.

### Social

**Primary platform: LinkedIn.**

Reviews, promotions, manager behavior, career transitions, and professional
identity are native to the platform. It also reaches users, recipients, and
influencers in one place.

Cadence:

- One strong post per week during research.
- Up to two per week when original clinic findings exist.
- One clear action per post: join a clinic, review a sample, answer one
  research question, or run the audit.

Formats:

- anonymized evidence teardown;
- product screenshot showing input-to-output traceability;
- career-ladder mapping;
- founder research finding;
- manager perspective;
- privacy decision.

**Reddit:** use as research and community participation, not promotion. Respond
from genuine experience without linking Cookd unless rules allow and the
product is directly requested.

**X:** optional repurposing for the founder's technical network, no more than
one useful post per week.

**YouTube/video:** one 60–90 second product demonstration and recordings of
useful workshops. Do not start a weekly video channel.

**Product Hunt:** later launch punctuation, not a launch strategy.

### Agent visibility

Priority order:

1. Correct product-fact drift.
2. Publish a canonical factual page.
3. Add accurate examples and use-case pages.
4. Earn independent reviews and citations.
5. Measure recommendation prompts and AI referrers.
6. Publish API/MCP affordances only after product validation.
7. Keep `llms.txt` as supplementary documentation.

The highest-value agent action would be a safe invocation—"create a reviewed
Cookd draft from these user-selected notes"—not merely having an AI assistant
mention the brand.

## 11. Partnership, ecosystem, and integration opportunities

| Category | Concrete targets to investigate | Opportunity | Timing/caveat |
| --- | --- | --- | --- |
| Engineering-promotion creators | [A Life Engineered](https://alifeengineered.com/home), StaffEng/Will Larson, smaller Senior-to-Staff coaches | Audience has direct promotion intent; workshops and evidence resources fit | A Life Engineered currently presents sponsorship budgets starting at $10,000, so paid placement is inappropriate now. Investigate smaller operators first. |
| Engineering newsletters | [Pointer](https://www.pointer.io/), Tidy First, Programming Digest, Tech Lead Digest, LeadDev | Distribution of original research or a genuinely useful clinic | Pitch evidence or education, not a generic product announcement. |
| Manager communities | [Rands Leadership Slack](https://randsinrepose.com/welcome-to-rands-leadership-slack/), LeadDev, local engineering-leadership meetups | Managers are natural recommenders and recipients | Participate only under community rules; workshops should solve a manager problem. |
| Underrepresented-tech communities | Elpha and local women-in-tech or engineering ERGs | Structured evidence may address self-advocacy and visibility problems | Partner around evidence quality, never claims of removing review bias. |
| Career-framework ecosystems | [Progression.fyi](https://progression.fyi/), [Engineering Ladders](https://www.ladders.dev/) | Public, citeable rubrics can power examples and utility content | Respect licensing. Do not scrape or republish frameworks lacking permission. |
| Agent ecosystem | Official MCP Registry, npm, GitHub, Claude/Cursor/Codex workflows | Product value plus registry/repository discovery | Only after scoped API and data-boundary review. |
| Linear | Linear Integration Directory | Strong ICP concentration and directory exposure | Linear lists 250+ integrations but says it generally rejects low-effort or hobbyist apps; most installs require workspace admin. [Linear documentation](https://linear.app/docs/integration-directory). Later only. |
| GitHub | GitHub App and Marketplace | Developer reach and work metadata | Paid listings require publisher verification and minimum install/user thresholds. [GitHub Marketplace requirements](https://docs.github.com/en/apps/github-marketplace/creating-apps-for-github-marketplace/requirements-for-listing-an-app). Start with local tooling, not a Marketplace app. |
| Jira/Atlassian | Atlassian Marketplace | Large formal-review ICP overlap | High admin, maintenance, privacy, and security burden. Atlassian enforces cloud-app security requirements and ongoing maintenance. [Atlassian Marketplace trust](https://www.atlassian.com/trust/marketplace). Not a 90-day priority. |
| Career coaches | Independent promotion, leadership, and resume coaches serving tech ICs | Cookd as an evidence record between sessions | Start with five small pilots; no affiliate program until conversions are proven. |
| Adjacent career products | Resume, interview-story, and promotion-coaching products | Cookd supplies upstream evidence; these products serve downstream job-search outcomes | Investigate co-marketing only after Cookd owns the evidence step. |
| Company alumni and professional-development groups | Big-tech alumni communities, private Slack groups, local meetups | Members understand formal review systems | Use mod-approved evidence clinics, not lead harvesting. |

## 12. 90-day execution plan

The thresholds below are decision rules, not forecasts. Founder marketing time
should stay around 6–8 hours per week. Product work should be gated by evidence.

### Week 1–2 — Foundation

| Objective | Action/output | Owner and effort | Product work | Metric and thresholds | Next action |
| --- | --- | --- | --- | --- | --- |
| Establish a measurable funnel | Define canonical activation, acquisition fields, and a manual cohort sheet; instrument signup, activation, artifact, export, and upgrade intent | Founder; 4–6 hours | Approximately 0.5–1 day | Success: test accounts produce one coherent event trail; failure: anonymous/session identity cannot be joined safely | Fix measurement before acquisition |
| Validate the primary ICP and trigger | Conduct 12 interviews with Senior/Staff-track engineers, at least eight with a review or promotion discussion inside 90 days | Founder; 8–10 hours | None | Success: at least 8 describe recent evidence reconstruction and at least 5 request a trial/clinic; failure: at most 3 report urgent pain | Proceed to clinic or narrow trigger |
| Validate trust barriers | Ask every interviewee what data they will not enter, what proof they need, and whether local/manual capture changes trust | Founder; included above | None | Success: objections form a consistent, addressable pattern; failure: most cannot use any third-party tool | Define privacy boundary before integrations |
| Confirm operational truth | Verify billing, reminder email, deletion, analytics, and legal status without touching production data | Founder; 2–3 hours | Potential copy/config fixes later | Success: public claims match actual operations | Block broad acquisition if not true |

### Week 3–4 — First signal

| Objective | Action/output | Owner and effort | Product work | Metric and thresholds | Next action |
| --- | --- | --- | --- | --- | --- |
| Test end-to-end value | Run a 10-person Review Evidence Clinic using the current product | Founder; 10–12 hours total | None | Success: 6 artifacts completed, 4 rated at least 8/10, 3 paid/credible pay commitments; failure: fewer than 3 complete | Build activation flow only on success |
| Test message | Expose two offers to 25 qualified prospects each: "promotion case against your rubric" versus "keep a year of wins" | Founder; 3 hours | One lightweight offer page only after approval | Success: one offer produces at least twice the qualified response/booking rate, with at least 5 responses | Use winning trigger in onboarding/acquisition |
| Test output credibility | Ask each clinic user to mark unsupported, vague, unusable, or useful statements | Founder; 1 hour setup | Feedback prompt optional | Success: at least 80% of retained statements are judged supported and usable | Publish only consented examples |
| Capture pricing evidence | After value is experienced, present current Pro and a hypothetical Review Sprint package | Founder; 1 hour | No live pricing change | Success: at least 3 choose a paid option | Design a real packaging test |

### Month 2 — Repeatable motion

| Objective | Action/output | Owner and effort | Product work | Metric and thresholds | Next action |
| --- | --- | --- | --- | --- | --- |
| Improve self-serve activation | Implement a guided three-win Review Sprint based on observed clinic friction | Founder; 2–3 dev days | Review trigger, guided backfill, first artifact, events | Success: at least 35% save first evidence and at least 20% activate, or double baseline | Keep; otherwise revise onboarding |
| Test partner distribution | Approach five small coaches/community operators; run up to two evidence workshops | Founder; 8–10 hours | Partner attribution links | Success: 2 partners agree and each session produces at least 3 activated users | Repeat with similar partners |
| Build one durable acquisition asset | Publish the evidence-audit workflow or a public-rubric teardown with a clear Cookd path | Founder; 6–8 hours | Low-medium | Success by end of Month 3: at least 10 qualified visits/week and at least 20% audit-to-start rate | Expand only if activated users result |
| Establish proof | Ask activated users for one specific, attributable statement or consented case study | Founder; 2 hours | Feedback capture | Success: 3 usable pieces of proof | Add proof without inflating claims |

### Month 3 — Scale decision

| Objective | Action/output | Owner and effort | Product work | Metric and thresholds | Next action |
| --- | --- | --- | --- | --- | --- |
| Test repeatability | Run a second clinic/partner cohort with at least 30 qualified exposures | Founder; 6–8 hours | None beyond prior work | Success: activation and payment behavior are within 20% of the first successful cohort | Treat as emerging motion |
| Validate one strategic product loop | Test either private recipient sharing or local agent capture, based on interview evidence | Founder; 1–2 prototype days plus testing | Prototype only | Success: see Section 13 thresholds | Build one, not both |
| Measure retention | Observe week-2 and week-4 evidence activity among activated users | Founder; 2 hours | Retention dashboard | Success: at least 40% week-2 and at least 25% week-4 evidence-active among activated users | Invest in lifecycle |
| Make scale decision | Review acquisition, activation, retention, payment, trust, and founder-time data | Founder; half-day | None | Scale only if one channel repeats, at least 10 users canonically activate, at least 4 remain week-4 active, and at least 3 pay or provide strong behavioral payment evidence | Otherwise narrow the ICP, offer, or product |

Do not interpret these small numbers as product-market fit. They are the minimum
evidence required to justify a larger launch.

## 13. Experiment backlog

Scores are 1–5. For effort, five means easier.

| # | Experiment and ICE | Hypothesis, audience, channel, and exact offer | Minimum exposure, cost, effort | Metrics and criteria | Learning and next step |
| --- | --- | --- | --- | --- | --- |
| 1 | **Concierge Review Sprint** — I5/C4/E4; first signal 1–2 weeks | Engineers with reviews inside 90 days will exchange time and money for a grounded artifact. Offer: "Bring five messy work bullets and your rubric; leave with an evidence-gap map and first draft." Founder network/LinkedIn/partner referral. | 10 completed sessions; near-$0; 10–12 founder hours | Primary: canonical activation. Secondary: usefulness, trust objections, WTP. Success: 6 activate, 4 rate at least 8/10, 3 pay/commit. Failure: fewer than 3 activate. | Success: build guided sprint. Failure: determine whether pain, trust, or output is weak. |
| 2 | **Trigger-message test** — I5/C3/E5; first signal 1 week | "Prepare for an imminent review" will outperform "keep your year" among qualified engineers. Two 25-person outreach cells or at least 100 qualified page sessions if available. | 50 prospects or 100 sessions; $0; 3 hours | Clinic booking or qualified signup. Success: one message delivers at least 2x response with at least 5 conversions. Failure: no meaningful response to either. | Use winning message; if neither wins, interview on category comprehension. |
| 3 | **Privacy-proof test** — I5/C4/E4; first signal 1–2 weeks | Specific data boundaries will remove more hesitation than generic security language. Show explicit "what leaves your device/what is stored" explanation. | 10 interviews plus 100 qualified views when available; $0; 4 hours | Start rate and stated trust. Success: at least 7/10 say concerns are adequately answered and no trust-related conversion drop remains dominant. | Success: standardize privacy proof. Failure: local-first strategy or narrower data scope. |
| 4 | **Manager/coach clinic** — I4/C3/E3; first signal 3–6 weeks | Trusted intermediaries will introduce users with higher activation than broad traffic. Offer: "A 30-minute evidence clinic your members can use before review season." | 5 partner approaches, 2 sessions; low cost; 8–10 hours | Activated users per session. Success: 2 partners agree and at least 6 users activate overall. Failure: 0 partners or fewer than 3 qualified starts. | Repeat partner type or stop. |
| 5 | **Packaging preference** — I4/C2/E5; first signal 2–4 weeks | Event-based buyers prefer a one-time Review Sprint to an ongoing subscription. Present current $9.99/month/$99 year against one clearly specified one-time option after activation. | 15 activated users; $0; 2 hours | Behavioral choice, checkout intent, actual purchase where possible. Success: one option receives at least 2x selection and at least 3 payments/credible commitments. | Run live price test only with founder approval. |
| 6 | **Private evidence-brief concept** — I4/C3/E3; first signal 3–4 weeks | Users will send a sanitized Cookd brief to a manager/coach, and recipients will find it useful. Clickable prototype only. | 8 activated users and 8 recipients; low cost; 8 hours | Sender willingness, recipient usefulness, recipient CTA interest. Success: at least 5 senders would send, at least 5 recipients find it useful, at least 3 recipients want their own workflow. Failure: fewer than 3 on either side. | Build controlled sharing or remain export-only. |
| 7 | **Agent capture prototype** — I4/C2/E2; first signal 4–8 weeks | Agent-using engineers will capture more often if they can create a reviewed draft without uploading code. | 20 concept exposures; then 10 prototype installs only if concept succeeds; low cash cost; 2–4 dev days | Install, first draft, approved save, second-week repeat. Success: 10 install, 7 save, 4 repeat. Failure: fewer than 4 install or security blocks the majority. | Build scoped API/MCP or abandon. |
| 8 | **High-intent utility** — I4/C3/E2; first signal 6–10 weeks | A promotion evidence audit will attract better users than a generic template. | One utility, 100 qualified sessions; 1–3 dev days | Audit completion, save-to-Cookd, canonical activation. Success: at least 30% complete, at least 20% start Cookd, at least 8% canonically activate. | Expand only if activation occurs. |

## 14. Analytics and measurement

### Current audit

Cookd already records useful server-side actions including:

- win creation and updates;
- Quick Capture;
- Backfill drafted/saved;
- Universal Capture drafted/saved;
- document generation;
- goal and learning actions;
- readiness and reflection;
- quota blocking;
- subscription updates.

See `src/lib/observability/events.ts`.

Important gaps:

- no explicit signup started/completed;
- no review-trigger attribution;
- no onboarding start/completion;
- no first-evidence or canonical activation event;
- no first-touch campaign persistence;
- no artifact-copy/export event;
- no upgrade-prompt view/click;
- `checkout_started` is defined but not currently instrumented;
- no checkout completion milestone tied to acquisition;
- no reminder sent/clicked/captured sequence;
- no churn or cancellation reason;
- no future recipient exposure/referral events.

PostHog is optional and identified in the authenticated app; the current
privacy posture avoids session replay and limits identification. That restraint
should remain.

### Funnel

| Funnel step | Definition |
| --- | --- |
| Qualified visit | Visit to a review/promotion/use-case/utility surface from a relevant source, or a visit that reaches a clear high-intent action |
| Signup | Account creation completed |
| First evidence | One reviewed win saved within 10 minutes or 24 hours |
| Activation | At least three reviewed wins plus first artifact/readiness report within seven days |
| Core action | A reviewed evidence item saved |
| Repeat use | Evidence saved in two separate weeks within 28 days |
| Upgrade intent | Pricing view after activation, Pro feature attempt, export attempt, quota block, or checkout start |
| Payment | Subscription activated or later Review Sprint purchase completed |
| Retention | Week-2, week-4, and review-cycle evidence activity |
| External exposure | Future brief opened, referral accepted, or agent integration installed |

### Essential events

- `marketing_cta_clicked`
- `signup_started`
- `signup_completed`
- `email_verified`
- `review_trigger_selected`
- `review_cycle_set`
- `onboarding_started`
- `first_evidence_saved`
- `three_evidence_items_saved`
- `first_artifact_generated`
- `first_readiness_report_generated`
- `activation_completed`
- `artifact_copied`
- `artifact_exported`
- `reminder_sent`
- `reminder_clicked`
- `weekly_capture_completed`
- `upgrade_prompt_viewed`
- `upgrade_clicked`
- `checkout_started`
- `checkout_completed`
- `subscription_started`
- `subscription_cancelled`
- `feedback_submitted`
- future: `brief_created`, `brief_opened`, `recipient_cta_clicked`,
  `referral_activated`

Do not include work content, company rubrics, evidence URLs, or generated text
in event properties.

### Attribution fields

Persist:

- first-touch source, medium, campaign, content;
- first landing path;
- referrer domain;
- last non-direct touch;
- research/clinic/partner cohort;
- partner identifier;
- anonymous distinct ID joined to the account at signup.

Campaign naming:

`2026q3_<motion>_<partner-or-source>_<format>_<offer>`

Example:

`2026q3_review-sprint_linkedin_clinic_rubric-audit`

### Product-qualified signals

- review date within 90 days;
- three wins saved in seven days;
- custom rubric added;
- readiness report generated;
- document generated from at least three wins;
- artifact exported;
- AI quota reached;
- repeated weekly capture;
- pricing revisited after activation.

### KPI groups

**Acquisition**

- qualified visits;
- qualified visit-to-signup;
- founder hours and cash cost per activated user;
- activated users by source.

**Activation**

- first-evidence rate;
- median time to first evidence;
- canonical activation rate;
- median time to first artifact;
- supported/useful output rating.

**Retention**

- week-2 and week-4 evidence-active rate;
- number of distinct capture weeks;
- reminder-to-capture rate;
- percentage returning after first artifact.

**Revenue**

- activated-to-paid;
- revenue by source and trigger;
- cancellation/refund reason;
- monthly versus annual/package selection.

**Learning**

- urgent-pain rate;
- current alternative;
- trust objection;
- WTP after value;
- output rejection reasons;
- requested capture method;
- referral/recipient willingness.

**Vanity**

- total pageviews;
- impressions;
- followers;
- likes;
- Product Hunt votes;
- email-list size without activation;
- AI mentions without traffic or use.

## 15. Required marketing assets

Prioritized list only:

1. Review Evidence Clinic offer and screener.
2. Explicit privacy/data-boundary sheet.
3. Sanitized input-to-output example with traceable evidence.
4. 60–90 second product demo centered on messy recap -> rubric -> artifact.
5. Review Sprint use-case page for software engineers.
6. Promotion Evidence Gap Audit or concierge worksheet.
7. Manager/coach workshop deck and facilitation guide.
8. Partner attribution links and compact partner kit.
9. Three consented customer proof assets or case studies.
10. Company-rubric mapping example using a properly licensed public framework.
11. Honest Cookd vs document-plus-ChatGPT comparison.
12. Honest competitor comparison pages only after first-hand evaluation.
13. Updated product-facts/FAQ page for humans and agents.
14. Curated screenshot set from the assets that already exist.
15. Agent-capture documentation and GitHub/npm assets only after validation.
16. Product Hunt gallery and maker story only after activation and proof are
    established.

## 16. Product changes that could improve distribution

### Low-effort improvements

- Add review date and trigger selection to first-run onboarding.
- Direct new users into a three-win backfill.
- Instrument first evidence, activation, export, upgrade intent, and
  attribution.
- Correct machine-readable AI-provider and capability drift.
- Reconcile the full-account-deletion promise with actual behavior.
- Remove or clarify the unused "Shareable" state.
- Add explicit "do not paste proprietary code, customer PII, or confidential
  employer information" guidance at capture.
- Provide a sanitized demo dataset or guided sample artifact.
- Enable consented reminder emails only when operationally verified.
- Add one-question feedback after artifact generation.

### Medium-effort improvements

- Guided Review Sprint.
- Paste/import a company rubric rather than manually constructing it.
- Private, expiring evidence brief for a manager or coach.
- Email forwarding for praise and selected artifacts.
- Better mobile quick capture or share-sheet/browser-extension capture.
- Scoped API tokens and draft-only ingestion.
- Source-to-sentence traceability in generated artifacts.
- Recipient analytics with strict privacy controls.

### Strategic product bets

- Local Cookd CLI/skill/MCP for user-selected capture.
- Licensed public-rubric library and evidence-gap utility.
- Event-based Review Sprint packaging.
- Manager/coach workflow without becoming an HR platform.
- Carefully scoped GitHub or Linear integration after local capture proves
  demand.
- Evidence-request workflow for peers/managers.
- Original, consented benchmark data about promotion-evidence gaps.

## 17. Risks and invalid assumptions

- **Urgency may not produce payment.** Users may only want a free one-time
  draft.
- **The category is crowded.** Feature parity is moving quickly.
- **Differentiation is not yet proven.** Rubrics, goals, and grounded generation
  are valuable, but competitors overlap.
- **The habit may remain the bottleneck.** Better writing does not create
  capture discipline.
- **Private SaaS may be unacceptable.** Some engineers cannot or will not enter
  employer-related information.
- **AI is not a moat.** General models already perform the writing step.
- **Promotion results are not controllable.** Budgets, politics, sponsorship,
  scope, and organizational structure dominate many decisions.
- **Recipient sharing may reduce trust.** Even a secure link could conflict
  with the "private archive" promise.
- **Automatic integrations can become a liability.** Workspace-admin approval,
  employer policies, permissions, and security maintenance may outweigh
  discovery benefits.
- **Demand may be seasonal.** Monthly subscription retention could be weak
  after a review.
- **Current pricing may be high relative to direct alternatives.**
- **Legal and operational truth is incomplete.** Legal templates need human
  review, and billing/reminder production status is not verified.
- **There is no current external proof.** No traction, testimonials, or
  outcomes should be implied.
- **Interview and clinic samples will be small and biased.** They establish
  direction, not market size.
- **G2's discovery research is directionally useful but commercially
  self-interested and focused on broader B2B buying.**
- **AI-answer visibility is partly speculative.** Crawling and factual clarity
  have direct value; "GEO" tactics do not guarantee recommendation.
- **A developer-founder may underweight career-coaching nuance.** Partnering
  with credible practitioners can reduce this risk.
- **Public career ladders may have licensing or freshness issues.**
- **The free plan may provide enough value to reduce upgrades.**
- **The current launch assets may create a false sense of launch readiness when
  activation remains unproven.**

### Brief comparison with the existing marketing plan

The independent strategy agrees with the existing document on two
fundamentals: the "private career-evidence system" category and starting with
engineers/tech ICs.

The main conflict is sequencing. The existing plan is oriented toward a
founder-led public launch across Product Hunt, Hacker News, LinkedIn, and X,
with traffic and conversion goals such as 1,000 visits and 10–18% signup. Those
figures are not supported by current product data, and a broad launch would
answer a less important question than activation.

This plan instead recommends:

- a trigger-led clinic before a public launch;
- behavioral thresholds based on artifacts, repeat use, and payment;
- manager/coach distribution as a primary motion;
- agent capture as a controlled ecosystem experiment;
- no broad launch until one motion repeats.

Useful operational context from the old plan is that many screenshots, launch
assets, and copy resources already exist. They should be reused later rather
than recreated.

## 18. Decisions needed from the founder

1. Are you willing to narrow the next 90 days to Senior/Staff-track software
   engineers with a review or promotion discussion inside 90 days?
2. Can you personally allocate 6–8 hours per week for interviews, clinics, and
   partner conversations?
3. Should Cookd remain strictly user-selected/manual for employer data, or are
   privacy-minimal integrations within scope?
4. Are you willing to test an event-based Review Sprint package against the
   current subscription without changing live pricing prematurely?
5. Should a private manager/coach evidence brief be explored, or is
   single-user privacy a hard product boundary?
6. Which market can the current legal entity, tax, refund, and privacy setup
   safely serve first?
7. Are billing, reminder email, analytics, and full account deletion
   operationally ready, or should public acquisition remain blocked until they
   are verified?

## 19. Recommended immediate next step

After approval, run one two-week Review Evidence Clinic with 10 qualified
Senior/Staff-track engineers using the current product unchanged.

The clinic should test one complete promise:

> Five messy work bullets + a company rubric -> three reviewed wins + one
> evidence-gap map + one usable review or promotion artifact.

Track completion, unsupported output, trust objections, week-two return, and
willingness to pay. Do not build an integration, public sharing, a free
utility, or a launch campaign until this test shows which problem is genuinely
pulling users.

## Research and implementation record

- The research pass did not modify the application or existing marketing
  documents.
- No accounts, campaigns, outreach, publishing, or external actions were
  initiated.
- No market-size, traffic, revenue, conversion, or competitor-usage figures
  were invented.
- This file records recommendations only. It does not authorize production
  changes, outreach, spending, or publishing.
