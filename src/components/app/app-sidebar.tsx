"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Plus,
  Target,
  TrendingUp,
  Trophy,
} from "lucide-react";

import { Logo } from "@/components/brand";
import { NavUser } from "@/components/app/nav-user";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const NAV_ITEMS = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Wins", href: "/wins", icon: Trophy },
  { title: "Insights", href: "/insights", icon: TrendingUp },
  { title: "Projects", href: "/projects", icon: FolderKanban },
  { title: "Review cycles", href: "/review-cycles", icon: CalendarCheck },
  { title: "Promotion prep", href: "/prep", icon: Target },
  { title: "Brag docs", href: "/brag-docs", icon: FileText },
] as const;

type Props = {
  user: { name: string; email: string; image?: string | null };
};

export function AppSidebar({ user }: Props) {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="gap-3">
        <div className="flex h-8 items-center px-1 group-data-[collapsible=icon]:justify-center">
          <Logo href="/dashboard" />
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
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => {
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={active}
                      tooltip={item.title}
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
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  );
}
