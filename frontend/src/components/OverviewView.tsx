"use client";

import React from "react";
import {
  AidRequest,
  SupplyOffer,
  AllocationRecord,
  UserRole,
  MatchingResult
} from "@/types";
import {
  AlertCircle,
  Package,
  Truck,
  ArrowRight,
  Droplets,
  UtensilsCrossed,
  Pill,
  Tent,
  Layers,
  ChevronRight,
  MapPin
} from "lucide-react";

interface OverviewViewProps {
  requests: AidRequest[];
  supplies: SupplyOffer[];
  allocations: AllocationRecord[];
  currentRole: UserRole;
  matchingResult?: MatchingResult | null;
  onRunEngine: () => Promise<MatchingResult>;
  onNavigateTab: (tabId: string) => void;
  onRoleChange?: (role: UserRole) => void;
  onOpenHowItWorks?: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  requests,
  supplies,
  allocations,
  currentRole,
  matchingResult,
  onNavigateTab,
}) => {
  const criticalRequests = requests.filter((r) => r.urgency === "CRITICAL");
  const availableStock = supplies.reduce((acc, s) => acc + s.available_quantity, 0);
  const activeDeliveries = allocations.filter(
    (a) => a.allocation_status !== "Cancelled" && a.allocation_status !== "Received"
  );
  const completedDeliveries = allocations.filter((a) => a.allocation_status === "Received");
  const readyMatchesCount = matchingResult?.recommendations.length || 0;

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

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Grounded Operation Header */}
      <div className="resq-surface rounded-xl border-l-4 border-l-[#D9383A] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-bold text-[#151922] tracking-tight">
              Relief Operations
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D9383A]" />
              Cyclone Michaung &bull; Chennai
            </span>
          </div>
          <p className="text-sm text-[#5B6472]">
            {readyMatchesCount > 0 && currentRole === "COORDINATOR"
              ? `${readyMatchesCount} supply ${readyMatchesCount === 1 ? "match is" : "matches are"} ready to review and reserve.`
              : "Live overview of shelter needs, warehouse stock, and outgoing deliveries."}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          {currentRole === "COORDINATOR" && (
            <button
              onClick={() => onNavigateTab("SEND")}
              className="px-4 py-2 rounded-lg bg-[#151922] hover:bg-[#232936] text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>
                {readyMatchesCount > 0
                  ? `Review Matches (${readyMatchesCount})`
                  : "Match & Deliver"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={() => onNavigateTab("MAP")}
            className="px-3.5 py-2 rounded-lg bg-[#FAF9F6] hover:bg-[#F2F1EC] border border-[#E5E5E0] text-[#151922] text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-[#5B6472]" />
            <span>Open Map</span>
          </button>
        </div>
      </div>

      {/* 2. Three Crisp Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          onClick={() => onNavigateTab("REQUESTS")}
          className="resq-surface-hover rounded-xl p-5 flex items-start justify-between text-left cursor-pointer"
        >
          <div>
            <span className="text-xs font-medium text-[#5B6472] block">Open Requests</span>
            <span className="text-3xl font-bold tabular-nums text-[#151922] mt-1.5 block">
              {requests.length}
            </span>
            <span className="text-xs font-medium text-[#B91C1C] mt-1.5 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D9383A]" />
              {criticalRequests.length} marked urgent
            </span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#FAF9F6] border border-[#E5E5E0] text-[#D9383A] flex items-center justify-center shrink-0">
            <AlertCircle className="w-4 h-4" />
          </div>
        </button>

        <button
          onClick={() => onNavigateTab("SUPPLIES")}
          className="resq-surface-hover rounded-xl p-5 flex items-start justify-between text-left cursor-pointer"
        >
          <div>
            <span className="text-xs font-medium text-[#5B6472] block">Supplies Available</span>
            <span className="text-3xl font-bold tabular-nums text-[#151922] mt-1.5 block">
              {availableStock.toLocaleString()}
            </span>
            <span className="text-xs text-[#157A5C] font-medium mt-1.5 block">
              Across {supplies.length} warehouses
            </span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#FAF9F6] border border-[#E5E5E0] text-[#157A5C] flex items-center justify-center shrink-0">
            <Package className="w-4 h-4" />
          </div>
        </button>

        <button
          onClick={() => onNavigateTab(currentRole === "COORDINATOR" ? "SEND" : "FULFILMENT")}
          className="resq-surface-hover rounded-xl p-5 flex items-start justify-between text-left cursor-pointer"
        >
          <div>
            <span className="text-xs font-medium text-[#5B6472] block">Active Deliveries</span>
            <span className="text-3xl font-bold tabular-nums text-[#151922] mt-1.5 block">
              {activeDeliveries.length}
            </span>
            <span className="text-xs text-[#5B6472] font-medium mt-1.5 block">
              {completedDeliveries.length} completed so far
            </span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#FAF9F6] border border-[#E5E5E0] text-[#C27803] flex items-center justify-center shrink-0">
            <Truck className="w-4 h-4" />
          </div>
        </button>
      </div>

      {/* 3. Two Balanced Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Requests Needing Supplies (7 cols) */}
        <div className="lg:col-span-7 resq-surface rounded-xl p-5">
          <div className="flex items-center justify-between pb-3.5 border-b border-[#ECECE7]">
            <div>
              <h3 className="font-semibold text-sm text-[#151922]">Shelters Needing Supplies</h3>
              <p className="text-xs text-[#5B6472]">Prioritized by urgency and deadline</p>
            </div>
            <button
              onClick={() => onNavigateTab("REQUESTS")}
              className="text-xs font-semibold text-[#151922] hover:text-[#D9383A] flex items-center gap-1 cursor-pointer transition-colors"
            >
              <span>View all</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#ECECE7] mt-1">
            {requests.slice(0, 5).map((req) => {
              const Icon = getCategoryIcon(req.item_category);
              const isCritical = req.urgency === "CRITICAL";
              const pct = Math.min(
                100,
                Math.round(((req.quantity_fulfilled || 0) / req.quantity_required) * 100)
              );

              return (
                <div
                  key={req.request_id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="w-8 h-8 rounded-lg bg-[#FAF9F6] border border-[#E5E5E0] text-[#5B6472] flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-[13px] text-[#151922] truncate">
                          {req.requester_name}
                        </span>
                        {isCritical && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#FEF2F2] text-[#B91C1C]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D9383A]" />
                            Urgent
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-[#5B6472]">
                        <span>
                          Needs <strong className="text-[#151922] tabular-nums">{req.quantity_required} {req.unit}</strong> {req.item_category.toLowerCase()}
                        </span>
                        <span className="text-[#9CA3AF]">&bull;</span>
                        <span className="tabular-nums">{pct}% matched</span>
                      </div>
                    </div>
                  </div>

                  {currentRole === "COORDINATOR" && (
                    <button
                      onClick={() => onNavigateTab("SEND")}
                      className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#FAF9F6] hover:bg-[#151922] hover:text-white text-[#151922] border border-[#E5E5E0] transition-colors cursor-pointer"
                    >
                      Match
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Deliveries & Stock Check (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Active Deliveries */}
          <div className="resq-surface rounded-xl p-5">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#ECECE7]">
              <div>
                <h3 className="font-semibold text-sm text-[#151922]">Recent Deliveries</h3>
                <p className="text-xs text-[#5B6472]">Warehouse to shelter</p>
              </div>
              <button
                onClick={() => onNavigateTab(currentRole === "COORDINATOR" ? "SEND" : "FULFILMENT")}
                className="text-xs font-semibold text-[#151922] hover:text-[#157A5C] flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>See all</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-[#ECECE7] mt-1">
              {allocations.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#5B6472]">
                  No deliveries yet. Match a request with a warehouse to start one.
                </p>
              ) : (
                allocations.slice(0, 3).map((alloc) => {
                  const req = requests.find((r) => r.request_id === alloc.request_id);
                  const sup = supplies.find((s) => s.supply_id === alloc.supply_id);
                  const shelterName = req?.requester_name || alloc.request_id;
                  const depotName = sup?.donor_name || alloc.supply_id;
                  const itemCategory = req?.item_category || sup?.item_category || "Supplies";

                  const statusMap: Record<string, { label: string; style: string }> = {
                    Received: { label: "Delivered", style: "bg-[#ECFDF5] text-[#065F46]" },
                    Dispatched: { label: "On the Way", style: "bg-[#FFFBEB] text-[#92400E]" },
                    "Partially Received": { label: "Partial", style: "bg-[#FFFBEB] text-[#92400E]" },
                    Reserved: { label: "Reserved", style: "bg-[#F3F4F6] text-[#374151]" },
                    Cancelled: { label: "Cancelled", style: "bg-[#F3F4F6] text-[#6B7280]" },
                    Disputed: { label: "Issue", style: "bg-[#FEF2F2] text-[#B91C1C]" },
                  };
                  const st = statusMap[alloc.allocation_status] || {
                    label: alloc.allocation_status,
                    style: "bg-[#F3F4F6] text-[#374151]",
                  };

                  return (
                    <div key={alloc.allocation_id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#151922] truncate">
                          {alloc.approved_quantity} {alloc.unit} {itemCategory.toLowerCase()} &rarr; {shelterName}
                        </div>
                        <div className="text-[11px] text-[#5B6472] truncate mt-0.5">
                          From {depotName}
                        </div>
                      </div>
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded shrink-0 ${st.style}`}>
                        {st.label}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Stock Check */}
          <div className="resq-surface rounded-xl p-5">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#ECECE7]">
              <div>
                <h3 className="font-semibold text-sm text-[#151922]">Stock Check</h3>
                <p className="text-xs text-[#5B6472]">Available vs. requested</p>
              </div>
              <button
                onClick={() => onNavigateTab("SUPPLIES")}
                className="text-xs font-semibold text-[#151922] hover:text-[#157A5C] flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>View stock</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3.5 mt-3.5">
              {categoryStats.map((item) => {
                const Icon = getCategoryIcon(item.cat);
                const barColor = item.pct >= 80 ? "bg-[#157A5C]" : item.pct >= 40 ? "bg-[#D97706]" : "bg-[#D9383A]";
                const statusLabel = item.pct >= 80 ? "Enough" : item.pct >= 40 ? "Low" : "Shortage";
                const statusColor = item.pct >= 80 ? "text-[#157A5C]" : item.pct >= 40 ? "text-[#B45309]" : "text-[#B91C1C]";
                return (
                  <div key={item.cat} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 font-medium text-[#151922]">
                        <Icon className="w-3.5 h-3.5 text-[#5B6472]" />
                        <span className="capitalize">{item.cat.toLowerCase()}</span>
                      </div>
                      <div className="flex items-center gap-2.5 tabular-nums">
                        <span className="text-[#5B6472]">
                          {item.supply} / {item.demand}
                        </span>
                        <span className={`font-semibold w-14 text-right ${statusColor}`}>
                          {statusLabel}
                        </span>
                      </div>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#ECECE7] overflow-hidden">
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
    </div>
  );
};
