"use client";

import React from "react";
import { UserRole, AuthUser } from "@/types";
import {
  LayoutDashboard,
  MapPin,
  HeartHandshake,
  Package,
  Sparkles,
  Truck,
  BarChart3,
  ShieldCheck,
  History,
  LogOut,
  X
} from "lucide-react";
import { ResQLogo } from "./ui/ResQLogo";

interface SidebarProps {
  activeTab: string;
  onNavigateTab: (tab: string) => void;
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  authUser: AuthUser | null;
  onSignOut: () => void;
  onOpenLogin: () => void;
  criticalRequestsCount: number;
  availableStockCount: number;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onOpenHowItWorks?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onNavigateTab,
  currentRole,
  authUser,
  onSignOut,
  criticalRequestsCount,
  isOpenMobile,
  onCloseMobile,
}) => {
  const ROLE_NAV_CONFIG: Record<
    UserRole,
    {
      roleTitle: string;
      roleHint: string;
      allowedTabs: string[];
      customLabels: Record<string, string>;
    }
  > = {
    COORDINATOR: {
      roleTitle: "Coordinator",
      roleHint: "Review requests, match supplies, and dispatch deliveries",
      allowedTabs: [
        "OVERVIEW",
        "REQUESTS",
        "SUPPLIES",
        "ALLOCATIONS",
        "FULFILMENT",
        "MAP",
        "ANALYTICS",
        "AUDIT",
      ],
      customLabels: {
        OVERVIEW: "Dashboard",
        REQUESTS: "Aid Requests",
        SUPPLIES: "Supply Stock",
        ALLOCATIONS: "Match Supplies",
        FULFILMENT: "Deliveries",
        MAP: "Operations Map",
        ANALYTICS: "Analytics",
        AUDIT: "Activity Log",
      },
    },
    REQUESTER: {
      roleTitle: "Shelter (Requester)",
      roleHint: "Ask for emergency items and confirm when they arrive",
      allowedTabs: ["REQUESTS", "FULFILMENT", "MAP"],
      customLabels: {
        REQUESTS: "My Shelter Requests",
        FULFILMENT: "Incoming Deliveries",
        MAP: "Operations Map",
      },
    },
    DONOR: {
      roleTitle: "Donor / Warehouse",
      roleHint: "Add available supplies and track outbound deliveries",
      allowedTabs: ["SUPPLIES", "FULFILMENT", "ANALYTICS", "MAP"],
      customLabels: {
        SUPPLIES: "My Supplies",
        FULFILMENT: "Outbound Deliveries",
        ANALYTICS: "Donation Impact",
        MAP: "Operations Map",
      },
    },
    ADMIN: {
      roleTitle: "Administrator",
      roleHint: "Verify partner organizations and inspect activity history",
      allowedTabs: ["ADMIN", "AUDIT", "ANALYTICS", "OVERVIEW"],
      customLabels: {
        ADMIN: "Partners & Setup",
        AUDIT: "Activity Log",
        ANALYTICS: "Analytics",
        OVERVIEW: "Dashboard",
      },
    },
  };

  const currentRoleNav = ROLE_NAV_CONFIG[currentRole] || ROLE_NAV_CONFIG.COORDINATOR;

  const allNavItems = [
    {
      id: "OVERVIEW",
      label: "Dashboard",
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: "REQUESTS",
      label: "Aid Requests",
      icon: HeartHandshake,
      badge: criticalRequestsCount > 0 ? `${criticalRequestsCount} urgent` : null,
      badgeVariant: "critical",
    },
    {
      id: "SUPPLIES",
      label: "Supply Stock",
      icon: Package,
      badge: null,
    },
    {
      id: "ALLOCATIONS",
      label: "Match Supplies",
      icon: Sparkles,
      badge: "Smart",
      badgeVariant: "turquoise",
    },
    {
      id: "FULFILMENT",
      label: "Deliveries",
      icon: Truck,
      badge: null,
    },
    {
      id: "MAP",
      label: "Operations Map",
      icon: MapPin,
      badge: null,
    },
    {
      id: "ANALYTICS",
      label: "Analytics",
      icon: BarChart3,
      badge: null,
    },
    {
      id: "ADMIN",
      label: "Partners & Setup",
      icon: ShieldCheck,
      badge: null,
    },
    {
      id: "AUDIT",
      label: "Activity Log",
      icon: History,
      badge: null,
    },
  ];

  const navItems = currentRoleNav.allowedTabs
    .map((tabId) => allNavItems.find((item) => item.id === tabId))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map((item) => ({
      ...item,
      label: currentRoleNav.customLabels[item.id] || item.label,
    }));

  const roleStyles: Record<UserRole, { bg: string; text: string; border: string }> = {
    COORDINATOR: { bg: "bg-[#FEF2F2]", text: "text-[#F04452]", border: "border-[#FEE2E2]" },
    REQUESTER: { bg: "bg-[#FFFBEB]", text: "text-[#B45309]", border: "border-[#FEF3C7]" },
    DONOR: { bg: "bg-[#F0FDFA]", text: "text-[#0F766E]", border: "border-[#CCFBF1]" },
    ADMIN: { bg: "bg-[#F5F3FF]", text: "text-[#7C3AED]", border: "border-[#EDE9FE]" },
  };

  const roleStyle = roleStyles[currentRole] || roleStyles.COORDINATOR;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#FFFFFF] border-r border-[#E7EAF0] text-[#172033] select-none">
      {/* Brand Logo */}
      <div className="p-4 border-b border-[#E7EAF0] space-y-3">
        <div className="flex items-center justify-between">
          <ResQLogo variant="full" size="sm" animated={false} showTagline={false} />

          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-[#687386] hover:text-[#172033] hover:bg-[#F7F8FA] transition-colors cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Simple Role Summary Box */}
        <div className={`p-2.5 rounded-xl border ${roleStyle.bg} ${roleStyle.border}`}>
          <div className={`text-[11px] font-bold ${roleStyle.text}`}>
            {currentRoleNav.roleTitle} View
          </div>
          <p className="text-[11px] text-[#4A5568] mt-0.5 leading-snug">
            {currentRoleNav.roleHint}
          </p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-4 px-3 overflow-y-auto space-y-1" aria-label="Main navigation">
        <div className="px-3 mb-2">
          <span className="text-[10px] font-bold text-[#8C9BAE] uppercase tracking-wider">
            Menu
          </span>
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onNavigateTab(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] transition-all group cursor-pointer ${
                isActive
                  ? "bg-[#F7F8FA] text-[#172033] font-semibold border border-[#E7EAF0]"
                  : "text-[#4A5568] font-medium hover:text-[#172033] hover:bg-[#FAFBFD]"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? "text-[#F04452]" : "text-[#687386] group-hover:text-[#172033]"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge && (
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md leading-none shrink-0 ${
                    item.badgeVariant === "critical"
                      ? "bg-[#FEF2F2] text-[#F04452] border border-[#FEE2E2]"
                      : item.badgeVariant === "turquoise"
                      ? "bg-[#F0FDFA] text-[#0F766E] border border-[#CCFBF1]"
                      : "bg-[#F1F5F9] text-[#64748B]"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Active Disaster Context */}
        <div className="pt-4 px-1">
          <div className="p-3 rounded-xl bg-[#F7F8FA] border border-[#E7EAF0]">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#172033]">
              <span className="w-2 h-2 rounded-full bg-[#F04452]" />
              <span>Active Incident</span>
            </div>
            <p className="text-[11px] text-[#687386] mt-1 leading-snug">
              Cyclone Michaung &bull; Chennai Coastal Relief
            </p>
          </div>
        </div>
      </nav>

      {/* Signed-in User */}
      <div className="p-3 border-t border-[#E7EAF0] bg-[#FFFFFF]">
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#FAFBFD] border border-[#E7EAF0]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#172033] text-white font-bold text-xs flex items-center justify-center shrink-0">
              {authUser?.displayName ? authUser.displayName.charAt(0).toUpperCase() : "P"}
            </div>
            <div className="min-w-0 text-left">
              <div className="text-[12px] font-semibold text-[#172033] truncate">
                {authUser?.displayName || "Priya Sharma"}
              </div>
              <div className="text-[10px] text-[#687386] truncate">
                {authUser?.organisationName || "Coastal Relief"}
              </div>
            </div>
          </div>

          <button
            onClick={onSignOut}
            title="Sign out"
            className="p-1.5 rounded-lg text-[#8C9BAE] hover:text-[#F04452] hover:bg-[#FEF2F2] transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 h-screen fixed inset-y-0 left-0 z-40">
        {sidebarContent}
      </aside>

      {isOpenMobile && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10 animate-fade-in">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
