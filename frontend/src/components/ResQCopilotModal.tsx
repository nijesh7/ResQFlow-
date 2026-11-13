"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Bot,
  Copy,
  Check,
  X,
  FileText,
  AlertTriangle,
  Send,
  Droplets,
  Package,
  Truck,
  Users,
  Compass,
  CheckCircle2,
  HelpCircle
} from "lucide-react";
import { AidRequest, SupplyOffer, AllocationRecord, ShelterCensus, WeatherTelemetry, UserRole } from "@/types";

interface ResQCopilotModalProps {
  isOpen: boolean;
  onClose: () => void;
  requests: AidRequest[];
  supplies: SupplyOffer[];
  allocations: AllocationRecord[];
  shelters: ShelterCensus[];
  telemetry?: WeatherTelemetry;
  currentRole: UserRole;
}

interface Message {
  id: string;
  sender: "user" | "copilot";
  text: string;
  timestamp: string;
  isSitRep?: boolean;
}

export const ResQCopilotModal: React.FC<ResQCopilotModalProps> = ({
  isOpen,
  onClose,
  requests,
  supplies,
  allocations,
  shelters,
  telemetry,
  currentRole,
}) => {
  const [inputQuery, setInputQuery] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Generate initial greeting message
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "msg-init",
      sender: "copilot",
      text: `Hello Commander. I am **ResQ Copilot**, your real-time tactical crisis assistant. I am continuously monitoring ${requests.length} field aid requests, ${supplies.length} supply depots, and ${shelters.length} evacuation shelters across the active crisis theater.\n\nSelect a tactical directive below or ask any operational query.`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  if (!isOpen) return null;

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Automated SitRep Generator
  const generateSitRep = () => {
    const criticalReqs = requests.filter((r) => r.urgency === "CRITICAL");
    const totalDemandedWater = requests
      .filter((r) => r.item_category.toUpperCase().includes("WATER"))
      .reduce((acc, r) => acc + r.quantity_required, 0);
    const totalAvailWater = supplies
      .filter((s) => s.item_category.toUpperCase().includes("WATER"))
      .reduce((acc, s) => acc + s.available_quantity, 0);
    const totalEvacuees = shelters.reduce((acc, s) => acc + s.currentOccupancy, 0);
    const dispatchedCount = allocations.filter((a) => a.allocation_status === "Dispatched").length;
    const receivedCount = allocations.filter((a) => a.allocation_status === "Received").length;

    const sitRepText = `
══════════════════════════════════════════════════════
  SITUATION REPORT (SITREP) — DISASTER OPERATIONS CELL
  ISSUING AUTHORITY: ResQFlow Tactical Command HQ
  INCIDENT: ${telemetry?.scenarioName || "Coastal Storm Surge & Inundation"}
  DATE/TIME: ${new Date().toUTCString()}
  SECURITY LEVEL: OFFICIAL HUMANITARIAN CO-ORDINATION
══════════════════════════════════════════════════════

1. EXECUTIVE SITUATION OVERVIEW
• Threat Condition: ${telemetry?.waterLevelStatus.toUpperCase() || "CRITICAL CREST"}
• River / Flood Stage: ${telemetry?.riverLevelMeters || "4.85"}m (Danger Crest: ${telemetry?.dangerMarkMeters || "4.20"}m)
• Rainfall Intensity: ${telemetry?.rainfallMmH || "64.5"} mm/hr | Wind Speed: ${telemetry?.windSpeedKmH || "98"} km/h
• Registered Evacuees in Shelters: ${totalEvacuees} persons across ${shelters.length} camps

2. CRITICAL SUPPLY DEFICITS & BOTTLENECKS
• Active Aid Demands: ${requests.length} (${criticalReqs.length} CRITICAL urgency)
• Potable Water Balance: ${totalDemandedWater} L demanded vs ${totalAvailWater} L available in depots
• Deficit Alert: ${totalAvailWater < totalDemandedWater ? `SHORTAGE OF ${totalDemandedWater - totalAvailWater} L` : "Depot stockpile sufficient for next 24 hours"}

3. LOGISTICS & FULFILMENT SUMMARY
• Approved Allocations: ${allocations.length} consignments
• Consignments In-Transit (Dispatched): ${dispatchedCount} convoys
• Confirmed Delivered at Shelters: ${receivedCount} consignments
• Disputed or Stalled Deliveries: ${allocations.filter((a) => a.allocation_status === "Disputed").length}

4. RECOMMENDED IMMEDIATE TACTICAL ACTIONS
1. Fast-track dispatch of depot reserves to St. Jude Relief Shelter and High School Camp.
2. Coordinate with NDRF / Coast Guard for amphibious boat shuttles to submerged zones.
3. Replenish trauma kits and water purification tablets from regional disaster reserves.

Signed: ResQFlow Automated Tactical Decision Engine
══════════════════════════════════════════════════════
`.trim();

    const newMsg: Message = {
      id: `sitrep-${Date.now()}`,
      sender: "copilot",
      text: sitRepText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isSitRep: true,
    };
    setMessages((prev) => [...prev, newMsg]);
  };

  const handleDirective = (type: "SITREP" | "BOTTLENECK" | "SPHERE" | "DRIVER") => {
    if (type === "SITREP") {
      generateSitRep();
    } else if (type === "BOTTLENECK") {
      const criticalReqs = requests.filter((r) => r.urgency === "CRITICAL" && r.status !== "Fulfilled");
      const text = `🚨 **Bottleneck Diagnosis:**\n\n` +
        `There are currently **${criticalReqs.length} unfulfilled critical requests** requiring immediate attention:\n` +
        criticalReqs.map((r, i) => `${i + 1}. **${r.requester_name}**: Needs **${r.quantity_required - (r.quantity_fulfilled || 0)} ${r.unit}** of ${r.item_category} (${r.description}). Needed by: ${r.needed_by ? new Date(r.needed_by).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Urgent"}`).join("\n") +
        `\n\n💡 **Recommendation:** Prioritize approving allocation recommendations for these locations via the Allocation Engine tab.`;

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: "copilot",
          text,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } else if (type === "SPHERE") {
      const totalEvacuees = shelters.reduce((acc, s) => acc + s.currentOccupancy, 0);
      const minDailyWater = totalEvacuees * 3; // 3L/day minimum Sphere standard
      const minDailyKcal = totalEvacuees * 2100;
      const currentWaterStock = shelters.reduce((acc, s) => acc + s.dailySuppliesStock.waterLiters, 0);
      const waterGap = Math.max(0, minDailyWater - currentWaterStock);

      const text = `💧 **Sphere Humanitarian Minimum Standards Evaluation:**\n\n` +
        `• **Target Population**: ${totalEvacuees} evacuees across ${shelters.length} designated shelters.\n` +
        `• **Minimum Daily Potable Water**: **${minDailyWater.toLocaleString()} Liters/day** (Sphere Std: 3.0 L/person/day for drinking & hygiene).\n` +
        `• **Current On-Site Shelter Water**: ${currentWaterStock.toLocaleString()} Liters.\n` +
        `• **Net 24-Hour Deficit**: **${waterGap > 0 ? `${waterGap.toLocaleString()} Liters Shortfall ⚠️` : "Fully Covered ✅"}**\n` +
        `• **Caloric Minimum Demand**: ${(minDailyKcal / 1000000).toFixed(2)} Million kcal/day (${totalEvacuees} × 2,100 kcal).\n\n` +
        `📍 Check the **Shelters & Census** tab to view per-shelter water deficits and trigger automated bulk aid requests!`;

      setMessages((prev) => [
        ...prev,
        {
          id: `sphere-${Date.now()}`,
          sender: "copilot",
          text,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } else if (type === "DRIVER") {
      const activeTransit = allocations.filter((a) => a.allocation_status === "Dispatched");
      const text = `🚚 **Driver Fleet & Convoy Radio Advisory:**\n\n` +
        `Attention all field logistics convoys. Currently **${activeTransit.length} active consignments** are en route:\n` +
        activeTransit.map((a) => `• Consignment #${a.allocation_id}: ${a.approved_quantity} ${a.unit} allocated to Request ${a.request_id}. Authorized escort: ${a.approved_by}`).join("\n") +
        `\n\n⚠️ **Transit Alert:** Outer bypass road near Adyar Basin remains submerged (+0.4m water). All transport vehicles must carry printed Waybills with QR checksum verification for police checkpoint clearance.`;

      setMessages((prev) => [
        ...prev,
        {
          id: `driver-${Date.now()}`,
          sender: "copilot",
          text,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputQuery.trim()) return;

    const userText = inputQuery.trim();
    setInputQuery("");

    // Add user message
    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    // Calculate smart response based on keywords
    let responseText = "";
    const lower = userText.toLowerCase();

    if (lower.includes("sitrep") || lower.includes("report") || lower.includes("summary")) {
      generateSitRep();
      return;
    } else if (lower.includes("water") || lower.includes("drinking")) {
      const waterReqs = requests.filter((r) => r.item_category === "WATER");
      const waterSupplies = supplies.filter((s) => s.item_category === "WATER");
      const avail = waterSupplies.reduce((acc, s) => acc + s.available_quantity, 0);
      const needed = waterReqs.reduce((acc, r) => acc + (r.quantity_required - (r.quantity_fulfilled || 0)), 0);
      responseText = `Potable Water Status: Currently **${needed} Liters** are needed by shelters, against **${avail} Liters** available in depots. ${avail >= needed ? "Supplies are currently sufficient to cover demands." : `There is an unmet deficit of ${needed - avail} Liters.`}`;
    } else if (lower.includes("medicine") || lower.includes("medical") || lower.includes("first aid") || lower.includes("clinic")) {
      const medReqs = requests.filter((r) => r.item_category === "MEDICINE");
      responseText = `Medical Aid Status: ${medReqs.length} medical aid requests submitted. Most urgent: ${medReqs[0]?.requester_name || "Community Clinic"} needing ${medReqs[0]?.quantity_required || 0} ${medReqs[0]?.unit || "kits"} of trauma supplies.`;
    } else if (lower.includes("driver") || lower.includes("truck") || lower.includes("transit") || lower.includes("delivery")) {
      const dispatched = allocations.filter((a) => a.allocation_status === "Dispatched");
      responseText = `Logistics Status: ${dispatched.length} consignments are currently in transit. You can print official Waybills with QR codes from the Deliveries tab.`;
    } else {
      responseText = `Understood. Analyzing telemetry: Current weather condition is **${telemetry?.waterLevelStatus || "Critical Crest"}** with ${telemetry?.rainfallMmH || 64.5} mm/hr precipitation. There are **${requests.length} active aid requests** and **${supplies.length} supply depots**. You can run the AI Matching Engine in the Allocations tab to compute optimal distribution.`;
    }

    const copilotMsg: Message = {
      id: `c-${Date.now()}`,
      sender: "copilot",
      text: responseText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg, copilotMsg]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#172033]/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-[#FFFFFF] rounded-2xl shadow-2xl border border-[#E7EAF0] max-w-3xl w-full h-[620px] flex flex-col text-[#172033] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#E7EAF0] bg-gradient-to-r from-[#172033] to-[#232F48] text-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#F04452] flex items-center justify-center text-white shadow-xs">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm text-white">
                  ResQ Tactical Copilot
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold text-white uppercase tracking-wider">
                  AI Crisis Intelligence
                </span>
              </div>
              <p className="text-[11px] text-white/70">
                Real-time situation reports, bottleneck diagnosis, and Sphere humanitarian calculations
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Directives Bar */}
        <div className="p-2.5 bg-[#F7F8FA] border-b border-[#E7EAF0] flex flex-wrap gap-1.5 text-xs">
          <button
            onClick={() => handleDirective("SITREP")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E7EAF0] hover:border-[#172033] hover:bg-[#F04452]/5 text-[#172033] font-semibold transition-colors cursor-pointer text-[11px]"
          >
            <FileText className="w-3.5 h-3.5 text-[#F04452]" />
            <span>Generate Official SitRep</span>
          </button>
          <button
            onClick={() => handleDirective("BOTTLENECK")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E7EAF0] hover:border-[#172033] hover:bg-[#F04452]/5 text-[#172033] font-semibold transition-colors cursor-pointer text-[11px]"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-[#D97706]" />
            <span>Diagnose Bottlenecks</span>
          </button>
          <button
            onClick={() => handleDirective("SPHERE")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E7EAF0] hover:border-[#172033] hover:bg-[#F04452]/5 text-[#172033] font-semibold transition-colors cursor-pointer text-[11px]"
          >
            <Droplets className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Sphere Standards Check</span>
          </button>
          <button
            onClick={() => handleDirective("DRIVER")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E7EAF0] hover:border-[#172033] hover:bg-[#F04452]/5 text-[#172033] font-semibold transition-colors cursor-pointer text-[11px]"
          >
            <Truck className="w-3.5 h-3.5 text-[#16A34A]" />
            <span>Driver Convoy Orders</span>
          </button>
        </div>

        {/* Chat History Box */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#FBFBFC]">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 ${m.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              {m.sender === "copilot" && (
                <div className="w-7 h-7 rounded-lg bg-[#172033] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4 text-[#F04452]" />
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-2xl p-3.5 text-xs ${
                  m.sender === "user"
                    ? "bg-[#172033] text-white rounded-br-xs"
                    : "bg-white border border-[#E7EAF0] text-[#172033] shadow-xs rounded-bl-xs"
                }`}
              >
                {m.isSitRep ? (
                  <div>
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#E7EAF0]">
                      <span className="font-extrabold text-[10px] uppercase tracking-wider text-[#F04452] flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Official Humanitarian Situation Report
                      </span>
                      <button
                        onClick={() => handleCopy(m.id, m.text)}
                        className="flex items-center gap-1 px-2 py-0.5 rounded border border-[#E7EAF0] bg-[#F7F8FA] hover:bg-white text-[10px] font-semibold cursor-pointer"
                      >
                        {copiedId === m.id ? (
                          <Check className="w-3 h-3 text-[#16A34A]" />
                        ) : (
                          <Copy className="w-3 h-3 text-[#687386]" />
                        )}
                        <span>{copiedId === m.id ? "Copied" : "Copy SitRep"}</span>
                      </button>
                    </div>
                    <pre className="font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-[#172033] bg-[#F7F8FA] p-3 rounded-xl border border-[#E7EAF0] overflow-x-auto">
                      {m.text}
                    </pre>
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap leading-relaxed">{m.text}</div>
                )}
                <div
                  className={`text-[9px] mt-1.5 ${
                    m.sender === "user" ? "text-white/60 text-right" : "text-[#8C9BAE]"
                  }`}
                >
                  {m.timestamp}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={handleSendMessage}
          className="p-3 border-t border-[#E7EAF0] bg-white flex items-center gap-2"
        >
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Ask Copilot (e.g. 'Which shelters need drinking water?', 'Generate SitRep')..."
            className="flex-1 bg-[#F7F8FA] border border-[#E7EAF0] rounded-xl px-3.5 py-2.5 text-xs text-[#172033] focus:outline-none focus:border-[#172033]"
          />
          <button
            type="submit"
            disabled={!inputQuery.trim()}
            className="px-4 py-2.5 rounded-xl bg-[#172033] hover:bg-[#232F48] disabled:opacity-40 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ask Copilot</span>
          </button>
        </form>
      </div>
    </div>
  );
};

