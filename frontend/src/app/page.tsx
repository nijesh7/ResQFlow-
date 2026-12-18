"use client";

import React, { useState, useEffect } from "react";
import {
  UserRole,
  AuthUser,
  AidRequest,
  SupplyOffer,
  AllocationRecord,
  AuditLogEntry,
  NotificationItem,
  MatchingResult,
  AllocationRecommendation
} from "@/types";
import {
  INITIAL_DEMO_REQUESTS,
  INITIAL_DEMO_SUPPLIES,
  INITIAL_DEMO_ALLOCATIONS,
  INITIAL_DEMO_AUDIT_LOGS
} from "@/lib/demo-data";
import {
  checkBackendHealth,
  fetchAllocationRecommendations,
  approveAllocationAPI,
  dispatchDeliveryAPI,
  confirmDeliveryAPI,
  cancelAllocationAPI
} from "@/lib/api";
import {
  saveRequestToFirestore,
  saveSupplyToFirestore,
  saveAllocationToFirestore,
  saveAuditLogToFirestore
} from "@/lib/firestore-sync";

import { Sidebar } from "@/components/Sidebar";
import { TopHeader } from "@/components/TopHeader";
import { OverviewView } from "@/components/OverviewView";
import { DisasterMap } from "@/components/DisasterMap";
import { AidRequestsTab } from "@/components/AidRequestsTab";
import { SupplyInventoryTab } from "@/components/SupplyInventoryTab";
import { MatchAndDeliverTab } from "@/components/MatchAndDeliverTab";
import { FulfilmentTrackingTab } from "@/components/FulfilmentTrackingTab";
import { ReportsAndAdminTab } from "@/components/ReportsAndAdminTab";
import { NotificationDrawer } from "@/components/NotificationDrawer";
import { LoginPage } from "@/components/LoginPage";
import { HowItWorksModal } from "@/components/HowItWorksModal";

const DEFAULT_ROLE_PERSONAS: Record<UserRole, AuthUser> = {
  COORDINATOR: {
    uid: "coord-priya-01",
    displayName: "Priya Sharma",
    email: "coordinator.priya@resqflow.org",
    role: "COORDINATOR",
    organisationName: "Coastal Disaster Relief Volunteers",
  },
  REQUESTER: {
    uid: "REQ-USR-1",
    displayName: "Dr. Suresh Kumar",
    email: "stjude.shelter@relief.org",
    role: "REQUESTER",
    organisationName: "St. Jude Relief Shelter (240 evacuees)",
  },
  DONOR: {
    uid: "DONOR-USR-2",
    displayName: "Apex Logistics Hub",
    email: "logistics.apex@donors.org",
    role: "DONOR",
    organisationName: "Apex Pharma Humanitarian Donation",
  },
  ADMIN: {
    uid: "admin-anand-01",
    displayName: "Anand Kumar",
    email: "admin.anand@resqflow.org",
    role: "ADMIN",
    organisationName: "Disaster Tech Operations Authority",
  },
};

const ROLE_DEFAULT_TABS: Record<UserRole, string> = {
  COORDINATOR: "OVERVIEW",
  REQUESTER: "REQUESTS",
  DONOR: "SUPPLIES",
  ADMIN: "REPORTS",
};

const ROLE_ALLOWED_TABS: Record<UserRole, string[]> = {
  COORDINATOR: ["OVERVIEW", "REQUESTS", "SUPPLIES", "SEND", "MAP", "REPORTS"],
  REQUESTER: ["REQUESTS", "FULFILMENT", "MAP"],
  DONOR: ["SUPPLIES", "FULFILMENT", "MAP", "REPORTS"],
  ADMIN: ["REPORTS", "OVERVIEW", "MAP"],
};

