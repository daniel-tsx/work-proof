# Cookd Marketing Plan

Status: **current** · Fresh plan created: **2026-06-22**

This replaces prior marketing-plan content. It is based on a fresh review of the
current Cookd codebase, docs, launch runbooks, public marketing pages, product
flows, billing model, SEO wiring, and current external launch/market references.

## 1. Executive Strategy

Cookd should launch as a **private career-evidence system**, not as a generic AI
resume tool.

The clearest wedge is:

> Cookd helps knowledge workers capture real work wins before they forget them,
> then turn those wins into performance-review drafts, promotion evidence,
> manager updates, and resume bullets without inventing anything.

The beachhead should be **software engineers and tech ICs preparing for reviews,
promotions, raises, or job-market readiness**. This audience already knows the
pain of invisible work, has measurable impact, understands private tools, and is
reachable through Product Hunt, Hacker News, LinkedIn, engineering newsletters,
and career-review SEO.

The launch should optimize for **activated users**, not vanity traffic:

- Activated user: captures at least 3 wins and generates at least 1 artifact.
- Primary artifact: performance-review draft, promotion-readiness report,
  manager update, or resume bullets.
- Revenue moment: user hits a high-stakes export or custom-rubric workflow.

## 2. Deep Product Review

### What is launch-ready

Cookd already has a strong MVP story:

- Public landing page with clear CTAs: `/` and `/example`.
- Private authenticated app with dashboard, wins, projects, review cycles,
  insights, prep, rubrics, reflection, brag docs, settings, and billing.
- AI Quick Capture: paste messy work notes into a structured win draft.
- Backfill flow: turn a larger recap into multiple wins.
- Strengthen-a-win coaching: improves summary, STAR framing, and missing proof.
- Brag-doc generation: performance review, promotion packet, raise notes,
  resume bullets, LinkedIn highlights, status update, and manager 1:1 prep.
- Promotion readiness: maps wins to default or custom competency rubrics.
- Weekly reflection: recent wins into a manager-ready update.
- Privacy-forward architecture: single-user, no required integrations, AI
  grounded only in user data, deterministic fallback when AI is unavailable.
- Optional Free/Pro billing: Free has 10 AI generations/month; Pro has unlimited
  AI, premium exports, and custom rubrics at `$9.99/mo` or `$99/yr`.
- SEO baseline already wired: metadata, sitemap, robots, OG image, manifest,
  homepage JSON-LD, FAQ, and `/example`.
- Analytics foundation exists: Vercel Analytics, PostHog, Sentry, and domain
  events for core product conversions.

### What is not ready enough for a bigger launch

These are not blockers for a small launch, but they limit conversion:

- No public pricing section yet, even though the billing model exists.
- No public privacy/security page, despite privacy being a major differentiator.
- No 60-90 second product demo video or animated walkthrough.
- Only two indexable pages: `/` and `/example`.
- No use-case pages for engineers, performance review prep, promotion prep, or
  resume bullets.
- No marketing CTA instrumentation yet. Product events exist, but homepage CTA
  clicks, FAQ opens, example-doc views, and outbound launch clicks are not
  explicitly tracked.
- No testimonials or user examples yet. Do not fake them, but start collecting
  beta quotes immediately.
- No public changelog or "built by Eastbase Studio" launch story page.

### Launch recommendation

Do a **focused founder-led launch**, not a polished mass-market campaign.

1. Soft launch to 20-40 high-signal users first.
2. Fix activation friction and collect proof.
3. Ship the missing public assets.
4. Launch publicly on Product Hunt, Hacker News, LinkedIn, X, and a short list of
   relevant communities.
5. Spend the next 60 days compounding through SEO and founder-led content.

## 3. Positioning

### Category

Private career evidence.

Secondary categories:

- Brag document app
- Work accomplishments tracker
- Performance review prep
- Promotion packet builder
- Resume bullet generator

### Primary audience

Software engineers and tech ICs at companies with formal reviews, calibration,
promotion rubrics, or leveling systems.

Best-fit traits:

- Has semiannual or annual performance reviews.
- Works across projects, teams, tickets, docs, messages, and meetings.
- Has impact that gets lost because it is spread across tools.
- Feels awkward about self-promotion but wants accurate evidence.
- Needs to write self-reviews, promotion packets, manager updates, or resume
  bullets.
- Cares about privacy and dislikes tools that hallucinate career claims.

