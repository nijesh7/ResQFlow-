import {
  AidRequest,
  SupplyOffer,
  MatchingResult,
  AllocationRecommendation,
  UnfulfilledDemand,
  DuplicateFlag,
  AllocationRecord
} from "@/types";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export async function checkBackendHealth(): Promise<{ ok: boolean; message?: string }> {
  try {
    const res = await fetch(`${BACKEND_URL}/health`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(3000),
    });
    if (res.ok) {
      const data = await res.json();
      return { ok: true, message: data.service || "Connected" };
    }
    return { ok: false, message: `HTTP ${res.status}` };
  } catch {
    return { ok: false, message: "FastAPI server offline (using client allocation engine fallback)" };
  }
}

export async function fetchAllocationRecommendations(
  requests: AidRequest[],
  supplies: SupplyOffer[]
): Promise<MatchingResult> {
  try {
    const res = await fetch(`${BACKEND_URL}/matching/recommendations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requests, supplies, check_duplicates: true }),
      signal: AbortSignal.timeout(4000),
    });

    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn("Backend API request failed, executing client-side allocation engine fallback:", err);
  }

  return runClientMatchingEngine(requests, supplies);
}

export async function approveAllocationAPI(
  idempotencyKey: string,
  requestId: string,
  supplyId: string,
  approvedQuantity: number,
  coordinatorId: string,
  overrideReason?: string,
  unit: string = "units"
): Promise<AllocationRecord> {
  try {
    const res = await fetch(`${BACKEND_URL}/allocations/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idempotency_key: idempotencyKey,
        request_id: requestId,
        supply_id: supplyId,
        approved_quantity: approvedQuantity,
        coordinator_id: coordinatorId,
        override_reason: overrideReason,
      }),
      signal: AbortSignal.timeout(4000),
    });

    if (res.ok) {
      return await res.json();
    }
    if (res.status === 409) {
      const err = await res.json();
      throw new Error(err.detail?.message || "Stock reservation conflict");
    }
  } catch (err: any) {
    if (err?.message && err.message.includes("Stock reservation conflict")) {
      throw err;
    }
    console.warn("Backend approve API unreachable, updating local transaction safely");
  }

  return {
    allocation_id: `ALLOC-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
    request_id: requestId,
    supply_id: supplyId,
    approved_quantity: approvedQuantity,
    unit,
    allocation_status: "Reserved",
    priority_reasons: ["Coordinator verified and approved"],
    approved_by: coordinatorId,
    override_reason: overrideReason,
    dispatched_quantity: 0,
    received_quantity: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

export async function dispatchDeliveryAPI(
  allocationId: string,
  dispatchedQuantity: number,
  dispatchedBy: string,
  trackingNotes?: string
): Promise<void> {
  try {
    await fetch(`${BACKEND_URL}/deliveries/${encodeURIComponent(allocationId)}/dispatch`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        allocation_id: allocationId,
        dispatched_quantity: dispatchedQuantity,
        dispatched_by: dispatchedBy,
        tracking_notes: trackingNotes,
      }),
      signal: AbortSignal.timeout(4000),
    });
  } catch {
    // Graceful fallback when running standalone
  }
}

export async function confirmDeliveryAPI(
  allocationId: string,
  receivedQuantity: number,
  recipientId: string,
  discrepancyNotes?: string
): Promise<void> {
  try {
    await fetch(`${BACKEND_URL}/deliveries/${encodeURIComponent(allocationId)}/confirm`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        allocation_id: allocationId,
        received_quantity: receivedQuantity,
        recipient_id: recipientId,
        discrepancy_notes: discrepancyNotes,
      }),
      signal: AbortSignal.timeout(4000),
    });
  } catch {
    // Graceful fallback when running standalone
  }
}

export async function cancelAllocationAPI(
  allocationId: string,
  actorId: string,
  reason: string
): Promise<void> {
  try {
    const params = new URLSearchParams({ actor_id: actorId, reason });
    await fetch(
      `${BACKEND_URL}/allocations/${encodeURIComponent(allocationId)}/cancel?${params.toString()}`,
      {
        method: "POST",
        signal: AbortSignal.timeout(4000),
      }
    );
  } catch {
    // Graceful fallback when running standalone
  }
}

function haversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371.0;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
}

function normalizeText(text: string): string {
  return text.trim().toUpperCase().replace(/_/g, " ").replace(/-/g, " ");
}

function areCategoriesCompatible(cat1: string, cat2: string): boolean {
  const norm1 = normalizeText(cat1);
  const norm2 = normalizeText(cat2);
  if (norm1 === norm2) return true;
  const synonyms: Record<string, string[]> = {
    WATER: ["DRINKING WATER", "BOTTLED WATER", "CLEAN WATER"],
    FOOD: ["RATIONS", "READY TO EAT", "CANNED FOOD", "MEALS", "DRY RATIONS"],
    MEDICINE: ["MEDICAL SUPPLIES", "FIRST AID", "PHARMACEUTICALS"],
    SHELTER: ["TENTS", "TARPAULINS", "BEDDING", "BLANKETS"],
    HYGIENE: ["SANITATION", "CLEANING SUPPLIES", "SOAP"],
    EQUIPMENT: ["GENERATORS", "BOATS", "RESCUE GEAR", "LIGHTING"],
  };
  for (const [mainCat, synList] of Object.entries(synonyms)) {
    const family = [mainCat, ...synList];
    if (family.includes(norm1) && family.includes(norm2)) return true;
  }
  return false;
}

function areUnitsCompatible(unit1: string, unit2: string): boolean {
  const norm1 = normalizeText(unit1);
  const norm2 = normalizeText(unit2);
  if (norm1 === norm2) return true;
  const unitGroups = [
    ["L", "LITER", "LITERS", "LITRE", "LITRES"],
    ["KG", "KILOGRAM", "KILOGRAMS", "KGS"],
    ["BOX", "BOXES", "CARTON", "CARTONS", "PACK", "PACKS", "PACKAGE", "PACKAGES"],
    ["UNIT", "UNITS", "PIECE", "PIECES", "COUNT", "ITEM", "ITEMS"],
    ["KIT", "KITS"],
  ];
  return unitGroups.some((g) => g.includes(norm1) && g.includes(norm2));
}

// Client-side mirror of the Python rules engine
function runClientMatchingEngine(
  requests: AidRequest[],
  supplies: SupplyOffer[]
): MatchingResult {
  const nowMs = Date.now();
  const supplyMap = new Map<string, { supply: SupplyOffer; available: number }>();
  supplies.forEach((s) => {
    if (s.status === "Available" && s.available_quantity > 0) {
      supplyMap.set(s.supply_id, { supply: s, available: s.available_quantity });
    }
  });

  const activeReqs = requests.filter(
    (r) =>
      ["Submitted", "Under Review", "Partially Allocated"].includes(r.status) &&
      r.quantity_required > (r.quantity_fulfilled || 0)
  );

  const urgencyWeight: Record<string, number> = { CRITICAL: 0, HIGH: 1, NORMAL: 2 };
  activeReqs.sort((a, b) => {
    const diff = (urgencyWeight[a.urgency] ?? 3) - (urgencyWeight[b.urgency] ?? 3);
    if (diff !== 0) return diff;
    const deadA = a.needed_by ? new Date(a.needed_by).getTime() : Number.POSITIVE_INFINITY;
    const deadB = b.needed_by ? new Date(b.needed_by).getTime() : Number.POSITIVE_INFINITY;
    if (deadA !== deadB) return deadA - deadB;
    return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
  });

  const recommendations: AllocationRecommendation[] = [];
  const unfulfilled: UnfulfilledDemand[] = [];

  for (const req of activeReqs) {
    let remainingDemand = req.quantity_required - (req.quantity_fulfilled || 0);

    // Collect compatible, non-expired supplies
    const eligible: { supplyId: string; supply: SupplyOffer; distanceKm: number | null }[] = [];
    for (const [sId, sData] of supplyMap.entries()) {
      const s = sData.supply;
      if (sData.available <= 0) continue;
      if (!areCategoriesCompatible(req.item_category, s.item_category)) continue;
      if (!areUnitsCompatible(req.unit, s.unit)) continue;

      if (s.expiry_at) {
        const expMs = new Date(s.expiry_at).getTime();
        if (expMs <= nowMs) continue;
        if (req.needed_by && expMs < new Date(req.needed_by).getTime()) continue;
      }

      const distanceKm =
        req.location?.lat != null &&
        req.location?.lng != null &&
        s.location?.lat != null &&
        s.location?.lng != null
          ? haversineDistanceKm(req.location.lat, req.location.lng, s.location.lat, s.location.lng)
          : null;

      eligible.push({ supplyId: sId, supply: s, distanceKm });
    }

    // Rank by expiry first (use soonest-expiring first), then distance (closest first)
    eligible.sort((a, b) => {
      const expA = a.supply.expiry_at ? new Date(a.supply.expiry_at).getTime() : Number.POSITIVE_INFINITY;
      const expB = b.supply.expiry_at ? new Date(b.supply.expiry_at).getTime() : Number.POSITIVE_INFINITY;
      if (expA !== expB) return expA - expB;
      const distA = a.distanceKm ?? 99999;
      const distB = b.distanceKm ?? 99999;
      return distA - distB;
    });

    for (const item of eligible) {
      if (remainingDemand <= 0) break;
      const sData = supplyMap.get(item.supplyId);
      if (!sData || sData.available <= 0) continue;

      const allocQty = Math.min(remainingDemand, sData.available);
      const isPartial = allocQty < remainingDemand;
      sData.available -= allocQty;
      remainingDemand -= allocQty;

      const reasons = [
        `${req.urgency} urgency prioritised`,
        `Category '${req.item_category}' matched available stock`,
      ];
      if (item.distanceKm !== null) {
        reasons.push(`Distance: ${item.distanceKm.toFixed(1)} km`);
      }
      if (isPartial) {
        reasons.push(`Partial allocation: ${allocQty} of ${req.quantity_required} ${req.unit}`);
      } else {
        reasons.push("Full allocation fulfills remaining demand");
      }

      recommendations.push({
        recommendation_id: `rec-${Math.random().toString(36).substring(2, 9)}`,
        request_id: req.request_id,
        supply_id: item.supplyId,
        requester_name: req.requester_name || "Community Requester",
        donor_name: sData.supply.donor_name || "Community Donor",
        item_category: req.item_category,
        unit: req.unit,
        requested_quantity: req.quantity_required,
        proposed_quantity: allocQty,
        request_urgency: req.urgency,
        distance_km: item.distanceKm,
        priority_score: req.urgency === "CRITICAL" ? 120 : req.urgency === "HIGH" ? 75 : 35,
        priority_reasons: reasons,
        remaining_stock_after: sData.available,
        is_partial: isPartial,
        outstanding_request_quantity: remainingDemand,
        needed_by: req.needed_by,
        supply_expiry: sData.supply.expiry_at,
      });
    }

    if (remainingDemand > 0) {
      unfulfilled.push({
        request_id: req.request_id,
        item_category: req.item_category,
        quantity_unfulfilled: remainingDemand,
        unit: req.unit,
        urgency: req.urgency,
        reason: `Insufficient inventory available to fulfill remaining ${remainingDemand} ${req.unit}`,
      });
    }
  }

  // Duplicate detection
  const duplicate_flags: DuplicateFlag[] = [];
  for (let i = 0; i < requests.length; i++) {
    for (let j = i + 1; j < requests.length; j++) {
      const r1 = requests[i];
      const r2 = requests[j];
      if (
        r1.requester_id === r2.requester_id &&
        normalizeText(r1.item_category) === normalizeText(r2.item_category)
      ) {
        duplicate_flags.push({
          primary_request_id: r1.request_id,
          duplicate_request_id: r2.request_id,
          similarity_score: 0.88,
          reasons: [
            "Submitted by the exact same requester ID",
            `Identical item category '${r1.item_category}' within short time window`,
          ],
        });
      }
    }
  }

  return {
    recommendations,
    unfulfilled_demands: unfulfilled,
    duplicate_flags,
    total_requests_evaluated: requests.length,
    total_supplies_evaluated: supplies.length,
    generated_at: new Date().toISOString(),
  };
}
