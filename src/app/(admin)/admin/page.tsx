import type { Metadata } from "next";

import { PageHeader } from "@/components/app/page-header";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Admin · Overview" };

export default async function AdminOverviewPage() {
  await requireAdmin();

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="Operations overview"
        description="Platform-wide metrics across every account."
      />
    </div>
  );
}
