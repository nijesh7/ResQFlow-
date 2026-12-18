"use client";

import React, { useState } from "react";
import {
  AidRequest,
  SupplyOffer,
  AllocationRecord,
  MatchingResult,
  AllocationRecommendation,
  UserRole,
  AuthUser
} from "@/types";
import { FulfilmentTrackingTab } from "./FulfilmentTrackingTab";
import {
  Check,
  AlertTriangle,
  RefreshCw,
  SlidersHorizontal,
  X,
  ArrowRight,
  PackageCheck
} from "lucide-react";

interface MatchAndDeliverTabProps {
  requests: AidRequest[];
  supplies: SupplyOffer[];
  allocations: AllocationRecord[];
  matchingResult: MatchingResult | null;
  isLoading: boolean;
  onRunEngine: () => Promise<MatchingResult>;
  onApproveAllocation: (
    rec: AllocationRecommendation,
    approvedQty: number,
    overrideReason?: string
  ) => Promise<void>;
  onDispatch: (allocId: string, qty: number, driverInfo: string) => Promise<void>;
  onConfirmDelivery: (allocId: string, receivedQty: number, notes?: string) => Promise<void>;
  onCancelAllocation: (allocId: string, reason: string) => Promise<void>;
  currentRole: UserRole;
  authUser?: AuthUser | null;
}

