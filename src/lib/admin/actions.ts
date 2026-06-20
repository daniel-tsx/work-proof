"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { profiles, session, user } from "@/db/schema";
import { requireAdmin } from "@/lib/admin/auth";
import { emptyToNull } from "@/lib/format";
import {
  adminUpdateUserSchema,
  type AdminUpdateUserInput,
} from "@/lib/validators/admin";

type Result = { ok: boolean; error?: string };

/** Force email verification for an account (e.g. to unblock a stuck user). */
export async function markUserVerified(userId: string): Promise<Result> {
  await requireAdmin();
  try {
    await db
      .update(user)
      .set({ emailVerified: true, updatedAt: new Date() })
      .where(eq(user.id, userId));
    revalidatePath(`/admin/users/${userId}`);
    revalidatePath("/admin/users");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not verify this user." };
  }
}

/** Delete every session for a user — signs them out of all devices. */
export async function revokeUserSessions(userId: string): Promise<Result> {
  await requireAdmin();
  try {
    await db.delete(session).where(eq(session.userId, userId));
    revalidatePath(`/admin/users/${userId}`);
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not revoke sessions." };
  }
}

/** Edit a user's display name and role/title (stored on their profile). */
export async function updateAdminUser(
  input: AdminUpdateUserInput,
): Promise<Result> {
  await requireAdmin();
  const data = adminUpdateUserSchema.parse(input);
  try {
    await db
      .update(user)
      .set({ name: data.name.trim(), updatedAt: new Date() })
      .where(eq(user.id, data.userId));

    await db
      .insert(profiles)
      .values({ userId: data.userId, role: emptyToNull(data.role) })
      .onConflictDoUpdate({
        target: profiles.userId,
        set: { role: emptyToNull(data.role), updatedAt: new Date() },
      });

    revalidatePath(`/admin/users/${data.userId}`);
    revalidatePath("/admin/users");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save changes." };
  }
}
