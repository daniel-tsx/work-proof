import type { Metadata } from "next";
import Link from "next/link";
import { FileText, Sparkles } from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { docFormatLabel } from "@/lib/constants";
import { formatRelative } from "@/lib/format";
import { listGeneratedDocs } from "@/lib/queries/generated-docs";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Brag docs" };

export default async function BragDocsPage() {
  const user = await requireUser();
  const docs = await listGeneratedDocs(user.id);

  return (
    <div>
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

      {docs.length === 0 ? (
        <Empty className="rounded-xl border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileText />
            </EmptyMedia>
            <EmptyTitle>No documents yet</EmptyTitle>
            <EmptyDescription>
              Generate your first draft from the wins you&rsquo;ve captured. You
              can edit, copy, and export whatever it produces.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button render={<Link href="/brag-docs/new" />}>
              <Sparkles data-icon="inline-start" />
              Generate a brag doc
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {docs.map((doc) => (
            <Card
              key={doc.id}
              className="relative transition-all hover:-translate-y-0.5 hover:ring-brass/30"
            >
              <CardHeader>
                <CardTitle className="leading-snug">
                  <Link
                    href={`/brag-docs/${doc.id}`}
                    className="after:absolute after:inset-0 hover:text-primary"
                  >
                    {doc.title}
                  </Link>
                </CardTitle>
                <CardDescription>
                  Created {formatRelative(doc.createdAt)}
                </CardDescription>
              </CardHeader>
              <CardContent className="mt-auto flex items-center justify-between">
                <Badge variant="secondary">{docFormatLabel(doc.format)}</Badge>
                <span className="text-xs text-muted-foreground">
                  {doc.selectedWinIds.length} win
                  {doc.selectedWinIds.length === 1 ? "" : "s"}
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
