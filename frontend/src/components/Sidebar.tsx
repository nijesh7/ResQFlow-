"use client";

import React from "react";
import { UserRole, AuthUser } from "@/types";
import {
  Home,
  MapPin,
  HeartHandshake,
  Package,
  Truck,
  BarChart3,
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
  readyMatchesCount?: number;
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
  readyMatchesCount = 0,
  isOpenMobile,
  onCloseMobile,
}) => {
  const ROLE_NAV_CONFIG: Record<
    UserRole,
    {
      mainTabs: string[];
      secondaryTabs: string[];
      customLabels: Record<string, string>;
    }
  > = {
    COORDINATOR: {
      mainTabs: ["OVERVIEW", "REQUESTS", "SUPPLIES", "SEND", "MAP"],
      secondaryTabs: ["REPORTS"],
      customLabels: {
        OVERVIEW: "Home",
        REQUESTS: "Requests",
        SUPPLIES: "Supplies",
        SEND: "Match & Deliver",
        MAP: "Map",
        REPORTS: "Reports & Admin",
      },
    },
    REQUESTER: {
      mainTabs: ["REQUESTS", "FULFILMENT", "MAP"],
      secondaryTabs: [],
      customLabels: {
        REQUESTS: "My Requests",
        FULFILMENT: "My Deliveries",
        MAP: "Map",
      },
    },
    DONOR: {
      mainTabs: ["SUPPLIES", "FULFILMENT", "MAP"],
      secondaryTabs: ["REPORTS"],
      customLabels: {
        SUPPLIES: "My Supplies",
        FULFILMENT: "Deliveries",
        MAP: "Map",
        REPORTS: "Impact & Reports",
      },
    },
    ADMIN: {
      mainTabs: ["REPORTS", "OVERVIEW", "MAP"],
      secondaryTabs: [],
      customLabels: {
        REPORTS: "Partners & Logs",
        OVERVIEW: "Home",
        MAP: "Map",
      },
    },
  };

  const config = ROLE_NAV_CONFIG[currentRole] || ROLE_NAV_CONFIG.COORDINATOR;

  const allNavItems = [
    {
      id: "OVERVIEW",
      label: "Home",
      icon: Home,
      badge: null,
    },
    {
      id: "REQUESTS",
      label: "Requests",
      icon: HeartHandshake,
      badge: criticalRequestsCount > 0 ? `${criticalRequestsCount}` : null,
      badgeVariant: "critical",
    },
    {
      id: "SUPPLIES",
      label: "Supplies",
      icon: Package,
      badge: null,
    },
    {
      id: "SEND",
      label: "Match & Deliver",
      icon: Truck,
      badge: readyMatchesCount > 0 ? `${readyMatchesCount}` : null,
      badgeVariant: "ready",
    },
    {
      id: "FULFILMENT",
      label: "Deliveries",
      icon: Truck,
      badge: null,
    },
    {
      id: "MAP",
      label: "Map",
      icon: MapPin,
      badge: null,
    },
    {
      id: "REPORTS",
      label: "Reports & Admin",
      icon: BarChart3,
      badge: null,
    },
  ];

  const getItems = (ids: string[]) =>
    ids
      .map((id) => allNavItems.find((item) => item.id === id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .map((item) => ({
        ...item,
        label: config.customLabels[item.id] || item.label,
      }));

  const mainItems = getItems(config.mainTabs);
  const secondaryItems = getItems(config.secondaryTabs);

  const renderNavButton = (item: ReturnType<typeof getItems>[number]) => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;
    return (
      <button
        key={item.id}
        onClick={() => {
          onNavigateTab(item.id);
          onCloseMobile();
        }}
        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] transition-colors group cursor-pointer ${
          isActive
            ? "bg-[#232936] text-[#F8FAFC] font-semibold"
            : "text-[#9CA3AF] font-medium hover:text-[#F8FAFC] hover:bg-[#1C212C]"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Icon
            className={`w-4 h-4 shrink-0 transition-colors ${
              isActive ? "text-[#D9383A]" : "text-[#6B7280] group-hover:text-[#D1D5DB]"
            }`}
          />
          <span className="truncate">{item.label}</span>
        </div>

        {item.badge && (
          <span
            className={`text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded leading-none shrink-0 ${
              item.badgeVariant === "critical"
                ? "bg-[#D9383A]/20 text-[#FCA5A5]"
                : "bg-[#157A5C]/25 text-[#6EE7B7]"
            }`}
          >
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#151922] border-r border-[#232936] text-[#F5F5F4] select-none">
      {/* Brand */}
      <div className="h-14 px-4 border-b border-[#232936] flex items-center justify-between">
        <ResQLogo variant="full" size="sm" theme="dark" animated={false} showTagline={false} />
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-[#9CA3AF] hover:text-white hover:bg-[#232936] transition-colors cursor-pointer"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 overflow-y-auto space-y-1" aria-label="Main navigation">
        {mainItems.map(renderNavButton)}

        {secondaryItems.length > 0 && (
          <div className="pt-4 mt-4 border-t border-[#232936] space-y-1">
            {secondaryItems.map(renderNavButton)}
          </div>
        )}
      </nav>

      {/* Active Incident + User */}
      <div className="p-3 border-t border-[#232936] space-y-2.5">
        <div className="px-3 py-2 rounded-lg bg-[#1C212C] border border-[#2A3140] flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[#D9383A] shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#F5F5F4] truncate">Cyclone Michaung</div>
            <div className="text-[11px] text-[#9CA3AF] truncate">Chennai Coastal Zone</div>
          </div>
        </div>

        <div className="flex items-center justify-between p-2 rounded-lg hover:bg-[#1C212C] transition-colors">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-md bg-[#2A3140] text-[#F5F5F4] font-semibold text-xs flex items-center justify-center shrink-0">
              {authUser?.displayName ? authUser.displayName.charAt(0).toUpperCase() : "P"}
            </div>
            <div className="min-w-0 text-left">
              <div className="text-xs font-medium text-[#F5F5F4] truncate">
                {authUser?.displayName || "Priya Sharma"}
              </div>
              <div className="text-[11px] text-[#9CA3AF] truncate">
                {authUser?.organisationName || "Coastal Relief"}
              </div>
            </div>
          </div>

          <button
            onClick={onSignOut}
            title="Sign out"
            className="p-1.5 rounded-md text-[#9CA3AF] hover:text-[#FCA5A5] hover:bg-[#232936] transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-60 h-screen fixed inset-y-0 left-0 z-40">
        {sidebarContent}
      </aside>

      {isOpenMobile && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative w-64 max-w-[85vw] h-full shadow-2xl z-10 animate-fade-in">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