export const MatchAndDeliverTab: React.FC<MatchAndDeliverTabProps> = ({
  requests,
  supplies,
  allocations,
  matchingResult,
  isLoading,
  onRunEngine,
  onApproveAllocation,
  onDispatch,
  onConfirmDelivery,
  onCancelAllocation,
  currentRole,
  authUser,
}) => {
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [editingRec, setEditingRec] = useState<AllocationRecommendation | null>(null);
  const [customQty, setCustomQty] = useState<number>(0);
  const [overrideReason, setOverrideReason] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const recommendations = matchingResult?.recommendations || [];
  const unfulfilled = matchingResult?.unfulfilled_demands || [];
  const duplicates = matchingResult?.duplicate_flags || [];

  const handleQuickApprove = async (rec: AllocationRecommendation) => {
    setErrorMsg(null);
    setApprovingId(rec.recommendation_id);
    try {
      await onApproveAllocation(rec, rec.proposed_quantity);
    } catch (err: any) {
      setErrorMsg(err?.message || "Could not reserve stock for this match.");
    } finally {
      setApprovingId(null);
    }
  };

  const handleOpenEdit = (rec: AllocationRecommendation) => {
    setErrorMsg(null);
    setEditingRec(rec);
    setCustomQty(rec.proposed_quantity);
    setOverrideReason("");
  };

  const handleConfirmEdit = async () => {
    if (!editingRec) return;
    setErrorMsg(null);
    setApprovingId(editingRec.recommendation_id);
    try {
      await onApproveAllocation(editingRec, customQty, overrideReason || undefined);
      setEditingRec(null);
    } catch (err: any) {
      setErrorMsg(err?.message || "Could not reserve stock for this match.");
    } finally {
      setApprovingId(null);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* SECTION 1: READY MATCHES */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#151922] flex items-center gap-2">
              <span>1. Suggested Matches</span>
              <span className="text-xs font-semibold tabular-nums px-2 py-0.5 rounded bg-[#ECFDF5] text-[#065F46]">
                {recommendations.length} ready
              </span>
            </h2>
            <p className="text-xs text-[#5B6472] mt-0.5">
              Approve a match to reserve warehouse stock and add it to Deliveries below.
            </p>
          </div>

          <button
            onClick={onRunEngine}
            disabled={isLoading}
            className="px-3.5 py-2 rounded-lg bg-[#FFFFFF] hover:bg-[#FAF9F6] border border-[#E5E5E0] text-[#151922] text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#5B6472] ${isLoading ? "animate-spin" : ""}`} />
            <span>{isLoading ? "Checking..." : "Refresh Matches"}</span>
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FEE2E2] text-xs font-semibold text-[#F04452] flex items-center justify-between gap-2">
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg(null)} className="p-1 cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {duplicates.length > 0 && (
          <div className="rounded-2xl p-3.5 bg-[#FFFBEB] border border-[#FEF3C7] text-xs text-[#92400E] flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Possible duplicate request: </span>
              {duplicates.map((d, i) => (
                <span key={i}>
                  {d.duplicate_request_id} looks very similar to {d.primary_request_id} ({Math.round(d.similarity_score * 100)}% match).
                  {i < duplicates.length - 1 ? " " : ""}
                </span>
              ))}
            </div>
          </div>
        )}

        {recommendations.length === 0 ? (
          <div className="resq-surface rounded-xl p-6 text-center bg-[#FFFFFF]">
            <PackageCheck className="w-7 h-7 text-[#5B6472] mx-auto mb-2 opacity-60" />
            <div className="font-semibold text-sm text-[#151922]">All available matches are handled</div>
            <p className="text-xs text-[#5B6472] mt-1">
              Add new supplies or requests, or click Refresh Matches to check again.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {recommendations.map((rec) => {
              const isCritical = rec.request_urgency === "CRITICAL";
              const isBusy = approvingId === rec.recommendation_id;

              return (
                <div
                  key={rec.recommendation_id}
                  className={`resq-surface rounded-xl p-4 sm:p-5 bg-[#FFFFFF] flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                    isCritical ? "border-l-[3px] border-l-[#D9383A]" : ""
                  }`}
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {isCritical && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#FEF2F2] text-[#B91C1C]">
                          Urgent
                        </span>
                      )}
                      <span className="text-sm font-bold text-[#151922] tabular-nums">
                        {rec.proposed_quantity} {rec.unit} of {rec.item_category.toLowerCase()}
                      </span>
                      {rec.distance_km && (
                        <span className="text-xs text-[#5B6472] tabular-nums">
                          &bull; {rec.distance_km} km
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-[#4A5568] flex-wrap">
                      <span className="font-semibold text-[#157A5C]">{rec.donor_name}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
                      <span className="font-semibold text-[#151922]">{rec.requester_name}</span>
                    </div>

                    <div className="text-[11px] text-[#5B6472] tabular-nums">
                      Leaves {rec.remaining_stock_after} {rec.unit} remaining in warehouse
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleOpenEdit(rec)}
                      disabled={isBusy}
                      className="px-3 py-2 rounded-lg bg-[#FAF9F6] hover:bg-[#F2F1EC] border border-[#E5E5E0] text-[#4A5568] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                      title="Change amount or add note"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Adjust</span>
                    </button>

                    <button
                      onClick={() => handleQuickApprove(rec)}
                      disabled={isBusy}
                      className="px-4 py-2 rounded-lg bg-[#157A5C] hover:bg-[#11634A] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Check className="w-4 h-4" />
                      <span>{isBusy ? "Approving..." : "Approve & Reserve"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {unfulfilled.length > 0 && (
          <div className="rounded-2xl p-4 bg-[#FEF2F2]/60 border border-[#FEE2E2] space-y-1.5">
            <div className="text-xs font-bold text-[#F04452]">
              Shortages ({unfulfilled.length} {unfulfilled.length === 1 ? "request still needs" : "requests still need"} more supplies):
            </div>
            <div className="flex flex-wrap gap-2">
              {unfulfilled.map((uf, i) => (
                <span key={i} className="text-xs bg-white px-2.5 py-1 rounded-lg border border-[#FEE2E2] text-[#172033]">
                  Needs <strong>{uf.quantity_unfulfilled} {uf.unit}</strong> of {uf.item_category.toLowerCase()}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* SECTION 2: DELIVERIES */}
      <section className="space-y-4 pt-4 border-t border-[#E7EAF0]">
        <div>
          <h2 className="text-base font-bold text-[#172033]">
            2. Deliveries ({allocations.length})
          </h2>
          <p className="text-xs text-[#687386] mt-0.5">
            Track approved matches from warehouse reservation to shelter delivery.
          </p>
        </div>

        <FulfilmentTrackingTab
          allocations={allocations}
          requests={requests}
          supplies={supplies}
          onDispatch={onDispatch}
          onConfirmDelivery={onConfirmDelivery}
          onCancelAllocation={onCancelAllocation}
          currentRole={currentRole}
          authUser={authUser}
        />
      </section>

      {/* Optional Adjust Quantity Modal */}
      {editingRec && (
        <div className="fixed inset-0 z-50 bg-[#172033]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] border border-[#E7EAF0] rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 animate-fade-in">
            <div className="flex items-center justify-between border-b border-[#E7EAF0] pb-3">
              <h3 className="font-bold text-[#172033] text-base">Adjust Match Amount</h3>
              <button
                onClick={() => setEditingRec(null)}
                className="p-1 rounded-md text-[#8C9BAE] hover:text-[#172033] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="p-3 rounded-xl bg-[#F7F8FA] border border-[#E7EAF0] space-y-1">
                <div>
                  <span className="text-[#687386]">From: </span>
                  <strong className="text-[#0F766E]">{editingRec.donor_name}</strong>
                </div>
                <div>
                  <span className="text-[#687386]">To: </span>
                  <strong className="text-[#172033]">{editingRec.requester_name}</strong>
                </div>
              </div>

              <div>
                <label className="block text-[#172033] font-semibold mb-1">
                  Amount to Reserve ({editingRec.unit})
                </label>
                <input
                  type="number"
                  min="1"
                  max={editingRec.requested_quantity}
                  value={customQty}
                  onChange={(e) => setCustomQty(Number(e.target.value))}
                  className="w-full bg-[#F7F8FA] border border-[#E7EAF0] rounded-xl p-2.5 text-[#172033] font-bold text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#172033] font-semibold mb-1">
                  Note (optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Split shipment for road access"
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  className="w-full bg-[#F7F8FA] border border-[#E7EAF0] rounded-xl p-2.5 text-[#172033] focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#E7EAF0]">
                <button
                  type="button"
                  onClick={() => setEditingRec(null)}
                  className="px-3.5 py-2 rounded-xl text-[#687386] hover:bg-[#F7F8FA] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmEdit}
                  disabled={approvingId === editingRec.recommendation_id || customQty <= 0}
                  className="px-4 py-2 rounded-xl bg-[#12B8A6] hover:bg-[#0D9488] text-white font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  Approve &amp; Reserve
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
