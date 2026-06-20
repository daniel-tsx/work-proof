import { notFound, redirect } from "next/navigation";

import { getSession } from "@/lib/session";

import { isAdminEmail } from "./config";

/**
 * Server-side check for whether the current session belongs to the configured
 * admin. Returns a boolean (never redirects) — use it to conditionally render
 * an entry point into the admin area.
 */
export async function isAdmin(): Promise<boolean> {
  const session = await getSession();
  return isAdminEmail(session?.user?.email);
}

/**
 * Gate for admin-only pages/actions. Redirects anonymous visitors to /login,
 * and returns a 404 for signed-in non-admins so the admin area's existence
 * isn't disclosed. Returns the admin user on success.
 */
export async function requireAdmin() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }
  if (!isAdminEmail(session.user.email)) {
    notFound();
  }
  return session.user;
}
