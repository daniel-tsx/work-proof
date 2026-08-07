import Link from "next/link";
import { Sparkles } from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";

/**
 * The Brag docs header is the same on every render — no user data in it. Shared
 * by `page.tsx` and `loading.tsx` so the destination (and its one action) is
 * recognizable the instant the route opens, and so the two can't drift apart.
 */
export function BragDocsPageHeader() {
  return (
    <PageHeader
      eyebrow="Documents"
      title="Brag docs"
      description="Turn selected wins into review drafts, promotion packets, resume bullets, and more."
    >
      <Button render={<Link href="/brag-docs/new" />}>
        <Sparkles data-icon="inline-start" />
        Generate
      </Button>
    </PageHeader>
  );
}
