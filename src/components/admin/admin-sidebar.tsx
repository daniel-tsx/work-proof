"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  CreditCard,
  Gauge,
  ScrollText,
  ServerCog,
  Users,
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
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const NAV_GROUPS = [
  {
    label: "Operations",
    items: [
      { title: "Overview", href: "/admin", icon: Gauge },
      { title: "Users", href: "/admin/users", icon: Users },
      { title: "Subscribers", href: "/admin/subscribers", icon: CreditCard },
    ],
  },
  {
    label: "Tools",
    items: [
      { title: "Billing events", href: "/admin/billing-events", icon: ScrollText },
      { title: "System", href: "/admin/system", icon: ServerCog },
    ],
  },
] as const;

// Brass "bookmark" indicator on the active item — matches the app sidebar.
const ACTIVE_INDICATOR = "data-active:shadow-[inset_2px_0_0_0_var(--brass)]";

type Props = {
  user: { name: string; email: string; image?: string | null };
  billingEnabled?: boolean;
};

export function AdminSidebar({ user, billingEnabled }: Props) {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="gap-3">
        <div className="flex h-8 items-center px-1 group-data-[collapsible=icon]:justify-center">
          <Logo href="/admin" />
        </div>
        <Button
          variant="outline"
          render={<Link href="/dashboard" />}
          className="group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:p-0"
        >
          <ArrowLeft data-icon="inline-start" />
          <span className="group-data-[collapsible=icon]:hidden">
            Back to app
          </span>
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
                  // "/admin" must match exactly; the rest match nested routes.
                  const active =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname === item.href ||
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
        <NavUser user={user} billingEnabled={billingEnabled} isAdmin />
      </SidebarFooter>
    </Sidebar>
  );
}
