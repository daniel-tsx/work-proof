import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { format } from "date-fns";

import { UserActions } from "@/components/admin/user-actions";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireAdmin } from "@/lib/admin/auth";
import { getUserDetail } from "@/lib/admin/queries";
import { impactCategoryLabel } from "@/lib/constants";
import { formatDate, formatRelative } from "@/lib/format";

export const metadata: Metadata = { title: "Admin · User" };

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription className="ledger-label">{label}</CardDescription>
        <CardTitle className="font-display text-2xl font-medium tabular-nums">
          {value}
        </CardTitle>
      </CardHeader>
    </Card>
  );
}

export default async function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const detail = await getUserDetail(id);
  if (!detail) notFound();

  const { user, profile, subscription, plan, counts, recentWins, sessions, accounts } =
    detail;

  return (
    <div>
      <Button
        variant="ghost"
        size="sm"
        className="mb-4 -ml-2"
        render={<Link href="/admin/users" />}
      >
        <ArrowLeft data-icon="inline-start" />
        All users
      </Button>

      <PageHeader eyebrow="Admin · User" title={user.name} description={user.email}>
        <Badge variant={plan === "pro" ? "brass" : "secondary"}>
          {plan === "pro" ? "Pro" : "Free"}
        </Badge>
        {user.emailVerified ? (
          <Badge variant="outline">Verified</Badge>
        ) : (
          <Badge variant="destructive">Unverified</Badge>
        )}
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Wins" value={counts.wins} />
        <Stat label="Projects" value={counts.projects} />
        <Stat label="Review cycles" value={counts.reviewCycles} />
        <Stat label="Generated docs" value={counts.generatedDocs} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Account</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">User ID</span>
              <span className="truncate font-mono text-xs">{user.id}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Joined</span>
              <span>{format(user.createdAt, "MMM d, yyyy")}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Role / title</span>
              <span>{profile?.role || "—"}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Company</span>
              <span>{profile?.company || "—"}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">Sign-in methods</span>
              <span className="flex flex-wrap justify-end gap-1">
                {accounts.length === 0 ? (
                  <span className="text-muted-foreground">—</span>
                ) : (
                  accounts.map((a) => (
                    <Badge key={a.providerId} variant="secondary">
                      {a.providerId === "credential" ? "Password" : a.providerId}
                    </Badge>
                  ))
                )}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Subscription</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            {subscription ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Status</span>
                  <span>{subscription.statusFormatted || subscription.status}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Renews</span>
                  <span>{formatDate(subscription.renewsAt?.slice(0, 10))}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Ends</span>
                  <span>{formatDate(subscription.endsAt?.slice(0, 10))}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Card</span>
                  <span>
                    {subscription.cardBrand
                      ? `${subscription.cardBrand} ···· ${subscription.cardLastFour}`
                      : "—"}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">
                No subscription — this account is on the Free plan.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <UserActions
          userId={user.id}
          name={user.name}
          role={profile?.role ?? ""}
          emailVerified={user.emailVerified}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent wins</CardTitle>
          </CardHeader>
          <CardContent>
            {recentWins.length === 0 ? (
              <p className="text-sm text-muted-foreground">No wins captured yet.</p>
            ) : (
              <ul className="flex flex-col gap-2 text-sm">
                {recentWins.map((w) => (
                  <li key={w.id} className="flex items-center justify-between gap-3">
                    <span className="truncate">{w.title}</span>
                    <span className="flex shrink-0 items-center gap-2 text-muted-foreground">
                      <Badge variant="secondary">
                        {impactCategoryLabel(w.impactCategory)}
                      </Badge>
                      {formatDate(w.winDate)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Sessions</CardTitle>
            <CardDescription>Most recent sign-in sessions.</CardDescription>
          </CardHeader>
          <CardContent>
            {sessions.length === 0 ? (
              <p className="text-sm text-muted-foreground">No active sessions.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Started</TableHead>
                    <TableHead>IP</TableHead>
                    <TableHead>State</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sessions.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell>{formatRelative(s.createdAt)}</TableCell>
                      <TableCell className="font-mono text-xs">
                        {s.ipAddress || "—"}
                      </TableCell>
                      <TableCell>
                        {s.active ? (
                          <Badge variant="outline">Active</Badge>
                        ) : (
                          <Badge variant="secondary">Expired</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
