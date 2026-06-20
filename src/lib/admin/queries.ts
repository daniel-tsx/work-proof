import {
  count,
  desc,
  eq,
  gt,
  gte,
  ilike,
  inArray,
  or,
  sql,
} from "drizzle-orm";
import { format, startOfDay, subDays } from "date-fns";

import { db } from "@/db";
import {
  account,
  billingEvents,
  generatedDocs,
  profiles,
  projects,
  reviewCycles,
  session,
  subscriptions,
  user,
  wins,
} from "@/db/schema";
import { isBillingConfigured } from "@/lib/billing/config";
import {
  intervalForVariant,
  planFromSubscription,
  type Plan,
} from "@/lib/billing/plans";
import { cached } from "@/lib/cache";

export type AdminOverview = Awaited<ReturnType<typeof getAdminOverview>>;
export type TimePoint = { date: string; value: number };

/** Labels for the last `n` days, oldest → newest, as `yyyy-MM-dd`. */
function lastNDays(n: number): string[] {
  const now = new Date();
  return Array.from({ length: n }, (_, i) =>
    format(subDays(now, n - 1 - i), "yyyy-MM-dd"),
  );
}

/** Buckets timestamped rows into a per-day series over the given day labels. */
function bucketByDay(rows: { createdAt: Date }[], days: string[]): TimePoint[] {
  const counts = new Map(days.map((d) => [d, 0]));
  for (const row of rows) {
    const key = format(row.createdAt, "yyyy-MM-dd");
    if (counts.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return days.map((date) => ({ date, value: counts.get(date) ?? 0 }));
}

/** How long the platform overview may be served stale from Upstash (seconds). */
const OVERVIEW_CACHE_TTL = 60;

/**
 * Platform-wide metrics for the admin overview. Not owner-scoped — these are
 * cross-account aggregates that only `requireAdmin()` callers should reach.
 *
 * This fans out into ~9 aggregates (two of them full-table scans), so it's
 * cached for a short TTL in Upstash when configured. The data is platform-wide
 * (not user-specific) and an ops dashboard tolerates a few seconds of staleness;
 * the key is global, never per-user. Fails through to a live query when Upstash
 * isn't set up.
 */
export async function getAdminOverview() {
  return cached("admin:overview", OVERVIEW_CACHE_TTL, computeAdminOverview);
}

async function computeAdminOverview() {
  const now = new Date();
  const since7 = subDays(now, 7);
  const since30 = subDays(now, 30);
  const seriesDays = lastNDays(14);
  const seriesSince = startOfDay(subDays(now, 13));
  const billingEnabled = isBillingConfigured();

  const [
    [userAgg],
    [winAgg],
    [projectAgg],
    [cycleAgg],
    [docAgg],
    [sessionAgg],
    userSeriesRows,
    winSeriesRows,
    subs,
  ] = await Promise.all([
    db
      .select({
        total: count(),
        verified:
          sql<number>`count(*) filter (where ${user.emailVerified})`.mapWith(
            Number,
          ),
        new7: sql<number>`count(*) filter (where ${user.createdAt} >= ${since7})`.mapWith(
          Number,
        ),
        new30:
          sql<number>`count(*) filter (where ${user.createdAt} >= ${since30})`.mapWith(
            Number,
          ),
      })
      .from(user),
    db
      .select({
        total: count(),
        new7: sql<number>`count(*) filter (where ${wins.createdAt} >= ${since7})`.mapWith(
          Number,
        ),
        new30:
          sql<number>`count(*) filter (where ${wins.createdAt} >= ${since30})`.mapWith(
            Number,
          ),
      })
      .from(wins),
    db.select({ total: count() }).from(projects),
    db.select({ total: count() }).from(reviewCycles),
    db.select({ total: count() }).from(generatedDocs),
    db.select({ active: count() }).from(session).where(gt(session.expiresAt, now)),
    db
      .select({ createdAt: user.createdAt })
      .from(user)
      .where(gte(user.createdAt, seriesSince)),
    db
      .select({ createdAt: wins.createdAt })
      .from(wins)
      .where(gte(wins.createdAt, seriesSince)),
    billingEnabled
      ? db.select().from(subscriptions)
      : Promise.resolve([] as (typeof subscriptions.$inferSelect)[]),
  ]);

  let activeSubscribers = 0;
  let estMonthlyRevenue = 0;
  const statusCounts: Record<string, number> = {};
  for (const sub of subs) {
    statusCounts[sub.status] = (statusCounts[sub.status] ?? 0) + 1;
    if (planFromSubscription(sub) === "pro") {
      activeSubscribers += 1;
      const interval = intervalForVariant(sub.variantId);
      if (interval === "month") estMonthlyRevenue += 9;
      else if (interval === "year") estMonthlyRevenue += 90 / 12;
    }
  }

  return {
    billingEnabled,
    users: {
      total: userAgg.total,
      verified: userAgg.verified,
      unverified: userAgg.total - userAgg.verified,
      new7: userAgg.new7,
      new30: userAgg.new30,
    },
    wins: { total: winAgg.total, new7: winAgg.new7, new30: winAgg.new30 },
    content: {
      projects: projectAgg.total,
      reviewCycles: cycleAgg.total,
      generatedDocs: docAgg.total,
    },
    activeSessions: sessionAgg.active,
    subscriptions: {
      total: subs.length,
      activeSubscribers,
      estMonthlyRevenue: Math.round(estMonthlyRevenue),
      statusCounts,
    },
    signupSeries: bucketByDay(userSeriesRows, seriesDays),
    winSeries: bucketByDay(winSeriesRows, seriesDays),
  };
}

export const USERS_PAGE_SIZE = 25;

export type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  createdAt: Date;
  winCount: number;
  plan: Plan;
  subscriptionStatus: string | null;
};

export type AdminUserList = Awaited<ReturnType<typeof listUsers>>;

/**
 * A searchable, paginated slice of all accounts with their win count and
 * derived plan. Admin-only (cross-account). Search matches name or email.
 */
export async function listUsers(opts: { search?: string; page?: number }) {
  const search = opts.search?.trim();
  const page = Math.max(1, opts.page ?? 1);
  const where = search
    ? or(ilike(user.name, `%${search}%`), ilike(user.email, `%${search}%`))
    : undefined;

  const [[{ total }], rows] = await Promise.all([
    db.select({ total: count() }).from(user).where(where),
    db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        emailVerified: user.emailVerified,
        image: user.image,
        createdAt: user.createdAt,
      })
      .from(user)
      .where(where)
      .orderBy(desc(user.createdAt))
      .limit(USERS_PAGE_SIZE)
      .offset((page - 1) * USERS_PAGE_SIZE),
  ]);

  const ids = rows.map((r) => r.id);
  const [winCounts, subs] = await Promise.all([
    ids.length
      ? db
          .select({ userId: wins.userId, c: count() })
          .from(wins)
          .where(inArray(wins.userId, ids))
          .groupBy(wins.userId)
      : Promise.resolve([] as { userId: string; c: number }[]),
    ids.length && isBillingConfigured()
      ? db.select().from(subscriptions).where(inArray(subscriptions.userId, ids))
      : Promise.resolve([] as (typeof subscriptions.$inferSelect)[]),
  ]);

  const winByUser = new Map(winCounts.map((w) => [w.userId, w.c]));
  const subByUser = new Map(subs.map((s) => [s.userId, s]));

  const items: AdminUserRow[] = rows.map((r) => {
    const sub = subByUser.get(r.id);
    return {
      ...r,
      winCount: winByUser.get(r.id) ?? 0,
      plan: planFromSubscription(sub),
      subscriptionStatus: sub?.status ?? null,
    };
  });

  return {
    items,
    total,
    page,
    pageSize: USERS_PAGE_SIZE,
    pageCount: Math.max(1, Math.ceil(total / USERS_PAGE_SIZE)),
  };
}

