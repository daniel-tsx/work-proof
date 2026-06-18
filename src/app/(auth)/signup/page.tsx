import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth/auth-form";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Create your account" };

export default async function SignupPage() {
  const session = await getSession();
  if (session?.user) redirect("/dashboard");

  return <AuthForm mode="signup" />;
}