### Secondary audiences

Target later, after the engineer wedge is working:

- Product managers
- Designers
- Data analysts
- Customer success / implementation leads
- Engineering managers who want reports to come prepared
- Career coaches who help clients prepare reviews and promotions

### Main alternative

The real competitor is not another SaaS product. It is:

- A forgotten Google Doc
- A Notion template
- A spreadsheet
- A private Slack DM to yourself
- A last-minute ChatGPT prompt before review season

Cookd wins by being structured enough to become reusable evidence and lightweight
enough to become a habit.

### Competitive frame

Job-search platforms like Teal, Huntr, and Careerflow focus on resumes, job
applications, cover letters, trackers, LinkedIn optimization, and interview
workflows. Achievement trackers like BragDoc, LeveliU, Volio, and Bragdocs focus
closer to Cookd's problem, but they create room for Cookd to own this sharper
claim:

> Before you need a resume or review packet, Cookd helps you build the proof.

Cookd should avoid competing on "AI writes better bullets." Compete on:

- Private by default
- Grounded, non-fabricating AI
- Review and promotion evidence before the deadline
- Weekly habit plus high-stakes outputs
- Custom rubric readiness for real promotion systems

## 4. Messaging

### One-liner

Cookd is a private work-wins archive that turns messy notes into review drafts,
promotion evidence, manager updates, and resume bullets without inventing
anything.

### Short tagline options

- Private proof for reviews, promos, and resumes
- Keep the receipts on your best work
- Turn work wins into career evidence
- Your private archive for review season
- Capture wins now. Make your case later.

### Product Hunt tagline

Private proof for reviews, promos, and resumes

This is under Product Hunt's 60-character tagline limit and clearer than the
inside joke for cold audiences.

### Homepage headline recommendation

Current headline:

> You cook at work. Keep the receipts.

This has personality and should stay as a brand line, but the first screen should
also carry a literal product promise nearby:

> Capture real work wins and turn them into review-ready proof.

Use the playful "cook/receipts" language as the brand signature, not the only
semantic explanation.

### Core message pillars

1. **Memory fails under pressure.**
   Review season should not depend on reconstructing six months of work from
   Slack, Jira, PRs, docs, and vibes.

2. **Evidence beats self-promotion.**
   Cookd helps users make a case with concrete wins, metrics, skills, people,
   and links.

3. **AI should sharpen, not fabricate.**
   Cookd only works with the user's own wins. If a metric is missing, it asks
   instead of making one up.

4. **One record, many moments.**
   The same captured wins become review drafts, promotion packets, raise notes,
   resume bullets, LinkedIn highlights, status updates, and 1:1 prep.

5. **Private by default.**
   No team workspace, no mandatory integrations, no public profile, no manager
   visibility unless the user chooses to export or share.

### Objection handling

| Objection | Response |
| --- | --- |
| "I already have a Notion doc." | Great. Cookd is for when the doc stops being updated or cannot turn raw notes into review-ready evidence. |
| "I can just use ChatGPT." | ChatGPT can polish text, but Cookd keeps the underlying evidence organized over time and refuses to invent missing impact. |
| "Brag docs feel cringe." | Cookd is not about bragging. It is about keeping accurate proof so important career conversations are fairer and less dependent on memory. |
| "I do not want AI reading my work." | AI is optional. The product works with deterministic fallbacks, and there are no required integrations. |
| "My manager should know what I did." | Good managers still need evidence during calibration, peer feedback, manager changes, and promotion discussions. |

### Words to use

- Private record
- Career evidence
- Work wins
- Receipts
- Review-ready
- Promotion case
- Grounded AI
- Nothing invented
- Capture before you forget
- Invisible work
- Glue work
- Manager-ready update

### Words to avoid or use carefully

- "Brag" as the primary emotional frame. It is useful for SEO, but some users
  resist it.
- "AI career coach" as the main promise. It sounds generic and less trustworthy.
- "Automatically prove your worth." Too grand and a little dystopian.
- "Performance management." This sounds like HR software, not a private tool for
  the worker.

## 5. Launch Goals

Set measurable goals by stage.

### Soft launch goals

Timebox: 10-14 days.

- 20-40 qualified users invited directly.
- 12+ users capture at least one win.
- 6+ users capture 3+ wins.
- 4+ users generate a brag doc, readiness report, or manager update.
- 5+ customer conversations completed.
- 3 usable beta quotes or objections captured.
- Top 3 activation blockers fixed or documented.

