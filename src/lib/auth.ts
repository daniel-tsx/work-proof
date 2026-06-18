import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";

import { db } from "@/db";
import { account, session, user, verification } from "@/db/schema";
import {
  resetPasswordEmail,
  sendEmail,
  verificationEmail,
} from "@/lib/email";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user, session, account, verification },
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({ to: user.email, ...resetPasswordEmail(url) });
    },
  },
  emailVerification: {
    // Soft verification: send on sign-up and nudge in-app, but don't block
    // sign-in (no `requireEmailVerification` on emailAndPassword).
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      await sendEmail({ to: user.email, ...verificationEmail(url) });
    },
  },
  // Social providers are registered only when their credentials are present,
  // so the app runs fine without them. To enable Google, set GOOGLE_CLIENT_ID
  // and GOOGLE_CLIENT_SECRET (and NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true to show
  // the button).
  socialProviders:
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : undefined,

  // `nextCookies` must be the last plugin so Set-Cookie headers from Server
  // Actions are forwarded correctly.
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
