"use client";

import { ThemeProvider } from "next-themes";
import posthog from "posthog-js";
import { PostHogProvider } from "posthog-js/react";

import { TooltipProvider } from "@/components/ui/tooltip";
import { isPostHogEnabled } from "@/lib/observability/config";

export function Providers({ children }: { children: React.ReactNode }) {
  const tree = (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <TooltipProvider delay={200}>{children}</TooltipProvider>
    </ThemeProvider>
  );

  // The posthog singleton is already initialized in instrumentation-client.ts;
  // the provider just exposes it to `usePostHog()`. Skip it entirely when off.
  if (!isPostHogEnabled()) return tree;

  return <PostHogProvider client={posthog}>{tree}</PostHogProvider>;
}