### Public launch week goals

These are targets, not promises:

- 1,000+ qualified landing visits across launch channels.
- 10-18% visitor-to-signup on launch-day traffic.
- 35%+ signup-to-first-win activation.
- 15%+ signup-to-generated-artifact activation.
- 50+ Product Hunt comments/upvotes combined, with comment quality valued above
  rank.
- 10+ replies/comments from target users that reveal positioning, objections, or
  use cases.
- First 5 Pro conversions if billing is public and stable.

### 30-day goals

- 150+ signups.
- 60+ activated users.
- 25+ generated artifacts.
- 10+ readiness runs.
- 10+ qualitative interviews or async feedback threads.
- 3+ published content assets.
- 1-2 partnerships or newsletter mentions.

## 6. Funnel Strategy

### Awareness

The best awareness hooks are:

- Review season panic
- Promotion packet anxiety
- Invisible work
- Manager changes before review time
- Resume updates after layoffs or market uncertainty
- AI hallucination risk in self-reviews
- The difference between tasks shipped and impact proven

### Conversion

Primary landing conversion:

- "Start tracking wins"

Secondary conversion:

- "View example brag doc"
- "Watch 90-second demo" once created
- "Copy the free brag doc template" once a template page exists

The landing page should make the privacy and non-fabrication promise visible
above the fold or immediately below it.

### Activation

The first-session path should be:

1. User signs up.
2. User lands on dashboard.
3. User chooses one of two starts:
   - "Quick capture one win"
   - "Catch up my last month/quarter"
4. User saves at least one win.
5. User sees a next step:
   - Strengthen it
   - Add two more wins
   - Generate a sample review draft

The strongest activation moment is not signup. It is:

> "I pasted a messy note and got something I could actually use in a review."

### Retention

Retention should be habit-based:

- Weekly or biweekly capture cadence.
- Reflection route to generate manager updates.
- Review-cycle countdowns.
- Prep reminders near user-entered review dates.
- "Your proof is getting stronger" moments from insights.

### Revenue

The best Pro moments:

- User hits Free AI cap after seeing Quick Capture or Strengthen value.
- User tries to export PDF/formatted copy.
- User wants custom rubric analysis for their company's level framework.
- User is near review/promotion deadline.

Avoid pushing Pro before the user has captured enough wins to feel the value.

## 7. Required Assets Before Public Launch

### Must-have

- 60-90 second silent demo video:
  capture note -> structured win -> strengthen -> generate review draft.
- Public pricing section or pricing page if billing is live on day one.
- Privacy/security page focused on career-data sensitivity:
  private by default, no required integrations, AI grounded in user data,
  optional AI, no team visibility.
- Product Hunt asset pack:
  icon, 3-5 screenshots, demo GIF/video, tagline, maker comment, first comment,
  FAQ, and launch-day social posts.
- Founder launch story:
  why Cookd exists, why "receipts" matter, and why AI must not invent career
  evidence.
- Analytics check:
  confirm signup, first win, quick capture, backfill, brag doc, readiness, and
  checkout events are visible.

### Should-have

- `/for-engineers`
- `/performance-review-prep`
- `/promotion-prep`
- `/brag-document-template`
- `/privacy`
- A public changelog or "what shipped in MVP" page.
- One sample promotion-readiness report, not only an example brag doc.
- 3 beta quotes once real users provide them.

### Nice-to-have

- Public interactive demo with seed data.
- Import examples from Slack/PR/Jira text, without actual integrations.
- "Cookd vs Notion doc" page.
- "Cookd vs ChatGPT prompt" page.

## 8. Launch Sequence

### Phase 1: Soft launch

Timebox: 10-14 days.

Audience:

- Engineers with upcoming reviews.
- Senior ICs pursuing promotion.
- Managers who write reviews and understand the evidence gap.
- Career coaches who work with tech workers.
- Friends-of-founder who will give honest feedback.

Actions:

- Send direct invites with one concrete ask: capture three recent wins and
  generate one review draft.
- Offer 15-minute feedback calls.
- Ask each user what they would use the output for: review, promotion, raise,
  resume, manager update, or 1:1.
- Capture exact words users use to describe the pain.
- Fix only activation blockers, not broad feature requests.

Success criteria:

