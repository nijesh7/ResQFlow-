"use client";

import React, { useState } from "react";
import {
  AidRequest,
  SupplyOffer,
  AllocationRecord,
  UserRole,
  MatchingResult
} from "@/types";
import { DisasterMap } from "./DisasterMap";
import {
  AlertCircle,
  Package,
  Truck,
  CheckCircle2,
  ArrowRight,
  Droplets,
  UtensilsCrossed,
  Pill,
  Tent,
  Layers,
  ChevronRight,
  Sparkles,
  MapPin,
  X
} from "lucide-react";

interface OverviewViewProps {
  requests: AidRequest[];
  supplies: SupplyOffer[];
  allocations: AllocationRecord[];
  currentRole: UserRole;
  onRunEngine: () => Promise<MatchingResult>;
  onNavigateTab: (tabId: string) => void;
  onRoleChange?: (role: UserRole) => void;
  onOpenCreateRequest?: () => void;
  onOpenHowItWorks?: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  requests,
  supplies,
  allocations,
  currentRole,
  onRunEngine,
  onNavigateTab,
  onOpenHowItWorks,
}) => {
  const [isRunningAI, setIsRunningAI] = useState(false);
  const [showFlowStrip, setShowFlowStrip] = useState(true);

  const criticalRequests = requests.filter((r) => r.urgency === "CRITICAL");
  const availableStock = supplies.reduce((acc, s) => acc + s.available_quantity, 0);
  const reservedStock = supplies.reduce((acc, s) => acc + s.reserved_quantity, 0);
  const verifiedDeliveries = allocations.filter((a) => a.allocation_status === "Received");
  const activeAllocationsCount = allocations.filter((a) => a.allocation_status !== "Cancelled").length;

  const categories = ["WATER", "FOOD", "MEDICINE", "SHELTER"];
  const categoryStats = categories.map((cat) => {
    const demand = requests
      .filter((r) => r.item_category.toUpperCase() === cat)
      .reduce((acc, r) => acc + r.quantity_required, 0);
    const supply = supplies
      .filter((s) => s.item_category.toUpperCase() === cat)
      .reduce((acc, s) => acc + s.available_quantity, 0);
    const pct = demand > 0 ? Math.min(100, Math.round((supply / demand) * 100)) : 100;
    return { cat, demand, supply, pct };
  });

  const getCategoryIcon = (cat: string) => {
    switch (cat.toUpperCase()) {
      case "WATER":
        return Droplets;
      case "FOOD":
        return UtensilsCrossed;
      case "MEDICINE":
        return Pill;
      case "SHELTER":
        return Tent;
      default:
        return Layers;
    }
  };

  const handleQuickMatch = async () => {
    setIsRunningAI(true);
    try {
      await onRunEngine();
      onNavigateTab("ALLOCATIONS");
    } finally {
      setIsRunningAI(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Clean Header + Active Incident */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172033] tracking-tight">
              Relief Dashboard
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FEF2F2] text-[#F04452] border border-[#FEE2E2]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F04452] animate-pulse" />
              Cyclone Michaung &bull; Critical
            </span>
          </div>
          <p className="text-sm text-[#687386] mt-1 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#8C9BAE] shrink-0" />
            <span>Chennai Coastal &amp; Thiruvallur District &mdash; Live needs, stock, and deliveries</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {currentRole === "COORDINATOR" && (
            <button
              onClick={handleQuickMatch}
              disabled={isRunningAI}
              className="px-4 py-2.5 rounded-xl bg-[#172033] hover:bg-[#232F48] text-white text-xs font-semibold flex items-center gap-2 shadow-xs transition-all cursor-pointer disabled:opacity-70"
            >
              <Sparkles className="w-4 h-4 text-[#12B8A6]" />
              <span>{isRunningAI ? "Finding Matches..." : "Match Supplies Now"}</span>
            </button>
          )}

          <button
            onClick={() => onNavigateTab("REQUESTS")}
            className="px-3.5 py-2.5 rounded-xl bg-[#FFFFFF] hover:bg-[#F7F8FA] border border-[#E7EAF0] text-[#172033] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
          >
            <span>View Requests</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#687386]" />
          </button>
        </div>
      </div>

      {/* 2. Compact 4-Step Workflow Strip (Dismissible) */}
      {showFlowStrip && (
        <div className="bg-[#FFFFFF] border border-[#E7EAF0] rounded-2xl px-4 py-3 shadow-xs">
          <div className="flex items-center justify-between gap-3 mb-2.5">
            <span className="text-xs font-bold text-[#172033]">
              How relief works here (click any step):
            </span>
            <div className="flex items-center gap-3">
              {onOpenHowItWorks && (
                <button
                  onClick={onOpenHowItWorks}
                  className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
                >
                  Read full guide
                </button>
              )}
              <button
                onClick={() => setShowFlowStrip(false)}
                className="text-[#8C9BAE] hover:text-[#172033] p-0.5 rounded cursor-pointer"
                aria-label="Hide workflow steps"
                title="Hide this bar"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {[
              { step: "1", title: "Shelters Request", sub: "Log what is needed", tab: "REQUESTS", accent: "bg-[#FFFBEB] text-[#B45309] border-[#FEF3C7]" },
              { step: "2", title: "Donors Add Stock", sub: "Register warehouse items", tab: "SUPPLIES", accent: "bg-[#F0FDFA] text-[#0F766E] border-[#CCFBF1]" },
              { step: "3", title: "Match Supplies", sub: "Pair nearest stock to need", tab: "ALLOCATIONS", accent: "bg-[#FEF2F2] text-[#F04452] border-[#FEE2E2]" },
              { step: "4", title: "Deliver & Confirm", sub: "Track & sign on arrival", tab: "FULFILMENT", accent: "bg-[#F5F3FF] text-[#7C3AED] border-[#EDE9FE]" },
            ].map((item) => (
              <button
                key={item.step}
                onClick={() => onNavigateTab(item.tab)}
                className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#FAFBFD] hover:bg-[#F1F4F8] border border-[#E7EAF0] text-left transition-colors cursor-pointer group"
              >
                <span className={`w-6 h-6 rounded-lg border text-xs font-bold flex items-center justify-center shrink-0 ${item.accent}`}>
                  {item.step}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#172033] truncate group-hover:text-[#0F766E] transition-colors">
                    {item.title}
                  </div>
                  <div className="text-[11px] text-[#687386] truncate">
                    {item.sub}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3. Four Clear Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => onNavigateTab("REQUESTS")}
          className="resq-surface-hover rounded-2xl p-4 sm:p-5 flex flex-col justify-between text-left cursor-pointer"
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-[#687386] block">Urgent Requests</span>
              <span className="text-3xl font-extrabold text-[#172033] tracking-tight mt-1 block">
                {criticalRequests.length}
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#FEF2F2] text-[#F04452] flex items-center justify-center shrink-0 border border-[#FEE2E2]/60">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#E7EAF0] flex items-center justify-between text-xs text-[#687386]">
            <span>{requests.length} total open requests</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#8C9BAE]" />
          </div>
        </button>

        <button
          onClick={() => onNavigateTab("SUPPLIES")}
          className="resq-surface-hover rounded-2xl p-4 sm:p-5 flex flex-col justify-between text-left cursor-pointer"
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-[#687386] block">Available Supplies</span>
              <span className="text-3xl font-extrabold text-[#172033] tracking-tight mt-1 block">
                {availableStock.toLocaleString()}
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#F0FDFA] text-[#12B8A6] flex items-center justify-center shrink-0 border border-[#CCFBF1]/60">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#E7EAF0] flex items-center justify-between text-xs text-[#687386]">
            <span>Ready across {supplies.length} warehouses</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#8C9BAE]" />
          </div>
        </button>

        <button
          onClick={() => onNavigateTab("FULFILMENT")}
          className="resq-surface-hover rounded-2xl p-4 sm:p-5 flex flex-col justify-between text-left cursor-pointer"
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-[#687386] block">Reserved for Delivery</span>
              <span className="text-3xl font-extrabold text-[#172033] tracking-tight mt-1 block">
                {reservedStock.toLocaleString()}
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#FFFBEB] text-[#D97706] flex items-center justify-center shrink-0 border border-[#FEF3C7]/60">
              <Truck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#E7EAF0] flex items-center justify-between text-xs text-[#687386]">
            <span>{activeAllocationsCount} active {activeAllocationsCount === 1 ? "delivery" : "deliveries"}</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#8C9BAE]" />
          </div>
        </button>

        <button
          onClick={() => onNavigateTab("FULFILMENT")}
          className="resq-surface-hover rounded-2xl p-4 sm:p-5 flex flex-col justify-between text-left cursor-pointer"
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-[#687386] block">Completed Deliveries</span>
              <span className="text-3xl font-extrabold text-[#172033] tracking-tight mt-1 block">
                {verifiedDeliveries.length}
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#F0FDF4] text-[#16A34A] flex items-center justify-center shrink-0 border border-[#DCFCE7]/60">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#E7EAF0] flex items-center justify-between text-xs text-[#687386]">
            <span>Confirmed by shelters</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#8C9BAE]" />
          </div>
        </button>
      </div>

      {/* 4. Map + Requests Needing Attention */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <DisasterMap
            requests={requests}
            supplies={supplies}
            onOpenAllocations={() => onNavigateTab("ALLOCATIONS")}
            compactHeight={true}
          />
        </div>

        <div className="lg:col-span-5 resq-surface rounded-2xl p-4 sm:p-5 flex flex-col h-full bg-[#FFFFFF]">
          <div className="flex items-center justify-between pb-3 border-b border-[#E7EAF0]">
            <div>
              <h3 className="font-bold text-sm text-[#172033]">Requests Needing Attention</h3>
              <p className="text-xs text-[#687386]">Ordered by urgency</p>
            </div>
            <button
              onClick={() => onNavigateTab("REQUESTS")}
              className="text-xs font-semibold text-[#F04452] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>See all</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#E7EAF0] overflow-y-auto max-h-[380px] lg:max-h-[420px] pr-1">
            {requests.slice(0, 5).map((req) => {
              const Icon = getCategoryIcon(req.item_category);
              const isCritical = req.urgency === "CRITICAL";
              return (
                <div
                  key={req.request_id}
                  className="py-3 flex items-start justify-between gap-3 hover:bg-[#FAFBFD] px-2 rounded-xl transition-colors"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        isCritical
                          ? "bg-[#FEF2F2] text-[#F04452] border border-[#FEE2E2]"
                          : "bg-[#F7F8FA] text-[#687386] border border-[#E7EAF0]"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-xs text-[#172033] truncate">
                          {req.requester_name}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                            isCritical
                              ? "bg-[#FEF2F2] text-[#F04452] border border-[#FEE2E2]"
                              : req.urgency === "HIGH"
                              ? "bg-[#FFFBEB] text-[#B45309] border border-[#FEF3C7]"
                              : "bg-[#F0FDFA] text-[#0F766E] border border-[#CCFBF1]"
                          }`}
                        >
                          {req.urgency}
                        </span>
                      </div>
                      <p className="text-xs text-[#172033] font-medium mt-0.5">
                        Needs {req.quantity_required} {req.unit} of {req.item_category.toLowerCase()}
                      </p>
                      <p className="text-[11px] text-[#687386] truncate mt-0.5">
                        {req.description}
                      </p>
                    </div>
                  </div>

                  {currentRole === "COORDINATOR" && (
                    <button
                      onClick={() => onNavigateTab("ALLOCATIONS")}
                      className="shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#F7F8FA] hover:bg-[#EEF2F6] text-[#172033] border border-[#E7EAF0] transition-colors cursor-pointer"
                    >
                      Match
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-3 mt-auto border-t border-[#E7EAF0]">
            <button
              onClick={() => onNavigateTab("REQUESTS")}
              className="w-full py-2 rounded-xl bg-[#F7F8FA] hover:bg-[#F0F2F6] text-[#172033] text-xs font-semibold text-center border border-[#E7EAF0] transition-colors cursor-pointer"
            >
              View All {requests.length} Requests
            </button>
          </div>
        </div>
      </div>

      {/* 5. Recent Deliveries (with Real Names) & Supply vs Demand */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 resq-surface rounded-2xl p-4 sm:p-5 bg-[#FFFFFF]">
          <div className="flex items-center justify-between pb-3 border-b border-[#E7EAF0]">
            <div>
              <h3 className="font-bold text-sm text-[#172033]">Recent Deliveries</h3>
              <p className="text-xs text-[#687386]">From warehouse to shelter</p>
            </div>
            <button
              onClick={() => onNavigateTab("FULFILMENT")}
              className="text-xs font-semibold text-[#0F766E] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>All deliveries</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#E7EAF0] mt-1">
            {allocations.slice(0, 4).map((alloc) => {
              const req = requests.find((r) => r.request_id === alloc.request_id);
              const sup = supplies.find((s) => s.supply_id === alloc.supply_id);
              const shelterName = req?.requester_name || alloc.request_id;
              const depotName = sup?.donor_name || alloc.supply_id;
              const itemCategory = req?.item_category || sup?.item_category || "Supplies";

              const statusConfig: Record<string, { label: string; bg: string; text: string }> = {
                Received: { label: "Delivered", bg: "bg-[#F0FDF4]", text: "text-[#15803D]" },
                Dispatched: { label: "On the Way", bg: "bg-[#FFFBEB]", text: "text-[#B45309]" },
                Reserved: { label: "Reserved", bg: "bg-[#F0FDFA]", text: "text-[#0F766E]" },
                Approved: { label: "Approved", bg: "bg-[#F7F8FA]", text: "text-[#172033]" },
                Cancelled: { label: "Cancelled", bg: "bg-[#FEF2F2]", text: "text-[#F04452]" },
                Disputed: { label: "Issue Reported", bg: "bg-[#FEF2F2]", text: "text-[#F04452]" },
              };
              const currentStatus = statusConfig[alloc.allocation_status] || {
                label: alloc.allocation_status,
                bg: "bg-[#F7F8FA]",
                text: "text-[#172033]",
              };

              return (
                <div key={alloc.allocation_id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#F7F8FA] border border-[#E7EAF0] flex items-center justify-center shrink-0">
                      <Truck className="w-4 h-4 text-[#687386]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#172033] truncate">
                        {alloc.approved_quantity} {alloc.unit} of {itemCategory.toLowerCase()} &rarr; {shelterName}
                      </div>
                      <div className="text-[11px] text-[#687386] truncate">
                        From {depotName}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${currentStatus.bg} ${currentStatus.text}`}>
                      {currentStatus.label}
                    </span>
                    <div className="text-[10px] text-[#8C9BAE] mt-1 font-mono" suppressHydrationWarning>
                      {alloc.created_at ? new Date(alloc.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Recently"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 resq-surface rounded-2xl p-4 sm:p-5 bg-[#FFFFFF]">
          <div className="flex items-center justify-between pb-3 border-b border-[#E7EAF0]">
            <div>
              <h3 className="font-bold text-sm text-[#172033]">Supply vs. Demand</h3>
              <p className="text-xs text-[#687386]">Available stock compared to requests</p>
            </div>
            <button
              onClick={() => onNavigateTab("ANALYTICS")}
              className="text-xs font-semibold text-[#0F766E] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Details</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-4 mt-3">
            {categoryStats.map((item) => {
              const Icon = getCategoryIcon(item.cat);
              const barColor = item.pct >= 80 ? "bg-[#12B8A6]" : item.pct >= 40 ? "bg-[#F4AE42]" : "bg-[#F04452]";
              const statusLabel = item.pct >= 80 ? "Healthy" : item.pct >= 40 ? "Low" : "Shortage";
              const statusColor = item.pct >= 80 ? "text-[#0F766E]" : item.pct >= 40 ? "text-[#B45309]" : "text-[#F04452]";
              return (
                <div key={item.cat} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 font-semibold text-[#172033]">
                      <Icon className="w-3.5 h-3.5 text-[#687386]" />
                      <span className="capitalize">{item.cat.toLowerCase()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-[#687386]">
                        {item.supply} ready / {item.demand} needed
                      </span>
                      <span className={`font-bold ${statusColor}`}>
                        {statusLabel}
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#F1F4F8] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${Math.min(100, item.pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