export type AdminUserDetail = NonNullable<
  Awaited<ReturnType<typeof getUserDetail>>
>;

/** Full picture of one account for the admin user-detail page. */
export async function getUserDetail(userId: string) {
  const [row] = await db.select().from(user).where(eq(user.id, userId)).limit(1);
  if (!row) return null;

  const [
    [profile],
    [sub],
    [winAgg],
    [projectAgg],
    [cycleAgg],
    [docAgg],
    recentWins,
    sessions,
    accounts,
  ] = await Promise.all([
    db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1),
    isBillingConfigured()
      ? db
          .select()
          .from(subscriptions)
          .where(eq(subscriptions.userId, userId))
          .limit(1)
      : Promise.resolve([] as (typeof subscriptions.$inferSelect)[]),
    db.select({ c: count() }).from(wins).where(eq(wins.userId, userId)),
    db.select({ c: count() }).from(projects).where(eq(projects.userId, userId)),
    db
      .select({ c: count() })
      .from(reviewCycles)
      .where(eq(reviewCycles.userId, userId)),
    db
      .select({ c: count() })
      .from(generatedDocs)
      .where(eq(generatedDocs.userId, userId)),
    db
      .select({
        id: wins.id,
        title: wins.title,
        winDate: wins.winDate,
        impactCategory: wins.impactCategory,
      })
      .from(wins)
      .where(eq(wins.userId, userId))
      .orderBy(desc(wins.winDate), desc(wins.createdAt))
      .limit(5),
    db
      .select({
        id: session.id,
        createdAt: session.createdAt,
        expiresAt: session.expiresAt,
        ipAddress: session.ipAddress,
        userAgent: session.userAgent,
      })
      .from(session)
      .where(eq(session.userId, userId))
      .orderBy(desc(session.createdAt))
      .limit(20),
    db
      .select({ providerId: account.providerId, createdAt: account.createdAt })
      .from(account)
      .where(eq(account.userId, userId)),
  ]);

  const now = new Date();
  return {
    user: row,
    profile: profile ?? null,
    subscription: sub ?? null,
    plan: planFromSubscription(sub),
    counts: {
      wins: winAgg.c,
      projects: projectAgg.c,
      reviewCycles: cycleAgg.c,
      generatedDocs: docAgg.c,
    },
    recentWins,
    sessions: sessions.map((s) => ({ ...s, active: s.expiresAt > now })),
    accounts,
  };
}