- At least 6 people reach the activated-user definition.
- You can name the top 3 reasons users do or do not continue.
- The demo video reflects the path users actually value.

### Phase 2: Pre-launch warmup

Timebox: 7 days.

Actions:

- Post 3-5 founder-led pieces on LinkedIn/X:
  1. Why review season should not depend on memory.
  2. The "invisible work" problem for engineers.
  3. How to write one useful win entry.
  4. Why AI should not invent metrics in performance reviews.
  5. A before/after messy note -> review-ready win.
- Comment in relevant Product Hunt, HN, LinkedIn, and newsletter communities
  before asking for attention.
- Create a simple launch email list from beta users, friends, and interested
  commenters.
- Schedule Product Hunt up to 1 month ahead if using PH.
- Prepare the Show HN post.

### Phase 3: Launch day

Recommended day:

- Tuesday, Wednesday, or Thursday for a founder-led SaaS launch, unless a better
  news/event hook exists.
- Use the time when you can personally respond for 12-16 hours.

Launch order:

1. Product Hunt goes live.
2. Founder LinkedIn post with story and demo.
3. X thread with demo clip and clear CTA.
4. Email beta/warm list asking for feedback, not empty upvotes.
5. Show HN post if the product is stable and the pitch is engineer-native.
6. Targeted community posts where self-promotion is allowed or clearly valuable.
7. Personal outreach to career coaches, engineering managers, and newsletter
   writers.

Launch-day rule:

Respond to every real comment with useful context. Do not argue. Do not overhype.
Treat launch day as customer discovery with unusually high traffic.

### Phase 4: Post-launch

First 48 hours:

- Publish "what we learned from launch" mini-post.
- DM thoughtful commenters with a specific question.
- Fix signup, activation, or demo issues immediately.
- Add common objections to FAQ.

First 2 weeks:

- Publish 2 SEO articles or use-case pages.
- Send onboarding follow-up to users who signed up but did not capture a win.
- Run 5-10 interviews.
- Review activation funnel and pricing friction.

First 60 days:

- Ship the content backlog.
- Add public pages to sitemap as they ship.
- Turn real user questions into posts and FAQ entries.
- Build lightweight partnerships.

## 9. Channel Plan

### Product Hunt

Goal:

- Feedback, early adopter traffic, backlinks, credibility, and maker community
  discovery.

Do:

- Self-hunt. Product Hunt's current guidance says a hunter is not required.
- Define success beyond rank: comments, signups, activated users, qualitative
  feedback, and first paying users.
- Use a literal tagline.
- Lead with the demo.
- Maker comment should explain who it is for, what is private, what AI does, and
  what feedback is needed.

Do not:

- Beg for upvotes.
- Over-index on Product of the Day.
- Launch without being present in comments.

### Hacker News / Show HN

Goal:

- Reach engineers who understand review cycles, promotion packets, and privacy.

Pitch:

> Show HN: Cookd, a private work-wins tracker for performance reviews

Angle:

- Built for engineers who forget impact by review season.
- No required integrations.
- AI is optional and grounded only in the user's captured wins.
- Deterministic fallback means the product still works without AI.

Risk:

- HN will challenge privacy, AI claims, and pricing. Be specific and calm.

### LinkedIn

Goal:

- Reach working professionals, managers, career coaches, and founders.

Best content formats:

- Before/after example.
- Short career advice.
- Founder story.
- Review-season checklist.
- "What to capture this week" recurring post.
- Real product demo.

Cadence:

- 3 posts/week for the first 6 weeks.
- Comment daily on posts from engineering leaders, career coaches, and people
  discussing performance reviews.

### X

Goal:

- Maker/tech visibility and launch amplification.

Best content formats:

- Build-in-public updates.
- Short demo clips.
- One-screen templates.
- Product Hunt launch reminders.
- Founder lessons from soft launch.

Cadence:

- 1-2 short posts/day during launch week.
- 3-5 posts/week after.

### SEO and Content

Goal:

- Durable capture of people searching near review/promotion/resume moments.

Principles:

- Publish genuinely useful content, not thin AI pages.
- Own long-tail intent first.
- Put long-form guides on Eastbase Studio Lab if that remains the content home,
  but create Cookd use-case pages for product-intent keywords.
- Add each new public page to `src/app/sitemap.ts`.

High-intent pages to build first:

