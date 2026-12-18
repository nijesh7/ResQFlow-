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
      badge: criticalRequestsCount > 0 ? `${criticalRequestsCount} urgent` : null,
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
      badge: readyMatchesCount > 0 ? `${readyMatchesCount} ready` : null,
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
        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-all group cursor-pointer ${
          isActive
            ? "bg-[#F7F8FA] text-[#172033] font-bold border border-[#E7EAF0]"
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
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full leading-none shrink-0 ${
              item.badgeVariant === "critical"
                ? "bg-[#FEF2F2] text-[#F04452]"
                : "bg-[#F0FDFA] text-[#0F766E]"
            }`}
          >
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#FFFFFF] border-r border-[#E7EAF0] text-[#172033] select-none">
      {/* Brand */}
      <div className="h-14 px-4 border-b border-[#E7EAF0] flex items-center justify-between">
        <ResQLogo variant="full" size="sm" animated={false} showTagline={false} />
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-[#687386] hover:text-[#172033] hover:bg-[#F7F8FA] transition-colors cursor-pointer"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 overflow-y-auto space-y-1" aria-label="Main navigation">
        {mainItems.map(renderNavButton)}

        {secondaryItems.length > 0 && (
          <div className="pt-4 mt-4 border-t border-[#E7EAF0] space-y-1">
            {secondaryItems.map(renderNavButton)}
          </div>
        )}
      </nav>

      {/* Active Disaster Tag + User */}
      <div className="p-3 border-t border-[#E7EAF0] space-y-2.5 bg-[#FFFFFF]">
        <div className="px-3 py-2 rounded-xl bg-[#FEF2F2]/60 border border-[#FEE2E2] flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#F04452] shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-[#172033] truncate">Cyclone Michaung</div>
            <div className="text-[10px] text-[#687386] truncate">Chennai Relief Active</div>
          </div>
        </div>

        <div className="flex items-center justify-between p-2 rounded-xl bg-[#FAFBFD] border border-[#E7EAF0]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#172033] text-white font-bold text-xs flex items-center justify-center shrink-0">
              {authUser?.displayName ? authUser.displayName.charAt(0).toUpperCase() : "P"}
            </div>
            <div className="min-w-0 text-left">
              <div className="text-xs font-semibold text-[#172033] truncate">
                {authUser?.displayName || "Priya Sharma"}
              </div>
              <div className="text-[11px] text-[#687386] truncate">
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
      <aside className="hidden lg:block w-60 h-screen fixed inset-y-0 left-0 z-40">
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
