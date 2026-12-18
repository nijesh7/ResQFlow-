"use client";

import React, { useState } from "react";
import {
  Truck,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Search,
  X
} from "lucide-react";
import { AllocationRecord, AidRequest, SupplyOffer, UserRole, AuthUser } from "@/types";

interface FulfilmentTrackingTabProps {
  allocations: AllocationRecord[];
  requests?: AidRequest[];
  supplies?: SupplyOffer[];
  onDispatch: (allocId: string, qty: number, driverInfo: string) => Promise<void>;
  onConfirmDelivery: (allocId: string, receivedQty: number, notes?: string) => Promise<void>;
  onCancelAllocation: (allocId: string, reason: string) => Promise<void>;
  currentRole: UserRole;
  authUser?: AuthUser | null;
}

export const FulfilmentTrackingTab: React.FC<FulfilmentTrackingTabProps> = ({
  allocations,
  requests = [],
  supplies = [],
  onDispatch,
  onConfirmDelivery,
  onCancelAllocation,
  currentRole,
  authUser,
}) => {
  const isRequester = currentRole === "REQUESTER";
  const isDonor = currentRole === "DONOR";
  const [activeAlloc, setActiveAlloc] = useState<AllocationRecord | null>(null);
  const [actionType, setActionType] = useState<"DISPATCH" | "CONFIRM" | "CANCEL" | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [scopeFilter, setScopeFilter] = useState<"MY_ITEMS" | "ALL">(
    isRequester || isDonor ? "MY_ITEMS" : "ALL"
  );

  const [actionQty, setActionQty] = useState<number>(0);
  const [notes, setNotes] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [quickBusyId, setQuickBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleQuickDispatch = async (alloc: AllocationRecord) => {
    setErrorMsg(null);
    setQuickBusyId(alloc.allocation_id);
    try {
      await onDispatch(alloc.allocation_id, alloc.approved_quantity, "Loaded onto relief vehicle");
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to update delivery status.");
    } finally {
      setQuickBusyId(null);
    }
  };

  const handleQuickConfirm = async (alloc: AllocationRecord) => {
    setErrorMsg(null);
    setQuickBusyId(alloc.allocation_id);
    const remainingToReceive =
      alloc.allocation_status === "Partially Received"
        ? Math.max(0, alloc.approved_quantity - (alloc.received_quantity || 0))
        : alloc.dispatched_quantity || alloc.approved_quantity;
    try {
      await onConfirmDelivery(
        alloc.allocation_id,
        remainingToReceive,
        isRequester
          ? `Received at ${authUser?.organisationName || "St. Jude Shelter"}`
          : "Full quantity confirmed"
      );
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to confirm delivery.");
    } finally {
      setQuickBusyId(null);
    }
  };

  const isRelevantToUser = (a: AllocationRecord) => {
    if (isRequester) {
      const req = requests.find((r) => r.request_id === a.request_id);
      if (req && authUser?.uid && req.requester_id === authUser.uid) return true;
      if (req?.requester_name && authUser?.organisationName) {
        return req.requester_name.toLowerCase().includes(authUser.organisationName.toLowerCase().slice(0, 8));
      }
      return false;
    }
    if (isDonor) {
      const sup = supplies.find((s) => s.supply_id === a.supply_id);
      if (sup && authUser?.uid && sup.donor_id === authUser.uid) return true;
      if (sup?.donor_name && authUser?.organisationName) {
        return sup.donor_name.toLowerCase().includes(authUser.organisationName.toLowerCase().slice(0, 6));
      }
      return false;
    }
    return true;
  };

  const handleOpenAction = (alloc: AllocationRecord, type: "DISPATCH" | "CONFIRM" | "CANCEL") => {
    setErrorMsg(null);
    setActiveAlloc(alloc);
    setActionType(type);
    if (type === "DISPATCH") {
      setActionQty(alloc.approved_quantity);
      setNotes("Loaded onto relief vehicle");
    } else if (type === "CONFIRM") {
      const remaining =
        alloc.allocation_status === "Partially Received"
          ? Math.max(1, alloc.approved_quantity - (alloc.received_quantity || 0))
          : alloc.dispatched_quantity || alloc.approved_quantity;
      setActionQty(remaining);
      setNotes(isRequester ? `Received at ${authUser?.organisationName || "St. Jude Shelter"}` : "Full quantity received");
    } else {
      setNotes("Cancelled by coordinator");
    }
  };

  const handleExecuteAction = async () => {
    if (!activeAlloc || !actionType) return;
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      if (actionType === "DISPATCH") {
        await onDispatch(activeAlloc.allocation_id, actionQty, notes);
      } else if (actionType === "CONFIRM") {
        await onConfirmDelivery(activeAlloc.allocation_id, actionQty, notes);
      } else if (actionType === "CANCEL") {
        await onCancelAllocation(activeAlloc.allocation_id, notes);
      }
      setActiveAlloc(null);
      setActionType(null);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to update delivery.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const statusLabels: Record<string, string> = {
    Reserved: "Reserved",
    Dispatched: "On the Way",
    "Partially Received": "Partially Received",
    Received: "Delivered",
    Disputed: "Issue Reported",
    Cancelled: "Cancelled",
  };

  const filteredAllocations = allocations.filter((a) => {
    if (scopeFilter === "MY_ITEMS" && !isRelevantToUser(a)) {
      return false;
    }

    const matchesFilter =
      statusFilter === "ALL"
        ? true
        : statusFilter === "TRANSIT"
        ? a.allocation_status === "Dispatched"
        : statusFilter === "RESERVED"
        ? a.allocation_status === "Reserved"
        : statusFilter === "DELIVERED"
        ? a.allocation_status === "Received"
        : statusFilter === "DISPUTED"
        ? a.allocation_status === "Disputed"
        : true;

    const req = requests.find((r) => r.request_id === a.request_id);
    const sup = supplies.find((s) => s.supply_id === a.supply_id);
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      a.allocation_id.toLowerCase().includes(q) ||
      a.request_id.toLowerCase().includes(q) ||
      a.supply_id.toLowerCase().includes(q) ||
      (req?.requester_name || "").toLowerCase().includes(q) ||
      (sup?.donor_name || "").toLowerCase().includes(q);

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Scope Switcher for Requester / Donor + Filter Bar */}
      <div className="resq-surface rounded-2xl p-4 bg-[#FFFFFF] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(isRequester || isDonor) && (
            <div className="flex items-center bg-[#F7F8FA] border border-[#E7EAF0] rounded-xl p-1">
              <button
                onClick={() => setScopeFilter("MY_ITEMS")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  scopeFilter === "MY_ITEMS"
                    ? "bg-[#FFFFFF] text-[#172033] shadow-xs"
                    : "text-[#687386] hover:text-[#172033]"
                }`}
              >
                {isRequester ? "My Shelter" : "My Supplies"}
              </button>
              <button
                onClick={() => setScopeFilter("ALL")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  scopeFilter === "ALL"
                    ? "bg-[#FFFFFF] text-[#172033] shadow-xs"
                    : "text-[#687386] hover:text-[#172033]"
                }`}
              >
                All Deliveries
              </button>
            </div>
          )}

          <div className="relative min-w-[200px]">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#8C9BAE]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search shelter, warehouse, or ID..."
              className="w-full bg-[#F7F8FA] border border-[#E7EAF0] text-[#172033] text-xs rounded-xl pl-8 pr-3 py-2 focus:outline-none focus:border-[#CBD5E1]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "ALL", label: `All (${allocations.length})` },
            { id: "RESERVED", label: `Reserved (${allocations.filter((a) => a.allocation_status === "Reserved").length})` },
            { id: "TRANSIT", label: `On the Way (${allocations.filter((a) => a.allocation_status === "Dispatched").length})` },
            { id: "DELIVERED", label: `Delivered (${allocations.filter((a) => a.allocation_status === "Received").length})` },
            { id: "DISPUTED", label: `Issues (${allocations.filter((a) => a.allocation_status === "Disputed").length})` },
          ].map((pill) => (
            <button
              key={pill.id}
              onClick={() => setStatusFilter(pill.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === pill.id
                  ? "bg-[#172033] text-white shadow-xs"
                  : "bg-[#F7F8FA] text-[#687386] border border-[#E7EAF0] hover:text-[#172033]"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* Deliveries List */}
      {errorMsg && (
        <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FEE2E2] text-xs font-semibold text-[#F04452] flex items-center justify-between gap-2">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="p-1 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="space-y-4">
        {filteredAllocations.length === 0 ? (
          <div className="resq-surface rounded-2xl p-8 text-center bg-[#FFFFFF]">
            <Truck className="w-8 h-8 text-[#8C9BAE] mx-auto mb-2 opacity-50" />
            <h4 className="font-bold text-sm text-[#172033]">No deliveries found</h4>
            <p className="text-xs text-[#687386] mt-1">
              Try clearing your filters or approve a new match in Match Supplies.
            </p>
          </div>
        ) : (
          filteredAllocations.map((alloc) => {
            const req = requests.find((r) => r.request_id === alloc.request_id);
            const sup = supplies.find((s) => s.supply_id === alloc.supply_id);
            const shelterName = req?.requester_name || alloc.request_id;
            const depotName = sup?.donor_name || alloc.supply_id;
            const category = req?.item_category || sup?.item_category || "Supplies";

            const isDelivered = alloc.allocation_status === "Received";
            const isInTransit = alloc.allocation_status === "Dispatched";
            const isPartiallyReceived = alloc.allocation_status === "Partially Received";
            const isReserved = alloc.allocation_status === "Reserved";
            const isDisputed = alloc.allocation_status === "Disputed";
            const isCancelled = alloc.allocation_status === "Cancelled";
            const stage = isDelivered ? 3 : isInTransit || isPartiallyReceived ? 2 : 1;

            return (
              <div
                key={alloc.allocation_id}
                className="resq-surface rounded-2xl p-5 bg-[#FFFFFF] space-y-4"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E7EAF0]">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-[#172033]">
                        {alloc.approved_quantity} {alloc.unit} of {category.toLowerCase()} &rarr; {shelterName}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          isDelivered
                            ? "bg-[#F0FDF4] text-[#15803D] border border-[#DCFCE7]"
                            : isInTransit
                            ? "bg-[#FFFBEB] text-[#B45309] border border-[#FEF3C7]"
                            : isDisputed
                            ? "bg-[#FEF2F2] text-[#F04452] border border-[#FEE2E2]"
                            : isCancelled
                            ? "bg-[#F1F5F9] text-[#64748B]"
                            : "bg-[#F0FDFA] text-[#0F766E] border border-[#CCFBF1]"
                        }`}
                      >
                        {statusLabels[alloc.allocation_status] || alloc.allocation_status}
                      </span>
                    </div>
                    <p className="text-xs text-[#687386] mt-0.5">
                      From <span className="font-medium text-[#172033]">{depotName}</span> &bull; Delivery ID #{alloc.allocation_id}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-[#687386] shrink-0">
                    <Clock className="w-3.5 h-3.5 text-[#8C9BAE]" />
                    <span>Updated {new Date(alloc.updated_at || alloc.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                  </div>
                </div>

                {/* 3-Step Delivery Progress */}
                <div className="pt-1">
                  <div className="relative flex items-center justify-between max-w-2xl mx-auto">
                    <div className="absolute top-3.5 left-6 right-6 h-0.5 bg-[#E7EAF0] z-0" />
                    <div
                      className="absolute top-3.5 left-6 h-0.5 bg-[#12B8A6] z-0 transition-all duration-500"
                      style={{
                        width: stage === 3 ? "calc(100% - 48px)" : stage === 2 ? "calc(50% - 24px)" : "0%",
                      }}
                    />

                    <div className="relative z-10 flex flex-col items-center text-center">
                      <div className="w-7 h-7 rounded-full bg-[#12B8A6] text-white flex items-center justify-center shadow-xs">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-semibold text-[#172033] mt-1.5">
                        1. Reserved
                      </span>
                      <span className="text-[11px] text-[#687386]">Stock locked</span>
                    </div>

                    <div className="relative z-10 flex flex-col items-center text-center">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center shadow-xs transition-colors ${
                          stage >= 2
                            ? "bg-[#12B8A6] text-white"
                            : "bg-[#FFFFFF] border-2 border-[#E7EAF0] text-[#8C9BAE]"
                        }`}
                      >
                        <Truck className="w-3.5 h-3.5" />
                      </div>
                      <span className={`text-xs font-semibold mt-1.5 ${stage >= 2 ? "text-[#172033]" : "text-[#8C9BAE]"}`}>
                        2. On the Way
                      </span>
                      <span className="text-[11px] text-[#687386]">
                        {alloc.dispatched_quantity ? `${alloc.dispatched_quantity} ${alloc.unit} sent` : "Waiting to ship"}
                      </span>
                    </div>

                    <div className="relative z-10 flex flex-col items-center text-center">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center shadow-xs transition-colors ${
                          stage >= 3
                            ? "bg-[#16A34A] text-white"
                            : "bg-[#FFFFFF] border-2 border-[#E7EAF0] text-[#8C9BAE]"
                        }`}
                      >
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <span className={`text-xs font-semibold mt-1.5 ${stage >= 3 ? "text-[#15803D]" : "text-[#8C9BAE]"}`}>
                        3. Delivered
                      </span>
                      <span className="text-[11px] text-[#687386]">
                        {alloc.received_quantity ? `${alloc.received_quantity} ${alloc.unit} received` : "Pending sign-off"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E7EAF0]">
                  <div className="text-xs text-[#687386]">
                    Approved by <span className="font-medium text-[#172033]">{alloc.approved_by}</span>
                    {alloc.override_reason && ` • Note: "${alloc.override_reason}"`}
                  </div>

                  <div className="flex items-center gap-2">
                    {isReserved && !isRequester && (
                      <>
                        <button
                          onClick={() => handleOpenAction(alloc, "DISPATCH")}
                          disabled={quickBusyId === alloc.allocation_id}
                          className="px-3 py-2 rounded-xl bg-[#F7F8FA] hover:bg-[#EEF2F6] border border-[#E7EAF0] text-[#4A5568] text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Add Driver Info
                        </button>
                        <button
                          onClick={() => handleQuickDispatch(alloc)}
                          disabled={quickBusyId === alloc.allocation_id}
                          className="px-3.5 py-2 rounded-xl bg-[#172033] hover:bg-[#232F48] text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <Truck className="w-3.5 h-3.5 text-[#12B8A6]" />
                          <span>{quickBusyId === alloc.allocation_id ? "Sending..." : "Send Delivery"}</span>
                        </button>
                      </>
                    )}

                    {(isInTransit || isPartiallyReceived) && (
                      <>
                        <button
                          onClick={() => handleOpenAction(alloc, "CONFIRM")}
                          disabled={quickBusyId === alloc.allocation_id}
                          className="px-3 py-2 rounded-xl bg-[#F7F8FA] hover:bg-[#EEF2F6] border border-[#E7EAF0] text-[#4A5568] text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Report Partial / Note
                        </button>
                        <button
                          onClick={() => handleQuickConfirm(alloc)}
                          disabled={quickBusyId === alloc.allocation_id}
                          className={`px-3.5 py-2 rounded-xl text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 ${
                            isRequester
                              ? "bg-[#D97706] hover:bg-[#B45309]"
                              : "bg-[#16A34A] hover:bg-[#15803D]"
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{quickBusyId === alloc.allocation_id ? "Saving..." : "Confirm Received"}</span>
                        </button>
                      </>
                    )}

                    {!isDelivered && !isPartiallyReceived && !isCancelled && !isRequester && !isDonor && (
                      <button
                        onClick={() => handleOpenAction(alloc, "CANCEL")}
                        className="px-3 py-2 rounded-xl text-xs font-semibold text-[#687386] hover:text-[#F04452] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Action Modal */}
      {activeAlloc && actionType && (
        <div className="fixed inset-0 z-50 bg-[#172033]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] border border-[#E7EAF0] rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 animate-fade-in">
            <div className="flex items-center justify-between border-b border-[#E7EAF0] pb-3">
              <h3 className="font-bold text-[#172033] text-base">
                {actionType === "DISPATCH"
                  ? "Send Delivery"
                  : actionType === "CONFIRM"
                  ? "Confirm Delivery Received"
                  : "Cancel Delivery"}
              </h3>
              <button
                onClick={() => {
                  setActiveAlloc(null);
                  setActionType(null);
                }}
                className="p-1 rounded-md text-[#8C9BAE] hover:text-[#172033] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="p-3 rounded-xl bg-[#F7F8FA] border border-[#E7EAF0]">
                <div className="flex justify-between">
                  <span className="text-[#687386]">Delivery ID:</span>
                  <span className="font-mono font-bold text-[#172033]">#{activeAlloc.allocation_id}</span>
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-[#687386]">Approved Amount:</span>
                  <span className="font-bold text-[#172033]">
                    {activeAlloc.approved_quantity} {activeAlloc.unit}
                  </span>
                </div>
              </div>

              {actionType !== "CANCEL" && (
                <div>
                  <label className="block text-[#172033] font-semibold mb-1">
                    {actionType === "CONFIRM" ? "Amount Received" : "Amount Loaded"} ({activeAlloc.unit})
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={activeAlloc.approved_quantity}
                    value={actionQty}
                    onChange={(e) => setActionQty(Number(e.target.value))}
                    className="w-full bg-[#F7F8FA] border border-[#E7EAF0] rounded-xl p-2.5 text-[#172033] font-bold text-sm focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-[#172033] font-semibold mb-1">
                  {actionType === "DISPATCH"
                    ? "Driver / Vehicle Info"
                    : actionType === "CONFIRM"
                    ? "Delivery Notes (optional)"
                    : "Reason for Cancellation"}
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Enter details..."
                  className="w-full bg-[#F7F8FA] border border-[#E7EAF0] rounded-xl p-2.5 text-[#172033] focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#E7EAF0]">
                <button
                  type="button"
                  onClick={() => {
                    setActiveAlloc(null);
                    setActionType(null);
                  }}
                  className="px-3.5 py-2 rounded-xl text-[#687386] hover:bg-[#F7F8FA] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleExecuteAction}
                  disabled={isSubmitting || (actionType !== "CANCEL" && actionQty <= 0)}
                  className={`px-4 py-2 rounded-xl text-white font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-50 ${
                    actionType === "CONFIRM"
                      ? "bg-[#16A34A] hover:bg-[#15803D]"
                      : actionType === "DISPATCH"
                      ? "bg-[#172033] hover:bg-[#232F48]"
                      : "bg-[#F04452] hover:bg-[#E02E3D]"
                  }`}
                >
                  {isSubmitting ? "Saving..." : "Confirm"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
