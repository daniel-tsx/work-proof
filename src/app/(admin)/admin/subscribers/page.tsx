import type { Metadata } from "next";
import Link from "next/link";
import { CreditCard, DollarSign, Users } from "lucide-react";
import { format } from "date-fns";

import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireAdmin } from "@/lib/admin/auth";
import { listSubscribers } from "@/lib/admin/queries";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Admin · Subscribers" };

type BadgeVariant = "brass" | "outline" | "secondary" | "destructive";

function statusVariant(status: string): BadgeVariant {
  if (status === "active" || status === "on_trial") return "brass";
  if (status === "past_due" || status === "unpaid") return "destructive";
  return "secondary";
}

function Stat({
  label,
  value,
  prefix,
  icon: Icon,
}: {
  label: string;
  value: number;
  prefix?: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Card>
      <CardHeader>
        <CardDescription className="ledger-label flex items-center gap-2">
          <Icon className="size-3.5 text-brass" />
          {label}
        </CardDescription>
        <CardTitle className="font-display text-3xl font-medium tabular-nums">
          {prefix}
          {value}
        </CardTitle>
      </CardHeader>
    </Card>
  );
}

export default async function AdminSubscribersPage() {
  await requireAdmin();
  const data = await listSubscribers();

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="Subscribers"
        description="Lemon Squeezy subscription records across all accounts."
      />

      {!data.billingEnabled ? (
        <Empty className="rounded-xl ring-1 ring-border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CreditCard />
            </EmptyMedia>
            <EmptyTitle>Billing isn&apos;t configured</EmptyTitle>
            <EmptyDescription>
              Set the <code>LEMONSQUEEZY_*</code> environment variables to enable
              Free/Pro billing. Until then there are no subscriptions to manage.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Subscription records" value={data.summary.total} icon={Users} />
            <Stat label="Active subscribers" value={data.summary.active} icon={CreditCard} />
            <Stat
              label="Est. monthly revenue"
              value={data.summary.estMonthlyRevenue}
              prefix="$"
              icon={DollarSign}
            />
          </div>

          <div className="mt-6 overflow-hidden rounded-xl ring-1 ring-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Subscriber</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Renews / ends</TableHead>
                  <TableHead>Card</TableHead>
                  <TableHead>Since</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-10 text-center text-muted-foreground"
                    >
                      No subscriptions yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  data.items.map((s) => (
                    <TableRow key={s.userId}>
                      <TableCell>
                        <Link
                          href={`/admin/users/${s.userId}`}
                          className="flex flex-col transition-colors hover:text-primary"
                        >
                          <span className="font-medium">{s.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {s.email}
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Badge variant={s.plan === "pro" ? "brass" : "secondary"}>
                          {s.interval === "month"
                            ? "Pro · Monthly"
                            : s.interval === "year"
                              ? "Pro · Annual"
                              : s.plan === "pro"
                                ? "Pro"
                                : "Free"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusVariant(s.status)}>
                          {s.statusFormatted || s.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {s.endsAt
                          ? `Ends ${formatDate(s.endsAt.slice(0, 10))}`
                          : s.renewsAt
                            ? `Renews ${formatDate(s.renewsAt.slice(0, 10))}`
                            : "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {s.cardBrand
                          ? `${s.cardBrand} ···· ${s.cardLastFour}`
                          : "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(s.createdAt, "MMM d, yyyy")}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </div>
  );
}