1. `/brag-document-template`
2. `/performance-review-prep`
3. `/for-engineers`
4. `/promotion-prep`
5. `/resume-bullets`
6. `/privacy`

First 10 content pieces:

| Priority | Title | Intent | CTA |
| --- | --- | --- | --- |
| 1 | How to write a brag document without feeling weird | Brag doc education | Start a private Cookd record |
| 2 | Performance review self-evaluation examples for engineers | Review prep | Generate a review draft |
| 3 | The 10 work wins engineers forget to capture | Engineer pain | Quick Capture |
| 4 | How to make invisible work count at review time | Invisible/glue work | Capture wins by category |
| 5 | Promotion packet checklist for software engineers | Promotion prep | Run readiness analysis |
| 6 | STAR method examples for performance reviews | STAR education | Strengthen a win |
| 7 | Resume bullets from real work wins, not exaggeration | Resume intent | Generate resume bullets |
| 8 | What to do 30 days before your performance review | Deadline intent | Backfill archive |
| 9 | How to use AI for performance reviews without hallucinating | AI trust | Try grounded AI |
| 10 | Cookd vs a Notion brag doc | Comparison | Start structured tracking |

### Communities

Use communities carefully. The useful post is usually the template, teardown, or
lesson, not the product pitch.

Potential channels:

- r/ExperiencedDevs, if rules and post quality allow.
- r/cscareerquestions, if rules allow.
- Indie Hackers.
- Dev.to.
- Lobsters, only if the post is deeply technical or reflective.
- Engineering leadership Slack/Discord groups where you are already a member.
- Career-coach newsletters and communities.

Community post pattern:

1. Teach the problem.
2. Share a template or example.
3. Mention Cookd once as the tool you built.
4. Ask for feedback from people with upcoming reviews.

### Partnerships

Best partners:

- Career coaches for engineers.
- Engineering leadership newsletters.
- Promotion / leveling framework writers.
- Bootcamps and workforce programs, later.
- HR/performance-management consultants, later.

First partner offer:

- Free Pro for coaches and their first 10 clients.
- Co-created "brag doc for engineers" template.
- Affiliate/referral only after conversion data is known.

### Paid Acquisition

Do not run broad paid ads before activation is proven.

Small tests worth considering after public launch:

- Search ads for "brag document template", "performance review self evaluation
  examples", and "promotion packet template".
- Retargeting launch visitors only if privacy posture and cookie consent are
  handled appropriately.
- Newsletter sponsorships in engineering career newsletters.

Budget guardrail:

- Start with `$250-$500` experiments.
- Kill any channel that cannot produce activated users, not just signups.

## 10. Copy Bank

### Product Hunt maker comment

Hey Product Hunt, I am Daniel from Eastbase Studio.

I built Cookd because review season should not depend on memory. Most of our
real work gets scattered across tickets, messages, meetings, docs, and PRs. By
the time a performance review, promotion packet, raise conversation, or resume
update comes around, the proof is buried.

Cookd is a private work-wins archive. You can paste a messy note, Slack message,
or PR description, turn it into a structured win, strengthen the wording, and
generate review drafts, promotion evidence, manager updates, or resume bullets.

The AI is intentionally grounded: it only uses wins you captured, and it does
not invent metrics, names, or outcomes. If AI is off, the app still works with
deterministic fallbacks.

I would especially love feedback from engineers and tech ICs with upcoming
reviews or promotion cycles: what would make this trustworthy enough to use for
real career conversations?

### Show HN post

Title:

Show HN: Cookd, a private work-wins tracker for performance reviews

Body:

I built Cookd to solve a problem I kept seeing among engineers: by review season,
the work is real but the evidence is scattered across tickets, PRs, Slack, docs,
meetings, and memory.

Cookd lets you capture work wins privately, structure them with situation/action/
result, strengthen them, and turn selected wins into performance-review drafts,
promotion packets, manager updates, or resume bullets.

The AI path is optional and grounded only in the user's own captured wins. It
does not invent metrics or outcomes, and every AI flow has a deterministic
fallback.

I am especially interested in feedback on the activation flow: is quick capture
enough, or is backfilling the last quarter the more useful first experience?

### LinkedIn launch post

Performance reviews should not be a memory test.

Most people do good work all year, then reconstruct it the night before a review
from Slack threads, PRs, docs, tickets, and vibes.

I built Cookd as a private place to keep the receipts:

