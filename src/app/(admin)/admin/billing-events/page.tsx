import type { Metadata } from "next";
import Link from "next/link";
import { ScrollText } from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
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
import { listBillingEvents } from "@/lib/admin/queries";
import { formatRelative } from "@/lib/format";

export const metadata: Metadata = { title: "Admin · Billing events" };

export default async function AdminBillingEventsPage() {
  await requireAdmin();
  const events = await listBillingEvents();

  return (
    <div>
      <PageHeader
        eyebrow="Admin · Tools"
        title="Billing events"
        description="Verified Lemon Squeezy webhook deliveries — the audit trail behind every subscription change."
      />

      {events.length === 0 ? (
        <Empty className="rounded-xl ring-1 ring-border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ScrollText />
            </EmptyMedia>
            <EmptyTitle>No billing events yet</EmptyTitle>
            <EmptyDescription>
              Webhook deliveries from Lemon Squeezy will appear here once billing
              is live and events start arriving.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="overflow-hidden rounded-xl ring-1 ring-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Account</TableHead>
                <TableHead>Lemon Squeezy ID</TableHead>
                <TableHead>When</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {events.map((e) => (
                <TableRow key={e.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-mono text-xs">{e.eventName}</span>
                      {e.processingError && (
                        <span className="text-xs text-destructive">
                          {e.processingError}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {e.processingError ? (
                      <Badge variant="destructive">Failed</Badge>
                    ) : e.processed ? (
                      <Badge variant="outline">Processed</Badge>
                    ) : (
                      <Badge variant="secondary">Pending</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {e.userId ? (
                      <Link
                        href={`/admin/users/${e.userId}`}
                        className="font-mono text-xs underline-offset-4 hover:underline"
                      >
                        {e.userId.slice(0, 12)}…
                      </Link>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {e.lemonSqueezyId || "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatRelative(e.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
