import "dotenv/config";
import { randomUUID } from "node:crypto";

import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";

import { db } from "./index";
import { seedDemoContent } from "./demo-data";
import { account, profiles, user } from "./schema";

const DEMO_EMAIL = "demo@cookd.work";
const DEMO_PASSWORD = "cookd-demo";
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

  await seedDemoContent(userId);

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