- capture messy work notes in seconds
- turn them into structured wins
- strengthen the wording without inventing anything
- generate review drafts, promotion evidence, manager updates, and resume
  bullets from the work you actually did

The product is especially for engineers and tech ICs who have formal review or
promotion cycles and do not want their impact to disappear because it was spread
across too many tools.

I am launching the MVP today and would love feedback from anyone with an
upcoming review, promotion packet, or resume refresh.

### Short X posts

1. Performance reviews should not be a memory test. I built Cookd to help you
   capture real work wins before you forget them and turn them into review-ready
   proof.

2. The dangerous version of AI for performance reviews invents polish. The useful
   version starts with your real evidence and refuses to make things up. That is
   the bet behind Cookd.

3. Tiny career habit: every Friday, write down one thing you shipped, one person
   you helped, and one measurable thing that changed. Review season gets easier
   when the proof already exists.

### Direct beta invite

Subject: Could you try Cookd for your next review?

Hey [name],

I am testing Cookd, a private tool for tracking work wins and turning them into
performance-review drafts, promotion evidence, manager updates, and resume
bullets.

The ideal test is simple:

1. Paste 3 recent work wins.
2. Let Cookd structure or strengthen them.
3. Generate one review-style draft.

If you have 15 minutes this week, I would love your honest reaction, especially
what feels useful, what feels untrustworthy, and what is missing before you would
use it for a real review or promotion conversation.

## 11. Pricing And Packaging

Current app pricing:

- Free: 10 AI generations/month, Markdown copy/download, default rubric.
- Pro: `$9.99/mo` or `$99/yr`, unlimited AI, premium exports, custom rubrics.

Launch recommendation:

- Keep the monthly price simple.
- Make annual the preferred plan, but do not over-discount it beyond the current
  "2 months free" shape unless early conversion is weak.
- Consider a founder coupon for the first 100 Pro users, but only if Lemon
  Squeezy coupons are easy to configure without extra product work.
- Do not hide pricing if billing is on. A private career-data product needs
  trust, and surprise pricing reduces trust.

Packaging message:

Free is for starting the habit. Pro is for serious review and promotion prep.

## 12. Analytics Plan

### North-star metric

Activated evidence builders:

> Users who capture 3+ wins and generate 1+ career artifact within 14 days.

### Product events already present or defined

Use the current event registry in `src/lib/observability/events.ts`:

- `win_created`
- `quick_capture_used`
- `backfill_drafted`
- `backfill_saved`
- `win_coached`
- `brag_doc_generated`
- `review_cycle_created`
- `project_created`
- `prep_readiness_run`
- `reflection_generated`
- `checkout_started`
- `subscription_updated`
- `ai_quota_blocked`

### Marketing events to add

Add these before public launch if possible:

- `landing_cta_clicked` with `location` and `destination`
- `example_doc_viewed`
- `faq_opened` with `question`
- `demo_played`
- `pricing_viewed`
- `pricing_cta_clicked`
- `external_launch_clicked` with `destination`

### Weekly dashboard

Track:

- Landing visits by channel.
- Signup conversion.
- Signup -> first win.
- Signup -> 3 wins.
- Signup -> first generated artifact.
- Quick Capture usage rate.
- Backfill usage rate.
- Brag doc generation rate.
- Readiness run rate.
- Free AI cap hit rate.
- Checkout started -> subscription updated.
- 7-day and 30-day active users.

### Qualitative tracking

Create a simple launch feedback sheet with:

- User role
- Review/promotion date
- First use case
- First captured source: note, Slack, PR, memory, manager feedback, etc.
- What felt magical
- What felt risky
- What output they would actually share
- What stopped them
- Exact language they used for the pain

## 13. 30/60/90 Day Plan

### Days 0-30

Focus: launch, activation, and feedback.

- Soft launch to qualified users.
- Ship demo video.
- Add privacy page.
- Add public pricing if billing is live.
- Instrument marketing CTAs.
- Launch on Product Hunt, HN, LinkedIn, X.
- Interview 10 users.
- Publish first 2-3 SEO/use-case assets.
- Improve onboarding around "capture one win" and "catch up last quarter".

### Days 31-60

Focus: repeatable acquisition.

- Publish the first 6 content pieces.
- Build `/for-engineers`, `/performance-review-prep`, and
  `/brag-document-template`.
