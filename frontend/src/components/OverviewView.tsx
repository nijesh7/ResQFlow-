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
  MapPin,
  Sparkles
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
      {/* 1. Simple Hero + Primary Next Action */}
      <div className="bg-[#FFFFFF] border border-[#E7EAF0] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#172033] tracking-tight">
              Relief Center
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FEF2F2] text-[#F04452]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F04452]" />
              Cyclone Michaung &bull; Chennai
            </span>
          </div>
          <p className="text-sm text-[#687386]">
            {readyMatchesCount > 0 && currentRole === "COORDINATOR"
              ? `There are ${readyMatchesCount} ready supply matches waiting for your approval.`
              : "See what shelters need, check warehouse stock, and track deliveries in one place."}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          {currentRole === "COORDINATOR" && (
            <button
              onClick={() => onNavigateTab("SEND")}
              className="px-4 py-2.5 rounded-xl bg-[#F04452] hover:bg-[#E02E3D] text-white text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {readyMatchesCount > 0
                  ? `Match & Deliver (${readyMatchesCount} ready)`
                  : "Match & Deliver"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={() => onNavigateTab("MAP")}
            className="px-4 py-2.5 rounded-xl bg-[#F7F8FA] hover:bg-[#EEF2F6] border border-[#E7EAF0] text-[#172033] text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-[#687386]" />
            <span>View Map</span>
          </button>
        </div>
      </div>

      {/* 2. Three Simple Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          onClick={() => onNavigateTab("REQUESTS")}
          className="resq-surface-hover rounded-2xl p-5 flex items-center justify-between text-left cursor-pointer"
        >
          <div>
            <span className="text-xs font-semibold text-[#687386] block">Open Requests</span>
            <span className="text-3xl font-extrabold text-[#172033] mt-1 block">
              {requests.length}
            </span>
            <span className="text-xs font-semibold text-[#F04452] mt-1 block">
              {criticalRequests.length} urgent
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#FEF2F2] text-[#F04452] flex items-center justify-center shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
        </button>

        <button
          onClick={() => onNavigateTab("SUPPLIES")}
          className="resq-surface-hover rounded-2xl p-5 flex items-center justify-between text-left cursor-pointer"
        >
          <div>
            <span className="text-xs font-semibold text-[#687386] block">Supplies Available</span>
            <span className="text-3xl font-extrabold text-[#172033] mt-1 block">
              {availableStock.toLocaleString()}
            </span>
            <span className="text-xs text-[#0F766E] font-semibold mt-1 block">
              In {supplies.length} warehouses
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#F0FDFA] text-[#0F766E] flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
        </button>

        <button
          onClick={() => onNavigateTab(currentRole === "COORDINATOR" ? "SEND" : "FULFILMENT")}
          className="resq-surface-hover rounded-2xl p-5 flex items-center justify-between text-left cursor-pointer"
        >
          <div>
            <span className="text-xs font-semibold text-[#687386] block">Deliveries</span>
            <span className="text-3xl font-extrabold text-[#172033] mt-1 block">
              {activeDeliveries.length}
            </span>
            <span className="text-xs text-[#687386] font-medium mt-1 block">
              {completedDeliveries.length} completed
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#FFFBEB] text-[#B45309] flex items-center justify-center shrink-0">
            <Truck className="w-5 h-5" />
          </div>
        </button>
      </div>

      {/* 3. Two Simple Side-by-Side Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left: Requests Needing Supplies */}
        <div className="resq-surface rounded-2xl p-5 bg-[#FFFFFF]">
          <div className="flex items-center justify-between pb-3 border-b border-[#E7EAF0]">
            <div>
              <h3 className="font-bold text-sm text-[#172033]">Shelters Needing Help</h3>
              <p className="text-xs text-[#687386]">Top requests sorted by urgency</p>
            </div>
            <button
              onClick={() => onNavigateTab("REQUESTS")}
              className="text-xs font-semibold text-[#F04452] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>All requests</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#E7EAF0] mt-1">
            {requests.slice(0, 4).map((req) => {
              const Icon = getCategoryIcon(req.item_category);
              const isCritical = req.urgency === "CRITICAL";
              return (
                <div
                  key={req.request_id}
                  className="py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isCritical
                          ? "bg-[#FEF2F2] text-[#F04452]"
                          : "bg-[#F7F8FA] text-[#687386]"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-xs text-[#172033] truncate">
                          {req.requester_name}
                        </span>
                        {isCritical && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FEF2F2] text-[#F04452]">
                            URGENT
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#4A5568] mt-0.5">
                        Needs <strong className="text-[#172033]">{req.quantity_required} {req.unit}</strong> of {req.item_category.toLowerCase()}
                      </p>
                    </div>
                  </div>

                  {currentRole === "COORDINATOR" && (
                    <button
                      onClick={() => onNavigateTab("SEND")}
                      className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F7F8FA] hover:bg-[#EEF2F6] text-[#172033] border border-[#E7EAF0] transition-colors cursor-pointer"
                    >
                      Match
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Deliveries & Stock Health */}
        <div className="space-y-6">
          {/* Active Deliveries */}
          <div className="resq-surface rounded-2xl p-5 bg-[#FFFFFF]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7EAF0]">
              <div>
                <h3 className="font-bold text-sm text-[#172033]">Current Deliveries</h3>
                <p className="text-xs text-[#687386]">Supplies being sent to shelters</p>
              </div>
              <button
                onClick={() => onNavigateTab(currentRole === "COORDINATOR" ? "SEND" : "FULFILMENT")}
                className="text-xs font-semibold text-[#0F766E] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>See all</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-[#E7EAF0] mt-1">
              {allocations.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#687386]">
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
                    Received: { label: "Delivered", style: "bg-[#F0FDF4] text-[#15803D]" },
                    Dispatched: { label: "On the Way", style: "bg-[#FFFBEB] text-[#B45309]" },
                    Reserved: { label: "Reserved", style: "bg-[#F0FDFA] text-[#0F766E]" },
                    Cancelled: { label: "Cancelled", style: "bg-[#F1F5F9] text-[#64748B]" },
                    Disputed: { label: "Issue", style: "bg-[#FEF2F2] text-[#F04452]" },
                  };
                  const st = statusMap[alloc.allocation_status] || {
                    label: alloc.allocation_status,
                    style: "bg-[#F7F8FA] text-[#172033]",
                  };

                  return (
                    <div key={alloc.allocation_id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#172033] truncate">
                          {alloc.approved_quantity} {alloc.unit} {itemCategory.toLowerCase()} &rarr; {shelterName}
                        </div>
                        <div className="text-[11px] text-[#687386] truncate mt-0.5">
                          From {depotName}
                        </div>
                      </div>
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${st.style}`}>
                        {st.label}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Stock vs Demand */}
          <div className="resq-surface rounded-2xl p-5 bg-[#FFFFFF]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7EAF0]">
              <div>
                <h3 className="font-bold text-sm text-[#172033]">Stock Check</h3>
                <p className="text-xs text-[#687386]">Do we have enough supplies?</p>
              </div>
              <button
                onClick={() => onNavigateTab("SUPPLIES")}
                className="text-xs font-semibold text-[#0F766E] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>View stock</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3 mt-3">
              {categoryStats.map((item) => {
                const Icon = getCategoryIcon(item.cat);
                const barColor = item.pct >= 80 ? "bg-[#12B8A6]" : item.pct >= 40 ? "bg-[#F4AE42]" : "bg-[#F04452]";
                const statusLabel = item.pct >= 80 ? "Enough" : item.pct >= 40 ? "Low" : "Shortage";
                const statusColor = item.pct >= 80 ? "text-[#0F766E]" : item.pct >= 40 ? "text-[#B45309]" : "text-[#F04452]";
                return (
                  <div key={item.cat} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 font-semibold text-[#172033]">
                        <Icon className="w-3.5 h-3.5 text-[#687386]" />
                        <span className="capitalize">{item.cat.toLowerCase()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#687386]">
                          {item.supply} / {item.demand}
                        </span>
                        <span className={`font-bold ${statusColor}`}>
                          {statusLabel}
                        </span>
                      </div>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#F1F4F8] overflow-hidden">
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
