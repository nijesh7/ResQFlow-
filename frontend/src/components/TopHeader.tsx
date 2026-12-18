"use client";

import React, { useState } from "react";
import { UserRole, AuthUser } from "@/types";
import {
  Bell,
  RefreshCw,
  Menu,
  ChevronRight,
  ShieldCheck,
  HeartHandshake,
  Package,
  UserCheck,
  LogOut,
  HelpCircle,
  ChevronDown,
  Check
} from "lucide-react";
import { ResQLogo } from "./ui/ResQLogo";

interface TopHeaderProps {
  activeTab: string;
  backendOnline: boolean;
  notificationCount: number;
  onOpenNotifications: () => void;
  onResetDemo: () => void;
  authUser: AuthUser | null;
  currentRole: UserRole;
  onRoleChange?: (role: UserRole) => void;
  onSignOut?: () => void;
  onToggleMobileSidebar: () => void;
  onGlobalSearch?: (query: string) => void;
  onOpenLogin: () => void;
  onOpenHowItWorks?: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeTab,
  backendOnline,
  notificationCount,
  onOpenNotifications,
  onResetDemo,
  authUser,
  currentRole,
  onRoleChange,
  onSignOut,
  onToggleMobileSidebar,
  onOpenHowItWorks,
}) => {
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState<boolean>(false);

  const tabTitles: Record<string, string> = {
    OVERVIEW: "Dashboard",
    MAP: "Operations Map",
    REQUESTS: currentRole === "REQUESTER" ? "My Shelter Requests" : "Aid Requests",
    SUPPLIES: currentRole === "DONOR" ? "My Supplies" : "Supply Stock",
    ALLOCATIONS: "Match Supplies",
    FULFILMENT: currentRole === "REQUESTER" ? "Incoming Deliveries" : currentRole === "DONOR" ? "Outbound Deliveries" : "Deliveries",
    ANALYTICS: currentRole === "DONOR" ? "Donation Impact" : "Analytics",
    ADMIN: "Partners & Setup",
    AUDIT: "Activity Log",
  };

  const roleConfig: Record<
    UserRole,
    { label: string; shortDesc: string; bg: string; text: string; border: string; icon: any }
  > = {
    COORDINATOR: {
      label: "Coordinator",
      shortDesc: "See everything, match supplies & send deliveries",
      bg: "bg-[#FEF2F2]",
      text: "text-[#F04452]",
      border: "border-[#FEE2E2]",
      icon: ShieldCheck,
    },
    REQUESTER: {
      label: "Shelter (Requester)",
      shortDesc: "Ask for supplies & confirm deliveries arrived",
      bg: "bg-[#FFFBEB]",
      text: "text-[#B45309]",
      border: "border-[#FEF3C7]",
      icon: HeartHandshake,
    },
    DONOR: {
      label: "Donor / Warehouse",
      shortDesc: "Add donated stock & track where it goes",
      bg: "bg-[#F0FDFA]",
      text: "text-[#0F766E]",
      border: "border-[#CCFBF1]",
      icon: Package,
    },
    ADMIN: {
      label: "Admin",
      shortDesc: "Verify partner organizations & view activity log",
      bg: "bg-[#F5F3FF]",
      text: "text-[#7C3AED]",
      border: "border-[#EDE9FE]",
      icon: UserCheck,
    },
  };

  const activeRole = roleConfig[currentRole] || roleConfig.COORDINATOR;
  const RoleIcon = activeRole.icon;
  const pageTitle = tabTitles[activeTab] || "Dashboard";

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E7EAF0] px-4 sm:px-6 flex items-center justify-between gap-3">
      {/* Left: Mobile menu + Page Title */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 rounded-lg text-[#687386] hover:text-[#172033] hover:bg-[#F7F8FA] transition-colors cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="lg:hidden flex items-center gap-1.5 shrink-0">
          <ResQLogo variant="icon" size="xs" />
        </div>

        <div className="flex items-center gap-2 min-w-0">
          <span className="hidden xl:inline text-xs font-medium text-[#8C9BAE]">
            ResQFlow
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-[#CBD5E1] hidden xl:inline shrink-0" />
          <h2 className="text-sm font-bold text-[#172033] truncate">
            {pageTitle}
          </h2>
        </div>
      </div>

      {/* Center: Single Clear Role Switcher */}
      <div className="relative">
        <button
          onClick={() => onRoleChange && setIsRoleMenuOpen(!isRoleMenuOpen)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border ${activeRole.bg} ${activeRole.border} ${activeRole.text} text-xs font-semibold hover:brightness-97 transition-all cursor-pointer`}
          title="Switch who you are viewing the app as"
        >
          <RoleIcon className="w-3.5 h-3.5 shrink-0" />
          <span className="text-[#687386] font-normal hidden sm:inline">Viewing as:</span>
          <span className="font-bold">{activeRole.label}</span>
          {onRoleChange && <ChevronDown className="w-3.5 h-3.5 opacity-70" />}
        </button>

        {isRoleMenuOpen && onRoleChange && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsRoleMenuOpen(false)}
            />
            <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-72 bg-white rounded-2xl shadow-xl border border-[#E7EAF0] p-2 z-50 text-[#172033]">
              <div className="px-2.5 py-2 border-b border-[#E7EAF0] mb-1">
                <div className="text-[11px] font-bold text-[#172033]">
                  Switch View Role
                </div>
                <div className="text-[11px] text-[#687386]">
                  Preview the app as a different user type
                </div>
              </div>

              <div className="space-y-1">
                {(["COORDINATOR", "REQUESTER", "DONOR", "ADMIN"] as UserRole[]).map((r) => {
                  const conf = roleConfig[r];
                  const ItemIcon = conf.icon;
                  const isSelected = currentRole === r;

                  return (
                    <button
                      key={r}
                      onClick={() => {
                        onRoleChange(r);
                        setIsRoleMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs transition-all text-left cursor-pointer ${
                        isSelected
                          ? `${conf.bg} ${conf.text} font-semibold border ${conf.border}`
                          : "hover:bg-[#F7F8FA] text-[#4A5568]"
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <ItemIcon className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold leading-tight">{conf.label}</div>
                          <div className="text-[11px] text-[#687386] font-normal mt-0.5 leading-snug">
                            {conf.shortDesc}
                          </div>
                        </div>
                      </div>
                      {isSelected && <Check className="w-4 h-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Right: Status, Help, Reset, Alerts, Sign Out */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <div
          className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium border ${
            backendOnline
              ? "bg-[#F0FDFA] text-[#0F766E] border-[#CCFBF1]"
              : "bg-[#F7F8FA] text-[#687386] border-[#E7EAF0]"
          }`}
          title={backendOnline ? "Connected to live backend server" : "Running with local demo data"}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              backendOnline ? "bg-[#12B8A6]" : "bg-[#94A3B8]"
            }`}
          />
          <span>{backendOnline ? "Live Server" : "Demo Mode"}</span>
        </div>

        {onOpenHowItWorks && (
          <button
            id="top-header-how-it-works-btn"
            onClick={onOpenHowItWorks}
            className="px-2.5 py-1.5 rounded-xl bg-[#F7F8FA] hover:bg-[#EEF2F6] border border-[#E7EAF0] text-[#172033] transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
            title="How ResQFlow works"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#0F766E]" />
            <span className="hidden sm:inline">Help</span>
          </button>
        )}

        <button
          onClick={onResetDemo}
          title="Reset demo data"
          className="p-2 rounded-xl text-[#687386] hover:text-[#172033] hover:bg-[#F7F8FA] border border-[#E7EAF0] transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onOpenNotifications}
          className="relative p-2 rounded-xl text-[#687386] hover:text-[#172033] hover:bg-[#F7F8FA] border border-[#E7EAF0] transition-colors cursor-pointer"
          title="Notifications"
        >
          <Bell className="w-3.5 h-3.5" />
          {notificationCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#F04452] text-white text-[10px] font-bold flex items-center justify-center">
              {notificationCount}
            </span>
          )}
        </button>

        {onSignOut && (
          <button
            onClick={onSignOut}
            title={`Signed in as ${authUser?.displayName || "User"} — Sign out`}
            className="p-2 sm:px-2.5 sm:py-1.5 rounded-xl text-[#687386] hover:text-[#F04452] hover:bg-[#FEF2F2] border border-[#E7EAF0] transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Sign Out</span>
          </button>
        )}
      </div>
    </header>
  );
};
