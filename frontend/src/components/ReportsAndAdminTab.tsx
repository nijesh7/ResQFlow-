"use client";

import React, { useState } from "react";
import { AidRequest, SupplyOffer, AllocationRecord, AuditLogEntry, UserRole } from "@/types";
import { AnalyticsTab } from "./AnalyticsTab";
import { AuditLogTab } from "./AuditLogTab";
import { AdminTab } from "./AdminTab";

interface ReportsAndAdminTabProps {
  requests: AidRequest[];
  supplies: SupplyOffer[];
  allocations: AllocationRecord[];
  auditLogs: AuditLogEntry[];
  currentRole: UserRole;
}

export const ReportsAndAdminTab: React.FC<ReportsAndAdminTabProps> = ({
  requests,
  supplies,
  allocations,
  auditLogs,
  currentRole,
}) => {
  const defaultSection = currentRole === "ADMIN" ? "ADMIN" : "ANALYTICS";
  const [section, setSection] = useState<"ANALYTICS" | "AUDIT" | "ADMIN">(defaultSection);

  const showAdmin = currentRole === "ADMIN" || currentRole === "COORDINATOR";
  const showAudit = currentRole !== "DONOR";

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center gap-2 bg-[#FFFFFF] border border-[#E7EAF0] rounded-2xl p-1.5 w-fit">
        <button
          onClick={() => setSection("ANALYTICS")}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            section === "ANALYTICS"
              ? "bg-[#172033] text-white shadow-xs"
              : "text-[#687386] hover:text-[#172033]"
          }`}
        >
          Supply Charts
        </button>

        {showAudit && (
          <button
            onClick={() => setSection("AUDIT")}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              section === "AUDIT"
                ? "bg-[#172033] text-white shadow-xs"
                : "text-[#687386] hover:text-[#172033]"
            }`}
          >
            Activity Log ({auditLogs.length})
          </button>
        )}

        {showAdmin && (
          <button
            onClick={() => setSection("ADMIN")}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              section === "ADMIN"
                ? "bg-[#172033] text-white shadow-xs"
                : "text-[#687386] hover:text-[#172033]"
            }`}
          >
            Partners &amp; Setup
          </button>
        )}
      </div>

      {section === "ANALYTICS" && (
        <AnalyticsTab requests={requests} supplies={supplies} allocations={allocations} />
      )}

      {section === "AUDIT" && showAudit && <AuditLogTab logs={auditLogs} />}

      {section === "ADMIN" && showAdmin && <AdminTab currentRole={currentRole} />}
    </div>
  );
};
