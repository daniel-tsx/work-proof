import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Link2, Lock, Pencil, Sparkles } from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
import { ConfirmDelete } from "@/components/app/confirm-delete";
import { StrengthDots } from "@/components/wins/strength-dots";
import { StrengthenPanel } from "@/components/wins/strengthen-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { deleteWin } from "@/lib/actions/wins";
import { impactCategoryLabel } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { getWin } from "@/lib/queries/wins";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Win" };

function Section({ label, text }: { label: string; text: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <h2 className="text-sm font-semibold tracking-tight text-muted-foreground">
        {label}
      </h2>
      <p className="whitespace-pre-line leading-relaxed">{text}</p>
    </div>
  );
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right">{children}</span>
    </div>
  );
}

export default async function WinDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const win = await getWin(id, user.id);
  if (!win) notFound();

  const hasNarrative = win.situation || win.action || win.result;

  return (
    <div>
      <PageHeader title={win.title}>
        <Button
          variant="outline"
          render={<Link href={`/brag-docs/new?winIds=${id}`} />}
        >
          <Sparkles data-icon="inline-start" />
          Add to brag doc
        </Button>
        <Button variant="outline" render={<Link href={`/wins/${id}/edit`} />}>
          <Pencil data-icon="inline-start" />
          Edit
        </Button>
        <ConfirmDelete
          action={deleteWin.bind(null, id)}
          title="Delete this win?"
          description="This piece of evidence will be permanently removed."
          successMessage="Win deleted."
          redirectTo="/wins"
        />
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardContent className="flex flex-col gap-6">
              {win.impactSummary && (
                <p className="text-lg leading-relaxed">{win.impactSummary}</p>
              )}

              {win.impactMetric && (
                <div className="rounded-lg bg-accent px-4 py-3 text-accent-foreground">
                  <span className="text-xs font-medium uppercase tracking-wide opacity-70">
                    Measured impact
                  </span>
                  <p className="mt-0.5 font-medium">{win.impactMetric}</p>
                </div>
              )}

              {hasNarrative && (
                <div className="flex flex-col gap-5">
                  {win.situation && (
                    <Section label="The situation" text={win.situation} />
                  )}
                  {win.action && (
                    <Section label="What I did" text={win.action} />
                  )}
                  {win.result && (
                    <Section label="Why it mattered" text={win.result} />
                  )}
                </div>
              )}

              {win.notes && (
                <>
                  <Separator />
                  <Section label="Notes" text={win.notes} />
                </>
              )}
            </CardContent>
          </Card>

          {win.evidenceLinks.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Evidence</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="flex flex-col gap-2">
                  {win.evidenceLinks.map((link, i) => (
                    <li key={i}>
                      <a
                        href={link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex max-w-full items-center gap-2 text-sm text-primary underline-offset-4 hover:underline"
                      >
                        <Link2 className="size-4 shrink-0" />
                        <span className="truncate">{link}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <StrengthenPanel winId={win.id} />

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Details</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 text-sm">
              <DetailRow label="Date">{formatDate(win.winDate)}</DetailRow>
              <DetailRow label="Category">
                <Badge variant="secondary">
                  {impactCategoryLabel(win.impactCategory)}
                </Badge>
              </DetailRow>
              {win.strengthScore ? (
                <DetailRow label="Strength">
                  <StrengthDots value={win.strengthScore} />
                </DetailRow>
              ) : null}
              {win.project && (
                <DetailRow label="Project">
                  <Link
                    href={`/projects/${win.project.id}`}
                    className="text-primary underline-offset-4 hover:underline"
                  >
                    {win.project.name}
                  </Link>
                </DetailRow>
              )}
              {win.reviewCycle && (
                <DetailRow label="Review cycle">
                  <Link
                    href={`/review-cycles/${win.reviewCycle.id}`}
                    className="text-primary underline-offset-4 hover:underline"
                  >
                    {win.reviewCycle.name}
                  </Link>
                </DetailRow>
              )}
              {win.roleContext && (
                <DetailRow label="Role">{win.roleContext}</DetailRow>
              )}
              <DetailRow label="Visibility">
                <span className="inline-flex items-center gap-1 text-muted-foreground">
                  <Lock className="size-3" />
                  {win.isPrivate ? "Private" : "Shareable"}
                </span>
              </DetailRow>
            </CardContent>
          </Card>

          {(win.skills.length > 0 || win.peopleInvolved.length > 0) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Context</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {win.skills.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <span className="text-sm text-muted-foreground">Skills</span>
                    <div className="flex flex-wrap gap-1.5">
                      {win.skills.map((skill) => (
                        <Badge key={skill} variant="outline">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {win.peopleInvolved.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <span className="text-sm text-muted-foreground">
                      People &amp; teams
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {win.peopleInvolved.map((person) => (
                        <Badge key={person} variant="secondary">
                          {person}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
