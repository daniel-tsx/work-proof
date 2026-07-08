import type { Metadata } from "next";
import Link from "next/link";
import { GraduationCap, Plus } from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
import { LearningSourceBadge } from "@/components/learning/learning-source-badge";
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
import { formatDate } from "@/lib/format";
import { listLearningEntries } from "@/lib/queries/learning";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Learning" };

export default async function LearningPage() {
  const user = await requireUser();
  const entries = await listLearningEntries(user.id);

  return (
    <div>
      <PageHeader
        eyebrow="Grow"
        title="Learning"
        description="Keep a record of what you're learning, so skill growth becomes evidence you can point to."
      >
        <Button render={<Link href="/learning/new" />}>
          <Plus data-icon="inline-start" />
          New entry
        </Button>
      </PageHeader>

      {entries.length === 0 ? (
        <Empty className="rounded-xl border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <GraduationCap />
            </EmptyMedia>
            <EmptyTitle>No learning logged yet</EmptyTitle>
            <EmptyDescription>
              Log a course, book, project, or lesson — anything that grew a
              skill. It becomes evidence of your development over time.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button render={<Link href="/learning/new" />}>
              <Plus data-icon="inline-start" />
              Log your first entry
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map((entry) => (
            <Card
              key={entry.id}
              className="relative transition-all hover:-translate-y-0.5 hover:shadow-lg hover:ring-brass/30"
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="leading-snug">
                    <Link
                      href={`/learning/${entry.id}`}
                      className="after:absolute after:inset-0 hover:text-primary"
                    >
                      {entry.title}
                    </Link>
                  </CardTitle>
                  <LearningSourceBadge sourceType={entry.sourceType} />
                </div>
                <CardDescription>{formatDate(entry.entryDate)}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-3">
                {entry.lesson && (
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {entry.lesson}
                  </p>
                )}
                {entry.skill && (
                  <div className="mt-auto flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline">{entry.skill}</Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