export type AdminSubscriberList = Awaited<ReturnType<typeof listSubscribers>>;

/**
 * Every subscription record joined to its account. Returns an empty,
 * billing-disabled shell when Lemon Squeezy isn't configured.
 */
export async function listSubscribers() {
  if (!isBillingConfigured()) {
    return {
      billingEnabled: false as const,
      items: [],
      summary: { total: 0, active: 0, estMonthlyRevenue: 0 },
    };
  }

  const rows = await db
    .select({
      userId: subscriptions.userId,
      name: user.name,
      email: user.email,
      status: subscriptions.status,
      statusFormatted: subscriptions.statusFormatted,
      variantId: subscriptions.variantId,
      cardBrand: subscriptions.cardBrand,
      cardLastFour: subscriptions.cardLastFour,
      renewsAt: subscriptions.renewsAt,
      endsAt: subscriptions.endsAt,
      createdAt: subscriptions.createdAt,
    })
    .from(subscriptions)
    .innerJoin(user, eq(subscriptions.userId, user.id))
    .orderBy(desc(subscriptions.createdAt));

  let active = 0;
  let estMonthlyRevenue = 0;
  const items = rows.map((r) => {
    const plan = planFromSubscription(r);
    const interval = intervalForVariant(r.variantId);
    const monthly = interval === "month" ? 9 : interval === "year" ? 90 / 12 : 0;
    if (plan === "pro") {
      active += 1;
      estMonthlyRevenue += monthly;
    }
    return { ...r, plan, interval };
  });

  return {
    billingEnabled: true as const,
    items,
    summary: {
      total: items.length,
      active,
      estMonthlyRevenue: Math.round(estMonthlyRevenue),
    },
  };
}

export type AdminBillingEvent = Awaited<
  ReturnType<typeof listBillingEvents>
>[number];

/** The most recent verified webhook deliveries, newest first. */
export async function listBillingEvents(limit = 100) {
  return db
    .select({
      id: billingEvents.id,
      eventName: billingEvents.eventName,
      lemonSqueezyId: billingEvents.lemonSqueezyId,
      userId: billingEvents.userId,
      processed: billingEvents.processed,
      processingError: billingEvents.processingError,
      createdAt: billingEvents.createdAt,
    })
    .from(billingEvents)
    .orderBy(desc(billingEvents.createdAt))
    .limit(limit);
}
