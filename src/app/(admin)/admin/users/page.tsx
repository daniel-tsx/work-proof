import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { format } from "date-fns";

import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireAdmin } from "@/lib/admin/auth";
import { listUsers } from "@/lib/admin/queries";

export const metadata: Metadata = { title: "Admin · Users" };

function pageHref(q: string | undefined, page: number) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `/admin/users?${qs}` : "/admin/users";
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await requireAdmin();
  const { q, page } = await searchParams;
  const search = q?.trim() || undefined;
  const data = await listUsers({ search, page: Number(page) || 1 });

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="Users"
        description={`${data.total} account${data.total === 1 ? "" : "s"} total.`}
      />

      <form action="/admin/users" className="mb-4 flex max-w-sm items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            defaultValue={search}
            placeholder="Search name or email"
            className="pl-8"
            aria-label="Search users"
          />
        </div>
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>

      <div className="overflow-hidden rounded-xl ring-1 ring-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Wins</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="w-0" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-10 text-center text-muted-foreground"
                >
                  No users match{search ? ` “${search}”` : " yet"}.
                </TableCell>
              </TableRow>
            ) : (
              data.items.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <Link
                      href={`/admin/users/${u.id}`}
                      className="flex flex-col transition-colors hover:text-primary"
                    >
                      <span className="font-medium">{u.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {u.email}
                      </span>
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Badge variant={u.plan === "pro" ? "brass" : "secondary"}>
                      {u.plan === "pro" ? "Pro" : "Free"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {u.emailVerified ? (
                      <Badge variant="outline">Verified</Badge>
                    ) : (
                      <Badge variant="destructive">Unverified</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {u.winCount}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {format(u.createdAt, "MMM d, yyyy")}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      render={<Link href={`/admin/users/${u.id}`} />}
                      aria-label={`View ${u.name}`}
                    >
                      <ArrowRight />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {data.pageCount > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Page {data.page} of {data.pageCount}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={data.page <= 1}
              render={
                data.page <= 1 ? undefined : (
                  <Link href={pageHref(search, data.page - 1)} />
                )
              }
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={data.page >= data.pageCount}
              render={
                data.page >= data.pageCount ? undefined : (
                  <Link href={pageHref(search, data.page + 1)} />
                )
              }
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
