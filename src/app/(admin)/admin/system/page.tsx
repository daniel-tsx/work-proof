import type { Metadata } from "next";

import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { requireAdmin } from "@/lib/admin/auth";
import { getSystemStatus } from "@/lib/admin/system";

export const metadata: Metadata = { title: "Admin · System" };

export default async function AdminSystemPage() {
  await requireAdmin();
  const status = await getSystemStatus();

  return (
    <div>
      <PageHeader
        eyebrow="Admin · Tools"
        title="System"
        description="Which integrations are wired up in this environment. Read from configuration only — no secrets are shown."
      >
        <Badge variant="outline">env: {status.environment}</Badge>
      </PageHeader>

      <Card>
        <CardContent>
          <ul className="flex flex-col">
            {status.integrations.map((integration, i) => (
              <li key={integration.name}>
                {i > 0 && <Separator />}
                <div className="flex items-center justify-between gap-4 py-3">
                  <div className="flex flex-col">
                    <span className="font-medium">{integration.name}</span>
                    {integration.detail && (
                      <span className="text-xs text-muted-foreground">
                        {integration.detail}
                      </span>
                    )}
                  </div>
                  <Badge variant={integration.enabled ? "brass" : "secondary"}>
                    {integration.enabled ? "On" : "Off"}
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