- Add comparison page: Cookd vs Notion/Google Doc.
- Add real testimonials or anonymized snippets from users.
- Start 2-3 newsletter/career-coach partnership tests.
- Review pricing and conversion data.
- Tighten lifecycle nudges if email delivery is enabled.

### Days 61-90

Focus: compounding and segmentation.

- Expand from engineers to one adjacent segment if data supports it.
- Add promotion-prep and resume-bullets pages.
- Create a reusable launch/content kit for review-season spikes.
- Test small paid search or newsletter sponsorships.
- Add stronger referral loop if users naturally share outputs with peers.
- Decide whether integrations are needed for growth or whether manual capture
  remains the trust-preserving wedge.

## 14. Product-Led Growth Opportunities

### Shareable outputs

Cookd is private by default, but artifacts are naturally shared:

- Manager update
- Review draft
- Promotion evidence summary
- Resume bullets

Add subtle, non-invasive footer copy to exports:

> Made from real work wins in Cookd

Only do this if users can remove it. Career documents are sensitive.

### Template lead magnet

Offer a free brag doc template with a CTA:

> Want this to stay updated automatically from weekly notes? Start a Cookd
> archive.

### Review-season reminders

Seasonal campaigns:

- "30 days before review season"
- "Promotion packet week"
- "Mid-year review reset"
- "End-of-year receipts"

### Manager angle

Carefully test a manager-facing content angle:

> Your reports should not have to rely on memory. Ask them to keep a simple
> evidence log.

Do not turn the product into manager surveillance. The product promise is user
privacy and agency.

## 15. Risks And Mitigations

| Risk | Why it matters | Mitigation |
| --- | --- | --- |
| Brand name is playful but not literal | Cold visitors may not understand "Cookd" | Pair brand line with literal promise everywhere |
| "Brag" language can repel users | Some users dislike self-promotion | Lead with "private career evidence"; use "brag doc" for SEO |
| AI trust concerns | Career data is sensitive and hallucination is risky | Make grounding, optional AI, and privacy visible before signup |
| Too broad an audience | "Knowledge workers" is hard to reach | Launch with engineers/tech ICs first |
| Product Hunt vanity metrics | Upvotes do not equal retention | Measure activated users and generated artifacts |
| No public proof yet | New product lacks trust | Use demo, transparent founder story, privacy page, and real beta quotes |
| SEO takes time | New domain will not rank immediately | Pair SEO with founder-led distribution and partnerships |
| Existing job-search tools are larger | They own resume/job search intent | Position Cookd before the job search: evidence capture while employed |

## 16. What Not To Do Yet

- Do not build 20 SEO pages before one channel produces activated users.
- Do not buy broad paid ads.
- Do not fake testimonials, ratings, usage numbers, or employer logos.
- Do not position as HR/performance-management software.
- Do not promise automatic capture integrations before they exist.
- Do not lead with "AI resume builder."
- Do not make Product Hunt rank the definition of success.
- Do not add teams or manager visibility to satisfy a hypothetical B2B motion
  before the private-user wedge works.

## 17. Source Notes

External references checked while creating this plan:

- Product Hunt launch guidance:
  `https://www.producthunt.com/launch`
- Product Hunt preparation guidance:
  `https://www.producthunt.com/launch/before-launch`
- Product Hunt submission/content checklist:
  `https://www.producthunt.com/launch/preparing-for-launch`
- Google SEO Starter Guide:
  `https://developers.google.com/search/docs/fundamentals/seo-starter-guide`
- Julia Evans on brag documents:
  `https://jvns.ca/blog/brag-documents/`
- Lara Hogan on performance reviews:
  `https://larahogan.me/blog/performance-reviews/`
- Gallup on performance management:
  `https://www.gallup.com/workplace/644717/chros-think-performance-management-system-works.aspx`
- Deloitte 2025 performance management article:
  `https://www.deloitte.com/us/en/insights/topics/talent/human-capital-trends/2025/employee-performance-management-optimization-effective-strategy.html`
- Teal:
  `https://www.tealhq.com/`
- Huntr:
  `https://huntr.co/`
- Careerflow:
  `https://www.careerflow.ai/`
- BragDoc:
  `https://www.bragdoc.ai/`
- LeveliU Achievement Vault:
  `https://leveliu.app/achievement-vault`
- Volio brag document template:
  `https://www.volio.ai/brag-document-template`
- Bragdocs:
  `https://www.bragdocs.com/`
