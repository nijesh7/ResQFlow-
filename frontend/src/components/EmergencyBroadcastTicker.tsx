"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Megaphone,
  Volume2,
  VolumeX,
  X,
  Plus,
  Radio,
  CheckCircle,
  Clock,
  ShieldAlert,
  ChevronRight
} from "lucide-react";
import { EmergencyBroadcast, UserRole, AuthUser } from "@/types";

interface EmergencyBroadcastTickerProps {
  broadcasts: EmergencyBroadcast[];
  onAddBroadcast: (broadcast: Omit<EmergencyBroadcast, "id" | "timestamp" | "isActive">) => void;
  onDismissBroadcast: (id: string) => void;
  currentRole: UserRole;
  authUser?: AuthUser | null;
}

export const EmergencyBroadcastTicker: React.FC<EmergencyBroadcastTickerProps> = ({
  broadcasts,
  onAddBroadcast,
  onDismissBroadcast,
  currentRole,
  authUser,
}) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // New broadcast form state
  const [title, setTitle] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [urgency, setUrgency] = useState<"CRITICAL" | "WARNING" | "INFO">("CRITICAL");
  const [sector, setSector] = useState<string>("All Sectors");

  const activeBroadcasts = broadcasts.filter((b) => b.isActive);
  const canBroadcast = currentRole === "COORDINATOR" || currentRole === "ADMIN";

  // Web Audio API emergency chime (100% offline, synthesizes clean 2-tone frequency alert)
  const playAlertChime = (type: "CRITICAL" | "WARNING" | "INFO" = "CRITICAL") => {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      const freq = type === "CRITICAL" ? 880 : type === "WARNING" ? 660 : 520;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + 0.15);

      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) {
      console.warn("Audio chime prevented or unsupported", e);
    }
  };

  const handleNext = () => {
    if (activeBroadcasts.length > 0) {
      setCurrentIndex((prev) => (prev + 1) % activeBroadcasts.length);
    }
  };

  const handlePrev = () => {
    if (activeBroadcasts.length > 0) {
      setCurrentIndex((prev) => (prev - 1 + activeBroadcasts.length) % activeBroadcasts.length);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    onAddBroadcast({
      title: title.trim(),
      message: message.trim(),
      urgency,
      sector: sector.trim() || "All Sectors",
      issuedBy: authUser?.displayName ? `${authUser.displayName} (${currentRole})` : `Disaster Operations (${currentRole})`,
    });

    playAlertChime(urgency);
    setTitle("");
    setMessage("");
    setIsModalOpen(false);
  };

  const applyTemplate = (tpl: { title: string; message: string; urgency: "CRITICAL" | "WARNING" | "INFO"; sector: string }) => {
    setTitle(tpl.title);
    setMessage(tpl.message);
    setUrgency(tpl.urgency);
    setSector(tpl.sector);
  };

  const currentItem = activeBroadcasts[currentIndex % Math.max(1, activeBroadcasts.length)];

  if (activeBroadcasts.length === 0 && !canBroadcast) {
    return null;
  }

  return (
    <>
      <div className="relative z-20 w-full bg-gradient-to-r from-[#172033] via-[#232F48] to-[#172033] text-white border-b border-[#2D3A54] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-3 text-xs">
          {/* Left badge */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F04452] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#F04452]"></span>
            </span>
            <div className="flex items-center gap-1.5 font-bold tracking-wider uppercase text-[10px] text-[#FCA5A5] bg-[#F04452]/20 px-2 py-0.5 rounded-md border border-[#F04452]/40">
              <Radio className="w-3 h-3 text-[#F87171] animate-pulse" />
              <span>SOS Emergency Broadcast</span>
            </div>
          </div>

          {/* Center message ticker */}
          <div className="flex-1 min-w-0 flex items-center gap-3 overflow-hidden">
            {currentItem ? (
              <div className="flex items-center gap-2 truncate">
                <span
                  className={`px-1.5 py-0.2 rounded text-[10px] font-extrabold uppercase shrink-0 ${
                    currentItem.urgency === "CRITICAL"
                      ? "bg-[#DC2626] text-white"
                      : currentItem.urgency === "WARNING"
                      ? "bg-[#D97706] text-white"
                      : "bg-[#2563EB] text-white"
                  }`}
                >
                  {currentItem.urgency}
                </span>
                <span className="font-semibold text-white/95 truncate">
                  {currentItem.title}:
                </span>
                <span className="text-white/80 hidden sm:inline truncate">
                  {currentItem.message}
                </span>
                <span className="text-[10px] text-white/50 shrink-0 hidden md:inline">
                  [{currentItem.sector} &bull; {new Date(currentItem.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}]
                </span>
              </div>
            ) : (
              <span className="text-white/60 italic text-[11px]">
                All sectors normal. No active critical broadcast advisories.
              </span>
            )}
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2 shrink-0">
            {activeBroadcasts.length > 1 && (
              <div className="flex items-center gap-1 text-[11px] text-white/70">
                <button
                  onClick={handlePrev}
                  className="px-1.5 py-0.5 hover:bg-white/10 rounded cursor-pointer transition-colors"
                  title="Previous Alert"
                >
                  &larr;
                </button>
                <span className="font-mono text-[10px]">
                  {currentIndex + 1}/{activeBroadcasts.length}
                </span>
                <button
                  onClick={handleNext}
                  className="px-1.5 py-0.5 hover:bg-white/10 rounded cursor-pointer transition-colors"
                  title="Next Alert"
                >
                  &rarr;
                </button>
              </div>
            )}

            <button
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) playAlertChime("INFO");
              }}
              className="p-1 rounded text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title={soundEnabled ? "Mute Emergency Chime" : "Enable Emergency Chime"}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[#34D399]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-white/40" />
              )}
            </button>

            {canBroadcast && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F04452] hover:bg-[#E02E3D] text-white font-semibold text-[11px] shadow-xs cursor-pointer transition-colors"
              >
                <Megaphone className="w-3 h-3" />
                <span className="hidden sm:inline">Issue Broadcast</span>
              </button>
            )}

            {currentItem && (
              <button
                onClick={() => onDismissBroadcast(currentItem.id)}
                className="p-1 rounded text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                title="Acknowledge & Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Broadcast Creation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#172033]/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-[#FFFFFF] rounded-2xl shadow-2xl border border-[#E7EAF0] max-w-xl w-full p-6 text-[#172033] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7EAF0]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#FEF2F2] border border-[#FEE2E2] flex items-center justify-center text-[#F04452]">
                  <Megaphone className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-[#172033]">
                    Emergency Operations Broadcast Center
                  </h3>
                  <p className="text-xs text-[#687386]">
                    Broadcast tactical alerts immediately to all shelters, depots, and field teams.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-[#8C9BAE] hover:text-[#172033] hover:bg-[#F7F8FA]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Templates */}
            <div>
              <label className="block text-[11px] font-bold text-[#687386] uppercase mb-1.5">
                Rapid Disaster Templates
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    applyTemplate({
                      title: "Water Contamination Flash Notice",
                      message: "Groundwater contaminated in flood sector. Use sealed depot bottles only.",
                      urgency: "CRITICAL",
                      sector: "Sector 2 Lowlands",
                    })
                  }
                  className="text-left p-2 rounded-lg border border-[#E7EAF0] hover:border-[#F04452] hover:bg-[#FEF2F2]/40 text-xs transition-colors"
                >
                  <div className="font-semibold text-[#172033]">💧 Water Contamination</div>
                  <div className="text-[10px] text-[#687386]">Advise drinking bottled supply only</div>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    applyTemplate({
                      title: "Convoy Diversion: Main Bridge Inundated",
                      message: "NH-16 bridge water level +1.2m. Reroute heavy supply trucks via Western Bypass.",
                      urgency: "CRITICAL",
                      sector: "Transit Highway Corridor",
                    })
                  }
                  className="text-left p-2 rounded-lg border border-[#E7EAF0] hover:border-[#F04452] hover:bg-[#FEF2F2]/40 text-xs transition-colors"
                >
                  <div className="font-semibold text-[#172033]">🚛 Logistics Reroute</div>
                  <div className="text-[10px] text-[#687386]">Divert delivery trucks to bypass</div>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    applyTemplate({
                      title: "Urgent O-Negative Blood Appeal",
                      message: "Hospital surgical unit treating 14 flood trauma patients urgently requests 20 blood units.",
                      urgency: "CRITICAL",
                      sector: "Metro Trauma Center",
                    })
                  }
                  className="text-left p-2 rounded-lg border border-[#E7EAF0] hover:border-[#F04452] hover:bg-[#FEF2F2]/40 text-xs transition-colors"
                >
                  <div className="font-semibold text-[#172033]">🩸 Blood / Plasma Appeal</div>
                  <div className="text-[10px] text-[#687386]">Emergency surgical requirement</div>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    applyTemplate({
                      title: "Severe Rain Spike: Next 2 Hours",
                      message: "Meteorological radar predicts 45mm/hr torrential band across coastal settlements.",
                      urgency: "WARNING",
                      sector: "All Coastal Shelters",
                    })
                  }
                  className="text-left p-2 rounded-lg border border-[#E7EAF0] hover:border-[#F04452] hover:bg-[#FEF2F2]/40 text-xs transition-colors"
                >
                  <div className="font-semibold text-[#172033]">⛈️ Torrential Band Alert</div>
                  <div className="text-[10px] text-[#687386]">Advise evacuees remain sheltered</div>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    Urgency Tier
                  </label>
                  <select
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value as any)}
                    className="w-full bg-[#F7F8FA] border border-[#E7EAF0] rounded-xl p-2.5 text-xs font-bold text-[#172033] focus:outline-none"
                  >
                    <option value="CRITICAL">🔴 CRITICAL (Immediate Life Threat)</option>
                    <option value="WARNING">🟠 WARNING (Operational Hazard)</option>
                    <option value="INFO">🔵 INFO (Status Advisory)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    Affected Sector / Zone
                  </label>
                  <input
                    type="text"
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    placeholder="e.g. Sector 4, River Corridor"
                    className="w-full bg-[#F7F8FA] border border-[#E7EAF0] rounded-xl p-2.5 text-xs text-[#172033] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172033] mb-1">
                  Broadcast Headline
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Flash Flood Surge at Sector 4 Basin"
                  className="w-full bg-[#F7F8FA] border border-[#E7EAF0] rounded-xl p-2.5 text-xs text-[#172033] font-semibold focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172033] mb-1">
                  Tactical Guidance & Instruction
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Clear, actionable instructions for shelters, drivers, and relief volunteers..."
                  className="w-full bg-[#F7F8FA] border border-[#E7EAF0] rounded-xl p-2.5 text-xs text-[#172033] focus:outline-none"
                  required
                />
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-[#E7EAF0]">
                <button
                  type="button"
                  onClick={() => playAlertChime(urgency)}
                  className="text-xs text-[#687386] hover:text-[#172033] flex items-center gap-1 font-medium cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Test Chime</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-3.5 py-2 rounded-xl text-xs text-[#687386] hover:bg-[#F7F8FA] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#F04452] hover:bg-[#E02E3D] text-white text-xs font-semibold shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    <Megaphone className="w-3.5 h-3.5" />
                    <span>Broadcast Now</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

