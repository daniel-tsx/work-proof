import { Suspense } from "react";
import { cookies } from "next/headers";

import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { SealLoader } from "@/components/app/seal-loader";
import { ThemeToggle } from "@/components/app/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { requireAdmin } from "@/lib/admin/auth";
import { isBillingConfigured } from "@/lib/billing/config";

// Internal admin — never index.
export const metadata = { robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={<SealLoader label="Verifying archive access" className="min-h-svh" />}
    >
      <AuthorizedAdminLayout>{children}</AuthorizedAdminLayout>
    </Suspense>
  );
}

async function AuthorizedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";

  const user = {
    name: admin.name,
    email: admin.email,
    image: admin.image,
  };

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AdminSidebar user={user} billingEnabled={isBillingConfigured()} />
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 bg-background/70 px-4 backdrop-blur-xl">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Badge variant="brass">Admin</Badge>
          <div className="flex-1" />
          <ThemeToggle />
          <span className="absolute inset-x-0 bottom-0 rule-brass" aria-hidden />
        </header>
        <main className="flex-1">
          <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
