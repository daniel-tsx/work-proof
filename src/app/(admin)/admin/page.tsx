import type { Metadata } from "next";
import {
  Activity,
  CreditCard,
  DollarSign,
  FileText,
  FolderKanban,
  Trophy,
  UserCheck,
  Users,
} from "lucide-react";

import { MiniBarChart } from "@/components/admin/mini-bar-chart";
import { PageHeader } from "@/components/app/page-header";
import { Counter } from "@/components/motion/counter";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireAdmin } from "@/lib/admin/auth";
import { getAdminOverview } from "@/lib/admin/queries";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Admin · Overview" };

function StatCard({
  label,
  value,
  prefix,
  suffix,
  hint,
  icon: Icon,
}: {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  hint?: string;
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
          <Counter value={value} prefix={prefix} suffix={suffix} />
        </CardTitle>
      </CardHeader>
      {hint && (
        <CardContent className="-mt-1 text-xs text-muted-foreground">
          {hint}
        </CardContent>
      )}
    </Card>
  );
}

function SeriesCard({
  title,
  total,
  data,
}: {
  title: string;
  total: number;
  data: { date: string; value: number }[];
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <div className="flex flex-col gap-1">
          <CardTitle className="text-base">{title}</CardTitle>
          <CardDescription>Last 14 days</CardDescription>
        </div>
        <span className="font-display text-2xl font-medium tabular-nums">
          {total}
        </span>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <MiniBarChart data={data} />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{formatDate(data[0]?.date)}</span>
          <span>{formatDate(data[data.length - 1]?.date)}</span>
        </div>
      </CardContent>
    </Card>
  );
}

export default async function AdminOverviewPage() {
  await requireAdmin();
  const data = await getAdminOverview();

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="Operations overview"
        description="Platform-wide metrics across every account. Updated live from the database."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Total users"
          value={data.users.total}
          icon={Users}
          hint={`${data.users.new30} new in the last 30 days`}
        />
        <StatCard
          label="Verified users"
          value={data.users.verified}
          icon={UserCheck}
          hint={`${data.users.unverified} not yet verified`}
        />
        <StatCard
          label="Active sessions"
          value={data.activeSessions}
          icon={Activity}
          hint="Unexpired sign-in sessions right now"
        />
        <StatCard
          label="Total wins"
          value={data.wins.total}
          icon={Trophy}
          hint={`${data.wins.new30} captured in the last 30 days`}
        />
        {data.billingEnabled ? (
          <>
            <StatCard
              label="Active subscribers"
              value={data.subscriptions.activeSubscribers}
              icon={CreditCard}
              hint={`${data.subscriptions.total} subscription records total`}
            />
            <StatCard
              label="Est. monthly revenue"
              value={data.subscriptions.estMonthlyRevenue}
              prefix="$"
              icon={DollarSign}
              hint="Monthly-equivalent across active Pro plans"
            />
          </>
        ) : (
          <StatCard
            label="Generated docs"
            value={data.content.generatedDocs}
            icon={FileText}
            hint="Brag docs, review drafts, packets, etc."
          />
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <SeriesCard
          title="New signups"
          total={data.users.new30}
          data={data.signupSeries}
        />
        <SeriesCard
          title="Wins captured"
          total={data.wins.new30}
          data={data.winSeries}
        />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription className="ledger-label flex items-center gap-2">
              <FolderKanban className="size-3.5 text-brass" />
              Projects
            </CardDescription>
            <CardTitle className="font-display text-2xl font-medium tabular-nums">
              {data.content.projects}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription className="ledger-label flex items-center gap-2">
              <CreditCard className="size-3.5 text-brass" />
              Review cycles
            </CardDescription>
            <CardTitle className="font-display text-2xl font-medium tabular-nums">
              {data.content.reviewCycles}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription className="ledger-label flex items-center gap-2">
              <FileText className="size-3.5 text-brass" />
              Generated docs
            </CardDescription>
            <CardTitle className="font-display text-2xl font-medium tabular-nums">
              {data.content.generatedDocs}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
