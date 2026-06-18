import "dotenv/config";
import { randomUUID } from "node:crypto";

import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";

import { db } from "./index";
import {
  account,
  profiles,
  projects,
  reviewCycles,
  user,
  wins,
  type NewWin,
} from "./schema";

const DEMO_EMAIL = "demo@workproof.app";
const DEMO_PASSWORD = "workproof-demo";
const DEMO_NAME = "Jordan Rivera";

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set. Add it to your .env first.");
  }

  // Idempotent: removing the demo user cascades to all their data.
  await db.delete(user).where(eq(user.email, DEMO_EMAIL));

  const userId = randomUUID();
  await db.insert(user).values({
    id: userId,
    name: DEMO_NAME,
    email: DEMO_EMAIL,
    emailVerified: true,
  });

  // Credential account so the demo user can sign in with email/password.
  await db.insert(account).values({
    id: randomUUID(),
    accountId: userId,
    providerId: "credential",
    userId,
    password: await hashPassword(DEMO_PASSWORD),
  });

  await db.insert(profiles).values({
    userId,
    role: "Senior Product Engineer",
    company: "Northwind · Growth",
    preferredTone: "professional",
  });

  const [onboarding, internalTools, aiFeatures] = await db
    .insert(projects)
    .values([
      {
        userId,
        name: "Onboarding revamp",
        description:
          "End-to-end rework of the new-user first-run experience to lift activation.",
        role: "Tech lead",
        status: "active",
        startDate: "2026-01-06",
        tags: ["growth", "activation"],
      },
      {
        userId,
        name: "Internal tools",
        description: "Shared components and tooling for internal teams.",
        role: "Contributor",
        status: "active",
        startDate: "2025-11-01",
        tags: ["platform", "design-system"],
      },
      {
        userId,
        name: "AI features",
        description: "Assistant features and prompt infrastructure.",
        role: "Owner",
        status: "active",
        startDate: "2026-02-01",
        tags: ["ai", "cost"],
      },
    ])
    .returning({ id: projects.id });

  const [h1Review, promoPacket] = await db
    .insert(reviewCycles)
    .values([
      {
        userId,
        name: "2026 H1 Performance Review",
        startDate: "2026-01-01",
        endDate: "2026-06-30",
        reviewDate: "2026-07-15",
        goal: "Show consistent, measurable impact across delivery and collaboration.",
      },
      {
        userId,
        name: "Promotion Packet Q3",
        startDate: "2026-01-01",
        endDate: "2026-08-31",
        reviewDate: "2026-09-10",
        goal: "Make the case for Staff: scope, leadership, and cross-team impact.",
      },
    ])
    .returning({ id: reviewCycles.id });

  const demoWins: NewWin[] = [
    {
      userId,
      projectId: onboarding.id,
      reviewCycleId: h1Review.id,
      title: "Reduced onboarding drop-off by improving the first-run checklist",
      winDate: "2026-03-12",
      roleContext: "Tech lead on the Growth team",
      situation:
        "New users were abandoning setup partway through; the first-run checklist was long and unclear.",
      action:
        "Reordered the steps around the first 'aha' moment, rewrote the copy, and instrumented each step to find the biggest drop.",
      result:
        "More new users reached an activated state in their first week, and support questions about setup fell noticeably.",
      impactSummary:
        "Reworked the first-run checklist and lifted first-week activation.",
      impactCategory: "customer-impact",
      impactMetric: "First-week activation up from 41% to 52%",
      skills: ["product sense", "data analysis", "UX writing"],
      peopleInvolved: ["Design", "Growth", "Support"],
      evidenceLinks: ["https://example.com/onboarding-experiment"],
      strengthScore: 5,
    },
    {
      userId,
      reviewCycleId: h1Review.id,
      title: "Helped unblock a cross-team API integration",
      winDate: "2026-02-20",
      roleContext: "Engineer partnering with the Platform team",
      situation:
        "Two teams were blocked on an ambiguous API contract and had stalled for over a week.",
      action:
        "Facilitated a working session, proposed a clear contract, and wrote the adapter to prove it end-to-end.",
      result: "Both teams unblocked and shipped ahead of their deadline.",
      impactSummary: "Drove alignment on an API contract that unblocked two teams.",
      impactCategory: "collaboration",
      impactMetric: "2 teams unblocked; shipped ~1 week early",
      skills: ["cross-team collaboration", "API design", "facilitation"],
      peopleInvolved: ["Platform team", "Payments team"],
      evidenceLinks: [],
      strengthScore: 4,
    },
    {
      userId,
      projectId: internalTools.id,
      title: "Created reusable design system components for internal tools",
      winDate: "2026-01-28",
      roleContext: "Contributor to the internal tools guild",
      situation:
        "Internal tools each rebuilt the same UI, leading to inconsistency and wasted effort.",
      action:
        "Extracted a set of accessible, documented React components and migrated two tools to them.",
      result:
        "Teams now reuse shared components instead of rebuilding, and internal UIs feel consistent.",
      impactSummary:
        "Built reusable, accessible components adopted across internal tools.",
      impactCategory: "technical-impact",
      impactMetric: null,
      skills: ["design systems", "React", "accessibility"],
      peopleInvolved: ["Internal tools guild"],
      evidenceLinks: ["https://example.com/internal-ds"],
      strengthScore: 4,
    },
    {
      userId,
      projectId: internalTools.id,
      reviewCycleId: promoPacket.id,
      title: "Investigated and fixed a production performance issue",
      winDate: "2026-04-03",
      roleContext: "On-call engineer",
      situation:
        "A core page had degraded to slow load times, hurting daily users during peak hours.",
      action:
        "Profiled the request path, found an N+1 query and a missing index, and shipped a targeted fix.",
      result: "The page returned to fast, reliable load times under peak load.",
      impactSummary: "Diagnosed and fixed a production slowdown on a core page.",
      impactCategory: "technical-impact",
      impactMetric: "p95 latency down ~38%",
      skills: ["profiling", "Postgres", "debugging"],
      peopleInvolved: ["On-call rotation"],
      evidenceLinks: [],
      strengthScore: 5,
    },
    {
      userId,
      reviewCycleId: promoPacket.id,
      title: "Mentored a junior teammate through their first major feature",
      winDate: "2026-05-09",
      roleContext: "Mentor and reviewer",
      situation:
        "A newer teammate was ramping up and owned their first significant feature.",
      action:
        "Paired regularly, gave focused code reviews, and helped them break the work into shippable pieces.",
      result:
        "They shipped the feature with confidence and are now mentoring others.",
      impactSummary:
        "Mentored a teammate to ship their first major feature independently.",
      impactCategory: "mentorship",
      impactMetric: null,
      skills: ["mentoring", "code review", "communication"],
      peopleInvolved: ["A junior teammate"],
      evidenceLinks: [],
      strengthScore: 3,
    },
    {
      userId,
      projectId: aiFeatures.id,
      reviewCycleId: promoPacket.id,
      title: "Improved the AI prompt flow and reduced token usage by 28%",
      winDate: "2026-05-22",
      roleContext: "Owner of the assistant feature",
      situation:
        "The assistant's prompts were verbose, raising latency and provider cost.",
      action:
        "Restructured the prompt, added an evaluation set to guard quality, and trimmed redundant context.",
      result:
        "Cost dropped meaningfully with no measurable drop in answer quality.",
      impactSummary:
        "Streamlined prompts to cut token usage while holding quality steady.",
      impactCategory: "cost-saving",
      impactMetric: "Token usage down 28% (~$3k/mo saved)",
      skills: ["prompt engineering", "evaluation", "cost optimization"],
      peopleInvolved: ["AI team"],
      evidenceLinks: ["https://example.com/prompt-eval"],
      strengthScore: 5,
    },
    {
      userId,
      projectId: onboarding.id,
      reviewCycleId: h1Review.id,
      title: "Handled urgent client feedback before launch",
      winDate: "2026-06-05",
      roleContext: "Engineer on the launch team",
      situation:
        "A key client raised blocking feedback two days before a launch.",
      action:
        "Triaged the issues, negotiated scope with stakeholders, and shipped the must-haves on time.",
      result: "Launched on schedule with the client's blocking concerns resolved.",
      impactSummary:
        "Triaged last-minute client feedback and protected the launch date.",
      impactCategory: "crisis-handling",
      impactMetric: null,
      skills: ["stakeholder management", "prioritization", "composure"],
      peopleInvolved: ["Client", "Launch team"],
      evidenceLinks: [],
      strengthScore: 4,
    },
  ];

  await db.insert(wins).values(demoWins);

  console.log("\n✅ Seeded demo data.");
  console.log("   Sign in with:");
  console.log(`   • Email:    ${DEMO_EMAIL}`);
  console.log(`   • Password: ${DEMO_PASSWORD}\n`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  });
