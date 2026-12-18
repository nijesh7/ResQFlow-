"use client";

import React, { useState } from "react";
import { UserRole, AuthUser } from "@/types";
import {
  Bell,
  RefreshCw,
  Menu,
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
    OVERVIEW: "Home",
    REQUESTS: currentRole === "REQUESTER" ? "My Requests" : "Requests",
    SUPPLIES: currentRole === "DONOR" ? "My Supplies" : "Supplies",
    SEND: "Match & Deliver",
    FULFILMENT: currentRole === "REQUESTER" ? "Incoming Deliveries" : "Outbound Deliveries",
    MAP: "Map",
    REPORTS: "Reports & Admin",
  };

  const roleConfig: Record<
    UserRole,
    { label: string; shortDesc: string; dot: string; icon: any }
  > = {
    COORDINATOR: {
      label: "Coordinator",
      shortDesc: "Match supplies to requests & send deliveries",
      dot: "bg-[#D9383A]",
      icon: ShieldCheck,
    },
    REQUESTER: {
      label: "Shelter",
      shortDesc: "Ask for supplies & confirm deliveries arrived",
      dot: "bg-[#C27803]",
      icon: HeartHandshake,
    },
    DONOR: {
      label: "Donor",
      shortDesc: "Add donated supplies & see where they go",
      dot: "bg-[#157A5C]",
      icon: Package,
    },
    ADMIN: {
      label: "Admin",
      shortDesc: "Approve partner organizations & check history",
      dot: "bg-[#4B5563]",
      icon: UserCheck,
    },
  };

  const activeRole = roleConfig[currentRole] || roleConfig.COORDINATOR;
  const pageTitle = tabTitles[activeTab] || "Home";

  return (
    <header className="sticky top-0 z-30 h-14 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#E5E5E0] px-4 sm:px-6 flex items-center justify-between gap-3">
      {/* Left: Mobile menu + Page Title */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-1.5 rounded-lg text-[#5B6472] hover:text-[#151922] hover:bg-[#F5F5F2] transition-colors cursor-pointer"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="lg:hidden flex items-center shrink-0">
          <ResQLogo variant="icon" size="xs" />
        </div>

        <h2 className="text-sm font-semibold text-[#151922] truncate">
          {pageTitle}
        </h2>
      </div>

      {/* Right: Role Switcher + Essential Actions */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Role Switcher */}
        <div className="relative">
          <button
            onClick={() => onRoleChange && setIsRoleMenuOpen(!isRoleMenuOpen)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[#E5E5E0] bg-[#FAF9F6] hover:bg-[#F2F1EC] text-[#151922] text-xs font-medium transition-colors cursor-pointer"
            title="Switch view role"
          >
            <span className={`w-2 h-2 rounded-full ${activeRole.dot} shrink-0`} />
            <span className="text-[#5B6472] hidden sm:inline">Role:</span>
            <span className="font-semibold">{activeRole.label}</span>
            {onRoleChange && <ChevronDown className="w-3.5 h-3.5 text-[#5B6472]" />}
          </button>

          {isRoleMenuOpen && onRoleChange && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsRoleMenuOpen(false)}
              />
              <div className="absolute right-0 top-full mt-1.5 w-72 bg-white rounded-xl shadow-lg border border-[#E5E5E0] p-1.5 z-50 text-[#151922]">
                <div className="px-2.5 py-1.5 border-b border-[#ECECE7] mb-1">
                  <div className="text-xs font-semibold text-[#151922]">
                    Switch View Role
                  </div>
                  <div className="text-[11px] text-[#5B6472]">
                    View the app as a shelter, donor, or coordinator
                  </div>
                </div>

                <div className="space-y-0.5">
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
                        className={`w-full flex items-center justify-between p-2 rounded-lg text-xs transition-colors text-left cursor-pointer ${
                          isSelected
                            ? "bg-[#F5F5F2] text-[#151922] font-semibold"
                            : "hover:bg-[#FAF9F6] text-[#4A5568]"
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <ItemIcon className="w-4 h-4 shrink-0 mt-0.5 text-[#5B6472]" />
                          <div>
                            <div className="font-semibold leading-tight flex items-center gap-1.5">
                              <span>{conf.label}</span>
                              <span className={`w-1.5 h-1.5 rounded-full ${conf.dot}`} />
                            </div>
                            <div className="text-[11px] text-[#5B6472] font-normal mt-0.5 leading-snug">
                              {conf.shortDesc}
                            </div>
                          </div>
                        </div>
                        {isSelected && <Check className="w-4 h-4 shrink-0 text-[#157A5C]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {onOpenHowItWorks && (
          <button
            id="top-header-how-it-works-btn"
            onClick={onOpenHowItWorks}
            className="px-2.5 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#FAF9F6] border border-[#E5E5E0] text-[#151922] transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium"
            title="How this app works"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#5B6472]" />
            <span className="hidden sm:inline">Guide</span>
          </button>
        )}

        <button
          onClick={onResetDemo}
          title="Reset sample data"
          className="p-1.5 rounded-lg text-[#5B6472] hover:text-[#151922] hover:bg-[#FAF9F6] border border-[#E5E5E0] transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onOpenNotifications}
          className="relative p-1.5 rounded-lg text-[#5B6472] hover:text-[#151922] hover:bg-[#FAF9F6] border border-[#E5E5E0] transition-colors cursor-pointer"
          title="Alerts"
        >
          <Bell className="w-3.5 h-3.5" />
          {notificationCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#D9383A] text-white text-[10px] font-bold tabular-nums flex items-center justify-center">
              {notificationCount}
            </span>
          )}
        </button>

        {onSignOut && (
          <button
            onClick={onSignOut}
            title={`Signed in as ${authUser?.displayName || "User"} — Sign out`}
            className="p-1.5 rounded-lg text-[#5B6472] hover:text-[#D9383A] hover:bg-[#FEF2F2] border border-[#E5E5E0] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </header>
  );
};
