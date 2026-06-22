import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { account } from "@/db/schema";

/**
 * Whether the user has an email/password credential. OAuth-only accounts
 * (e.g. signed in with Google) have no credential row, so they can't use the
 * change-password flow.
 */
export async function hasPasswordCredential(userId: string): Promise<boolean> {
  const rows = await db
    .select({ id: account.id })
    .from(account)
    .where(
      and(eq(account.userId, userId), eq(account.providerId, "credential")),
    )
    .limit(1);
  return rows.length > 0;
}
