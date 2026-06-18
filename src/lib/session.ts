import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/lib/auth";

/**
 * Reads the current session on the server. Memoized per-request with `cache`
 * so multiple calls in the same render don't re-hit the auth layer.
 */
export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

/**
 * Returns the signed-in user or redirects to /login. Use at the top of
 * protected pages/layouts and inside Server Actions.
 */
export async function requireUser() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }
  return session.user;
}
