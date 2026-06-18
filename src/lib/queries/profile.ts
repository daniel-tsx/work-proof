import { eq } from "drizzle-orm";

import { db } from "@/db";
import { profiles } from "@/db/schema";

/** The user's profile row, or undefined if they haven't saved settings yet. */
export async function getProfile(userId: string) {
  return db.query.profiles.findFirst({
    where: eq(profiles.userId, userId),
  });
}
