import "dotenv/config";
import { count, eq } from "drizzle-orm";

import { db } from "./index";
import { seedDemoContent } from "./demo-data";
import { user, wins } from "./schema";

/**
 * Seeds the shared demo content (projects, review cycles, wins) onto an
 * EXISTING account, identified by user id. Unlike `seed.ts` it never creates or
 * deletes a user, and it refuses to run against an account that already has wins
 * unless `--force` is passed — so it can't clobber real data.
 *
 *   tsx src/db/seed-account.ts <userId> [--force]
 */
async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set.");
  }

  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const userId = args.find((a) => !a.startsWith("--"));

  if (!userId) {
    throw new Error("Usage: tsx src/db/seed-account.ts <userId> [--force]");
  }

  const [existing] = await db
    .select({ id: user.id, name: user.name, email: user.email })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  if (!existing) {
    throw new Error(
      `No user with id "${userId}". Refusing to seed — this script never creates a user.`,
    );
  }

  const [{ value: existingWins }] = await db
    .select({ value: count() })
    .from(wins)
    .where(eq(wins.userId, userId));

  if (existingWins > 0 && !force) {
    throw new Error(
      `Account "${existing.email}" already has ${existingWins} win(s). ` +
        "Re-run with --force to add demo content on top.",
    );
  }

  console.log(`Seeding demo content for ${existing.name} <${existing.email}>…`);
  const counts = await seedDemoContent(userId);

  console.log(
    `\n✅ Seeded ${counts.wins} wins, ${counts.projects} projects, and ` +
      `${counts.reviewCycles} review cycles for ${existing.email}.\n`,
  );
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Account seed failed:", error);
    process.exit(1);
  });
