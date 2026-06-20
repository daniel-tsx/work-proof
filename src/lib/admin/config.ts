/**
 * Admin access configuration. The admin dashboard is gated to a single email
 * address set via `ADMIN_EMAIL`. There is no admin role in the database — the
 * env var is the sole source of truth, so admin access can't be granted by
 * tampering with stored data and is trivial to rotate/revoke by changing the env.
 */
export const adminEnv = {
  email: process.env.ADMIN_EMAIL?.trim().toLowerCase() || undefined,
};

/** Whether an admin email is configured at all. Without it, /admin is closed. */
export function isAdminConfigured(): boolean {
  return Boolean(adminEnv.email);
}

/** True only for the exact configured admin email (case-insensitive). */
export function isAdminEmail(email: string | null | undefined): boolean {
  if (!adminEnv.email || !email) return false;
  return email.trim().toLowerCase() === adminEnv.email;
}
