import type { Metadata } from "next";

import { PageHeader } from "@/components/app/page-header";
import { CaptureInbox } from "@/components/capture/capture-inbox";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Capture" };

export default async function CapturePage() {
  await requireUser();

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Capture"
        description="Paste a messy recap and we'll sort it into wins, goals, and learning you can review before saving."
      />
      <CaptureInbox />
    </div>
  );
}
