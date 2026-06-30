"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  FileText,
  FolderKanban,
  Goal,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  ListChecks,
  Plus,
  Target,
  TrendingUp,
  Trophy,
} from "lucide-react";

import { Seal } from "@/components/brand";
import { NavUser } from "@/components/app/nav-user";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const NAV_GROUPS = [
  {
    label: "Your record",
    items: [
      { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { title: "Capture", href: "/capture", icon: Inbox },
      { title: "Wins", href: "/wins", icon: Trophy },
      { title: "Projects", href: "/projects", icon: FolderKanban },
      { title: "Review cycles", href: "/review-cycles", icon: CalendarCheck },
    ],
  },
  {
    label: "Growth",
    items: [
      { title: "Goals", href: "/goals", icon: Goal },
      { title: "Learning", href: "/learning", icon: GraduationCap },
    ],
  },
  {
    label: "Make your case",
    items: [
      { title: "Insights", href: "/insights", icon: TrendingUp },
      { title: "Promotion prep", href: "/prep", icon: Target },
      { title: "Rubrics", href: "/rubrics", icon: ListChecks },
      { title: "Brag docs", href: "/brag-docs", icon: FileText },
    ],
  },
] as const;

// Brass "bookmark" indicator on the active item — the archive signature.
const ACTIVE_INDICATOR = "data-active:shadow-[inset_2px_0_0_0_var(--brass)]";

type Props = {
  user: { name: string; email: string; image?: string | null };
  billingEnabled?: boolean;
  isAdmin?: boolean;
};

export function AppSidebar({ user, billingEnabled, isAdmin }: Props) {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="gap-3">
        <div className="flex h-8 items-center px-1 group-data-[collapsible=icon]:justify-center">
          <Link href="/dashboard" className="inline-flex items-center gap-2.5">
            <Seal className="size-8 shrink-0" />
            <span className="font-display text-[1.3rem] leading-none font-medium tracking-tight text-letterpress group-data-[collapsible=icon]:hidden">
              Cookd
            </span>
          </Link>
        </div>
        <Button
          render={<Link href="/wins/new" />}
          className="group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:p-0"
        >
          <Plus data-icon="inline-start" />
          <span className="group-data-[collapsible=icon]:hidden">New win</span>
        </Button>
      </SidebarHeader>
      <SidebarContent>
        {NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="ledger-label">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const active =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        isActive={active}
                        tooltip={item.title}
                        className={ACTIVE_INDICATOR}
                        render={<Link href={item.href} />}
                      >
                        <item.icon />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} billingEnabled={billingEnabled} isAdmin={isAdmin} />
      </SidebarFooter>
    </Sidebar>
  );
}
