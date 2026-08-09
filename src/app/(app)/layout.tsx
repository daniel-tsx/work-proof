import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { AppSidebar } from "@/components/app/app-sidebar";
import { IdentifyUser } from "@/components/app/identify-user";
import { SealLoader } from "@/components/app/seal-loader";
import { ThemeToggle } from "@/components/app/theme-toggle";
import { VerifyEmailBanner } from "@/components/auth/verify-email-banner";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { isAdminEmail } from "@/lib/admin/config";
import { isBillingConfigured } from "@/lib/billing/config";
import { getSession } from "@/lib/session";

// Private, per-user app — never index.
export const metadata = { robots: { index: false, follow: false } };

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={<SealLoader label="Opening your archive" className="min-h-svh" />}
    >
      <AuthenticatedAppLayout>{children}</AuthenticatedAppLayout>
    </Suspense>
  );
}

async function AuthenticatedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session?.user) redirect("/login");

  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";

  const user = {
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
  };

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <IdentifyUser id={session.user.id} email={session.user.email} />
      <AppSidebar
        user={user}
        billingEnabled={isBillingConfigured()}
        isAdmin={isAdminEmail(session.user.email)}
      />
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 bg-background/70 px-4 backdrop-blur-xl">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
          <div className="flex-1" />
          <ThemeToggle />
          <span className="absolute inset-x-0 bottom-0 rule-brass" aria-hidden />
        </header>
        <main className="flex-1">
          <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
            {!session.user.emailVerified && (
              <VerifyEmailBanner email={session.user.email} />
            )}
            {children}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
