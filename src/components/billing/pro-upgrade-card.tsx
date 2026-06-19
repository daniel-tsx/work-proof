import Link from "next/link";
import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** A compact "this is a Pro feature" call-to-action that links to Billing. */
export function ProUpgradeCard({
  title = "A Pro feature",
  description,
  className,
}: {
  title?: string;
  description: string;
  className?: string;
}) {
  return (
    <Card className={cn("border-brass/40", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="size-4 text-brass" />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button render={<Link href="/billing" />}>
          <Sparkles data-icon="inline-start" />
          Upgrade to Pro
        </Button>
      </CardContent>
    </Card>
  );
}