export default function Home() {
  const [currentRole, setCurrentRole] = useState<UserRole>("COORDINATOR");
  const [activeTab, setActiveTab] = useState<string>("OVERVIEW");
  const [backendOnline, setBackendOnline] = useState<boolean>(false);
  const [isMatchingLoading, setIsMatchingLoading] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // Authentication State - Default to pre-authenticated Coordinator
  const [authUser, setAuthUser] = useState<AuthUser | null>(DEFAULT_ROLE_PERSONAS.COORDINATOR);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState<boolean>(false);

  // Core domain states
  const [requests, setRequests] = useState<AidRequest[]>(INITIAL_DEMO_REQUESTS);
  const [supplies, setSupplies] = useState<SupplyOffer[]>(INITIAL_DEMO_SUPPLIES);
  const [allocations, setAllocations] = useState<AllocationRecord[]>(INITIAL_DEMO_ALLOCATIONS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_DEMO_AUDIT_LOGS);
  const [matchingResult, setMatchingResult] = useState<MatchingResult | null>(null);

  // In-app Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: "n1",
      title: "Disaster Scenario Preloaded",
      message: "Cyclone Michaung demonstration dataset initialized for coastal relief operations.",
      type: "info",
      timestamp: new Date().toISOString(),
      read: false,
    },
    {
      id: "n2",
      title: "Stock Reservation Active",
      message: "200 liters of drinking water reserved for Shelter 4B.",
      type: "success",
      timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      read: false,
    },
  ]);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  // Guard activeTab based on currentRole allowed tabs
  useEffect(() => {
    const allowed = ROLE_ALLOWED_TABS[currentRole] || ROLE_ALLOWED_TABS.COORDINATOR;
    if (!allowed.includes(activeTab)) {
      setActiveTab(ROLE_DEFAULT_TABS[currentRole] || allowed[0]);
    }
  }, [currentRole, activeTab]);

  // Keep suggested matches automatically updated when requests or supplies change
  useEffect(() => {
    let active = true;
    fetchAllocationRecommendations(requests, supplies)
      .then((res) => {
        if (active) setMatchingResult(res);
      })
      .catch((err) => {
        console.error("Auto-match update failed:", err);
      });
    return () => {
      active = false;
    };
  }, [requests, supplies]);

  // Check Backend health and retrieve cached auth session on mount
  useEffect(() => {
    let isMounted = true;
    checkBackendHealth().then((status) => {
      if (isMounted) {
        setBackendOnline(status.ok);
      }
    });

    if (typeof window !== "undefined") {
      const savedUser = localStorage.getItem("resqflow_auth_user");
      if (savedUser) {
        try {
          const parsed: AuthUser = JSON.parse(savedUser);
          setAuthUser(parsed);
          setCurrentRole(parsed.role);
          setActiveTab(ROLE_DEFAULT_TABS[parsed.role] || "OVERVIEW");
        } catch (e) {
          console.error("Failed to parse cached session", e);
        }
      }
    }

    return () => {
      isMounted = false;
    };
  }, []);

  const addNotification = (
    title: string,
    message: string,
    type: "info" | "warning" | "success" | "critical"
  ) => {
    const newItem: NotificationItem = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      title,
      message,
      type,
      timestamp: new Date().toISOString(),
      read: false,
    };
    setNotifications((prev) => [newItem, ...prev]);
  };

  const handleLoginSuccess = (user: AuthUser) => {
    setAuthUser(user);
    setCurrentRole(user.role);
    setShowLoginModal(false);

    const defaultTab = ROLE_DEFAULT_TABS[user.role] || "OVERVIEW";
    setActiveTab(defaultTab);

    addNotification(
      `Welcome, ${user.displayName}!`,
      `Signed in as ${user.role} (${user.organisationName || "Volunteer"}). Loaded specialized ${user.role} pages.`,
      "success"
    );
  };

  const handleSignOut = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("resqflow_auth_user");
    }
    setAuthUser(null);
    setShowLoginModal(true);
    addNotification("Signed Out", "You have signed out of ResQFlow.", "info");
  };

  const handleResetDemo = () => {
    setRequests(INITIAL_DEMO_REQUESTS);
    setSupplies(INITIAL_DEMO_SUPPLIES);
    setAllocations(INITIAL_DEMO_ALLOCATIONS);
    setAuditLogs(INITIAL_DEMO_AUDIT_LOGS);
    setMatchingResult(null);
    addNotification("Scenario Reset", "Disaster scenario demonstration dataset restored.", "info");
  };

  // Instant Persona and Page Switcher
  const handleRoleChange = (role: UserRole) => {
    setCurrentRole(role);
    const persona = DEFAULT_ROLE_PERSONAS[role];
    setAuthUser(persona);
    const targetTab = ROLE_DEFAULT_TABS[role] || "OVERVIEW";
    setActiveTab(targetTab);

    if (typeof window !== "undefined") {
      localStorage.setItem("resqflow_auth_user", JSON.stringify(persona));
    }
    addNotification(
      `${role} Portal Activated`,
      `Switched to ${persona.displayName} (${persona.organisationName}). Now viewing ${role}-specific pages.`,
      "info"
    );
  };

  const handleCreateRequest = (newReq: Partial<AidRequest>) => {
    const req: AidRequest = {
      request_id: `REQ-${Math.floor(100 + Math.random() * 900)}`,
      requester_id: authUser?.uid || `USR-${Math.floor(1000 + Math.random() * 9000)}`,
      requester_name: newReq.requester_name || authUser?.displayName || "Community Relief Shelter",
      item_category: newReq.item_category || "WATER",
      description: newReq.description || "",
      quantity_required: newReq.quantity_required || 10,
      quantity_fulfilled: 0,
      unit: newReq.unit || "units",
      urgency: newReq.urgency || "NORMAL",
      location: newReq.location,
      needed_by: newReq.needed_by,
      created_at: new Date().toISOString(),
      status: "Submitted",
      verification_status: "Verified",
    };

    setRequests((prev) => [req, ...prev]);
    saveRequestToFirestore(req);
    addNotification(
      `New ${req.urgency} Request`,
      `${req.requester_name} created request for ${req.quantity_required} ${req.unit} of ${req.item_category}.`,
      req.urgency === "CRITICAL" ? "critical" : "warning"
    );
  };

  const handleCreateSupply = (newSup: Partial<SupplyOffer>) => {
    const sup: SupplyOffer = {
      supply_id: `SUP-${Math.floor(200 + Math.random() * 800)}`,
      donor_id: authUser?.uid || `DONOR-${Math.floor(1000 + Math.random() * 9000)}`,
      donor_name: newSup.donor_name || authUser?.displayName || "Community Relief Donor",
      item_category: newSup.item_category || "WATER",
      description: newSup.description || "",
      total_quantity: newSup.total_quantity || 100,
      available_quantity: newSup.total_quantity || 100,
      reserved_quantity: 0,
      unit: newSup.unit || "units",
      location: newSup.location,
      expiry_at: newSup.expiry_at,
      status: "Available",
      verification_status: "Verified",
    };

    setSupplies((prev) => [sup, ...prev]);
    saveSupplyToFirestore(sup);
    addNotification(
      "New Inventory Registered",
      `${sup.donor_name} registered ${sup.total_quantity} ${sup.unit} of ${sup.item_category}.`,
      "success"
    );
  };

  const handleRunEngine = async (): Promise<MatchingResult> => {
    setIsMatchingLoading(true);
    try {
      const result = await fetchAllocationRecommendations(requests, supplies);
      setMatchingResult(result);

      if (result.duplicate_flags.length > 0) {
        addNotification(
          "Potential Duplicates Flagged",
          `${result.duplicate_flags.length} suspected duplicate requests flagged for coordinator review.`,
          "warning"
        );
      }
      if (result.unfulfilled_demands.length > 0) {
        addNotification(
          "Unfulfilled Demands Detected",
          `${result.unfulfilled_demands.length} urgent needs require additional donor supplies.`,
          "critical"
        );
      }
      return result;
    } finally {
      setIsMatchingLoading(false);
    }
  };

  const handleApproveAllocation = async (
    rec: AllocationRecommendation,
    approvedQty: number,
    overrideReason?: string
  ) => {
    const idempotencyKey = `IDEMP-${Date.now()}-${rec.recommendation_id}`;
    const actor = authUser?.displayName ? `${authUser.displayName} (${currentRole})` : `COORD-${currentRole}`;

    // 1. Transactional stock reservation
    const newRecord = await approveAllocationAPI(
      idempotencyKey,
      rec.request_id,
      rec.supply_id,
      approvedQty,
      actor,
      overrideReason,
      rec.unit
    );

    const targetSupply = supplies.find((s) => s.supply_id === rec.supply_id);
    const prevAvail = targetSupply ? targetSupply.available_quantity : rec.remaining_stock_after + rec.proposed_quantity;
    const newAvailAfter = Math.max(0, prevAvail - approvedQty);
    const newReservedAfter = (targetSupply?.reserved_quantity || 0) + approvedQty;

    // 2. Safely deduct available stock and increase reserved stock
    setSupplies((prev) =>
      prev.map((s) => {
        if (s.supply_id === rec.supply_id) {
          const updatedAvail = Math.max(0, s.available_quantity - approvedQty);
          const updatedReserved = s.reserved_quantity + approvedQty;
          return {
            ...s,
            available_quantity: updatedAvail,
            reserved_quantity: updatedReserved,
            status: updatedAvail === 0 ? "Depleted" : s.status,
          };
        }
        return s;
      })
    );

    // 3. Update request fulfilled quantity
    setRequests((prev) =>
      prev.map((r) => {
        if (r.request_id === rec.request_id) {
          const newFulfilled = (r.quantity_fulfilled || 0) + approvedQty;
          return {
            ...r,
            quantity_fulfilled: newFulfilled,
            status: newFulfilled >= r.quantity_required ? "Fully Allocated" : "Partially Allocated",
          };
        }
        return r;
      })
    );

    // 4. Append allocation record
    setAllocations((prev) => [newRecord, ...prev]);
    saveAllocationToFirestore(newRecord);

    // 5. Audit Log
    const audit: AuditLogEntry = {
      audit_id: `AUD-${Date.now().toString(36).toUpperCase()}`,
      actor_id: actor,
      action: "APPROVE_AND_RESERVE_STOCK",
      entity_type: "ALLOCATION",
      entity_id: newRecord.allocation_id,
      previous_state: { available_quantity: prevAvail },
      new_state: { available_quantity: newAvailAfter, reserved_quantity: newReservedAfter },
      reason: overrideReason || "Coordinator verified and approved recommendation",
      timestamp: new Date().toISOString(),
    };
    setAuditLogs((prev) => [audit, ...prev]);
    saveAuditLogToFirestore(audit);

    // 6. Update matching recommendations in view
    setMatchingResult((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        recommendations: prev.recommendations.filter(
          (item) => item.recommendation_id !== rec.recommendation_id
        ),
      };
    });

    addNotification(
      "Allocation Approved & Stock Reserved",
      `Reserved ${approvedQty} ${rec.unit} for ${rec.requester_name}. Available depot stock safely updated.`,
      "success"
    );
  };

  const handleDispatch = async (allocId: string, qty: number, driverInfo: string) => {
    const actor = authUser?.displayName || "DISPATCH-LOGISTICS";
    await dispatchDeliveryAPI(allocId, qty, actor, driverInfo);

    setAllocations((prev) =>
      prev.map((a) =>
        a.allocation_id === allocId
          ? {
              ...a,
              allocation_status: "Dispatched",
              dispatched_quantity: qty,
              updated_at: new Date().toISOString(),
            }
          : a
      )
    );

    const audit: AuditLogEntry = {
      audit_id: `AUD-${Date.now().toString(36).toUpperCase()}`,
      actor_id: actor,
      action: "DISPATCH_AID_SUPPLIES",
      entity_type: "ALLOCATION",
      entity_id: allocId,
      new_state: { status: "Dispatched", dispatched_quantity: qty },
      reason: driverInfo,
      timestamp: new Date().toISOString(),
    };
    setAuditLogs((prev) => [audit, ...prev]);
    saveAuditLogToFirestore(audit);

    addNotification("Aid Dispatched", `Delivery ${allocId} marked as on the way with ${qty} units.`, "info");
  };

  const handleConfirmDelivery = async (allocId: string, receivedQty: number, notes?: string) => {
    const alloc = allocations.find((a) => a.allocation_id === allocId);
    if (!alloc) return;

    const actor = authUser?.displayName || "RECIPIENT-VERIFIED";
    await confirmDeliveryAPI(allocId, receivedQty, actor, notes);

    const totalReceived =
      alloc.allocation_status === "Partially Received"
        ? Math.min(alloc.approved_quantity, (alloc.received_quantity || 0) + receivedQty)
        : Math.min(alloc.approved_quantity, receivedQty);

    const isComplete = totalReceived >= alloc.approved_quantity;
    const hasDiscrepancyNote = Boolean(notes && !isComplete && /damag|missing|short|discrep|lost|broken/i.test(notes));
    const nextStatus = isComplete
      ? "Received"
      : hasDiscrepancyNote
      ? "Disputed"
      : "Partially Received";

    setAllocations((prev) =>
      prev.map((a) =>
        a.allocation_id === allocId
          ? {
              ...a,
              allocation_status: nextStatus,
              received_quantity: totalReceived,
              updated_at: new Date().toISOString(),
            }
          : a
      )
    );

    if (nextStatus === "Received") {
      setRequests((prev) =>
        prev.map((r) =>
          r.request_id === alloc.request_id && (r.quantity_fulfilled || 0) >= r.quantity_required
            ? { ...r, status: "Fulfilled" }
            : r
        )
      );
    }

    const audit: AuditLogEntry = {
      audit_id: `AUD-${Date.now().toString(36).toUpperCase()}`,
      actor_id: actor,
      action: "CONFIRM_DELIVERY_RECEIPT",
      entity_type: "ALLOCATION",
      entity_id: allocId,
      new_state: { status: nextStatus, received_quantity: totalReceived },
      reason: notes || "Delivery confirmed at shelter",
      timestamp: new Date().toISOString(),
    };
    setAuditLogs((prev) => [audit, ...prev]);
    saveAuditLogToFirestore(audit);

    addNotification(
      nextStatus === "Disputed"
        ? "Delivery Discrepancy Reported"
        : nextStatus === "Partially Received"
        ? "Partial Delivery Confirmed"
        : "Delivery Confirmed",
      `Delivery ${allocId}: ${totalReceived} of ${alloc.approved_quantity} ${alloc.unit} received.`,
      nextStatus === "Disputed" ? "critical" : "success"
    );
  };

  const handleCancelAllocation = async (allocId: string, reason: string) => {
    const alloc = allocations.find((a) => a.allocation_id === allocId);
    if (!alloc) return;
    if (alloc.allocation_status === "Received" || alloc.allocation_status === "Partially Received" || alloc.allocation_status === "Cancelled") {
      return;
    }

    const actor = authUser?.displayName ? `${authUser.displayName} (${currentRole})` : `COORD-${currentRole}`;
    await cancelAllocationAPI(allocId, actor, reason);

    setSupplies((prev) =>
      prev.map((s) => {
        if (s.supply_id === alloc.supply_id) {
          return {
            ...s,
            available_quantity: s.available_quantity + alloc.approved_quantity,
            reserved_quantity: Math.max(0, s.reserved_quantity - alloc.approved_quantity),
            status: "Available",
          };
        }
        return s;
      })
    );

    setRequests((prev) =>
      prev.map((r) => {
        if (r.request_id === alloc.request_id) {
          const newFulfilled = Math.max(0, (r.quantity_fulfilled || 0) - alloc.approved_quantity);
          return {
            ...r,
            quantity_fulfilled: newFulfilled,
            status: newFulfilled === 0 ? "Submitted" : "Partially Allocated",
          };
        }
        return r;
      })
    );

    setAllocations((prev) =>
      prev.map((a) =>
        a.allocation_id === allocId
          ? { ...a, allocation_status: "Cancelled", updated_at: new Date().toISOString() }
          : a
      )
    );

    const audit: AuditLogEntry = {
      audit_id: `AUD-${Date.now().toString(36).toUpperCase()}`,
      actor_id: actor,
      action: "CANCEL_ALLOCATION_AND_RELEASE_STOCK",
      entity_type: "ALLOCATION",
      entity_id: allocId,
      reason,
      timestamp: new Date().toISOString(),
    };
    setAuditLogs((prev) => [audit, ...prev]);
    saveAuditLogToFirestore(audit);

    addNotification(
      "Stock Released",
      `Delivery ${allocId} cancelled. Stock restored to available warehouse inventory.`,
      "info"
    );
  };

  // If user requests login modal or is not authenticated
  if (showLoginModal || !authUser) {
    return (
      <LoginPage
        onLoginSuccess={handleLoginSuccess}
        onCancel={authUser ? () => setShowLoginModal(false) : undefined}
      />
    );
  }

  const criticalCount = requests.filter((r) => r.urgency === "CRITICAL").length;
  const availableStockCount = supplies.reduce((acc, s) => acc + s.available_quantity, 0);

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#172033] flex flex-col font-sans selection:bg-[#F04452] selection:text-white">
      {/* 1. Fixed Left Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onNavigateTab={setActiveTab}
        currentRole={currentRole}
        onRoleChange={handleRoleChange}
        authUser={authUser}
        onSignOut={handleSignOut}
        onOpenLogin={() => setShowLoginModal(true)}
        criticalRequestsCount={criticalCount}
        availableStockCount={availableStockCount}
        readyMatchesCount={matchingResult?.recommendations.length || 0}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onOpenHowItWorks={() => setIsHowItWorksOpen(true)}
      />

      {/* 2. Main Content Layout (Offset by sidebar width on large screens) */}
      <div className="lg:pl-60 flex flex-col min-h-screen flex-1">
        {/* Top Header */}
        <TopHeader
          activeTab={activeTab}
          backendOnline={backendOnline}
          notificationCount={notifications.filter((n) => !n.read).length}
          onOpenNotifications={() => setIsDrawerOpen(true)}
          onResetDemo={handleResetDemo}
          authUser={authUser}
          currentRole={currentRole}
          onRoleChange={handleRoleChange}
          onSignOut={handleSignOut}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onOpenLogin={() => setShowLoginModal(true)}
          onOpenHowItWorks={() => setIsHowItWorksOpen(true)}
        />

        {/* Dynamic Page Views */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {activeTab === "OVERVIEW" && (
            <OverviewView
              requests={requests}
              supplies={supplies}
              allocations={allocations}
              currentRole={currentRole}
              matchingResult={matchingResult}
              onRunEngine={handleRunEngine}
              onNavigateTab={setActiveTab}
              onRoleChange={handleRoleChange}
              onOpenHowItWorks={() => setIsHowItWorksOpen(true)}
            />
          )}

          {activeTab === "MAP" && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-[#172033] tracking-tight">
                  Map
                </h1>
                <p className="text-sm text-[#687386] mt-0.5">
                  See where shelters need help and where nearby warehouses have stock
                </p>
              </div>
              <DisasterMap
                requests={requests}
                supplies={supplies}
                onOpenAllocations={() => setActiveTab(currentRole === "COORDINATOR" ? "SEND" : "FULFILMENT")}
                compactHeight={false}
              />
            </div>
          )}

          {activeTab === "REQUESTS" && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-[#172033] tracking-tight">
                  {currentRole === "REQUESTER" ? "My Requests" : "Requests"}
                </h1>
                <p className="text-sm text-[#687386] mt-0.5">
                  {currentRole === "REQUESTER"
                    ? "Ask for supplies your shelter needs and check matching progress"
                    : "Supplies requested by relief shelters"}
                </p>
              </div>
              <AidRequestsTab
                requests={requests}
                onCreateRequest={handleCreateRequest}
                currentRole={currentRole}
                authUser={authUser}
              />
            </div>
          )}

          {activeTab === "SUPPLIES" && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-[#172033] tracking-tight">
                  {currentRole === "DONOR" ? "My Supplies" : "Supplies"}
                </h1>
                <p className="text-sm text-[#687386] mt-0.5">
                  {currentRole === "DONOR"
                    ? "Add donated items and track what has been reserved"
                    : "Available items across donor warehouses"}
                </p>
              </div>
              <SupplyInventoryTab
                supplies={supplies}
                onCreateSupply={handleCreateSupply}
                currentRole={currentRole}
                authUser={authUser}
              />
            </div>
          )}

          {activeTab === "SEND" && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-[#172033] tracking-tight">
                  Match &amp; Deliver
                </h1>
                <p className="text-sm text-[#687386] mt-0.5">
                  Approve suggested warehouse matches and track deliveries in one place
                </p>
              </div>
              <MatchAndDeliverTab
                requests={requests}
                supplies={supplies}
                allocations={allocations}
                matchingResult={matchingResult}
                isLoading={isMatchingLoading}
                onRunEngine={handleRunEngine}
                onApproveAllocation={handleApproveAllocation}
                onDispatch={handleDispatch}
                onConfirmDelivery={handleConfirmDelivery}
                onCancelAllocation={handleCancelAllocation}
                currentRole={currentRole}
                authUser={authUser}
              />
            </div>
          )}

          {activeTab === "FULFILMENT" && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-[#172033] tracking-tight">
                  {currentRole === "REQUESTER" ? "My Deliveries" : "Deliveries"}
                </h1>
                <p className="text-sm text-[#687386] mt-0.5">
                  {currentRole === "REQUESTER"
                    ? "Track shipments heading to your shelter and confirm when they arrive"
                    : "See where your donated supplies are being delivered"}
                </p>
              </div>
              <FulfilmentTrackingTab
                allocations={allocations}
                requests={requests}
                supplies={supplies}
                onDispatch={handleDispatch}
                onConfirmDelivery={handleConfirmDelivery}
                onCancelAllocation={handleCancelAllocation}
                currentRole={currentRole}
                authUser={authUser}
              />
            </div>
          )}

          {activeTab === "REPORTS" && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-[#172033] tracking-tight">
                  {currentRole === "ADMIN" ? "Partners & Logs" : "Reports & Admin"}
                </h1>
                <p className="text-sm text-[#687386] mt-0.5">
                  Supply charts, activity history, and organization settings
                </p>
              </div>
              <ReportsAndAdminTab
                requests={requests}
                supplies={supplies}
                allocations={allocations}
                auditLogs={auditLogs}
                currentRole={currentRole}
              />
            </div>
          )}
        </main>

        {/* Plain English How It Works Modal */}
        <HowItWorksModal
          isOpen={isHowItWorksOpen}
          onClose={() => setIsHowItWorksOpen(false)}
          currentRole={currentRole}
          onSelectRole={handleRoleChange}
          onNavigateTab={setActiveTab}
        />

        {/* 3. Notification Drawer */}
        <NotificationDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          notifications={notifications}
          onMarkAllRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
        />

        {/* 4. Elegant Footer */}
        <footer className="border-t border-[#E7EAF0] bg-[#FFFFFF] py-4 px-6 text-center text-xs text-[#687386]">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <span className="font-medium">
              ResQFlow Command &bull; Disaster Resource Allocation SaaS Platform
            </span>
            <span className="text-[11px] text-[#8C9BAE]">
              Cloud Firestore &bull; FastAPI Algorithmic Engine &bull; Humanitarian Technology
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
