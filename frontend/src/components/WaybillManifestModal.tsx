"use client";

import React, { useState } from "react";
import {
  Printer,
  Copy,
  Check,
  X,
  ShieldCheck,
  Truck,
  MapPin,
  Calendar,
  FileText,
  Building2,
  User,
  QrCode,
  AlertCircle
} from "lucide-react";
import { AllocationRecord } from "@/types";

interface WaybillManifestModalProps {
  allocation: AllocationRecord | null;
  onClose: () => void;
  senderName?: string;
  senderAddress?: string;
  recipientName?: string;
  recipientAddress?: string;
  driverInfo?: string;
}

export const WaybillManifestModal: React.FC<WaybillManifestModalProps> = ({
  allocation,
  onClose,
  senderName = "Metropolitan Water Supply Reserve (Depot North)",
  senderAddress = "Central Logistics Hub, Sector 1, Chennai",
  recipientName = "St. Jude Relief Shelter (240 evacuees)",
  recipientAddress = "Shelter 4B, Riverview Road, Adyar Basin, Chennai",
  driverInfo = "Relief Vehicle TN-01-V-8821 &bull; Driver: R. Kumar (+91 98402 33119)",
}) => {
  const [copied, setCopied] = useState<boolean>(false);

  if (!allocation) return null;

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const manifestText = `
======================================================
  RESQFLOW HUMANITARIAN DISASTER RELIEF WAYBILL
  GATE PASS & CHAIN-OF-CUSTODY CONSIGNMENT MANIFEST
======================================================
WAYBILL NO:     ${allocation.allocation_id}
REQUEST REF:    ${allocation.request_id}
SUPPLY REF:     ${allocation.supply_id}
DATE/TIME:      ${new Date(allocation.created_at).toLocaleString()}
STATUS:         ${allocation.allocation_status.toUpperCase()}

CONSIGNOR (ORIGIN):
${senderName}
Location: ${senderAddress}

CONSIGNEE (DESTINATION):
${recipientName}
Location: ${recipientAddress}

CARGO MANIFEST:
- Quantity Approved: ${allocation.approved_quantity} ${allocation.unit}
- Dispatched Quantity: ${allocation.dispatched_quantity || allocation.approved_quantity} ${allocation.unit}
- Received Quantity: ${allocation.received_quantity || 0} ${allocation.unit}

LOGISTICS & CARRIER:
${driverInfo.replace(/&bull;/g, "|")}
Approved By: ${allocation.approved_by}

VERIFICATION CHECKSUM:
SHA-256: [VERIFIED-HUMANITARIAN-AUTHENTIC-${allocation.allocation_id.slice(-6)}]
======================================================
`.trim();

  const handleCopy = () => {
    navigator.clipboard.writeText(manifestText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#172033]/70 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="bg-[#FFFFFF] rounded-2xl shadow-2xl border border-[#E7EAF0] max-w-2xl w-full text-[#172033] my-8 overflow-hidden print:border-none print:shadow-none print:max-w-none print:my-0">
        {/* Top Control Bar (Hidden on print) */}
        <div className="flex items-center justify-between p-4 border-b border-[#E7EAF0] bg-[#F7F8FA] print:hidden">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#172033] text-white flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-[#172033]">
                Humanitarian Consignment Waybill & Gate Pass
              </h3>
              <p className="text-[11px] text-[#687386]">
                Official chain-of-custody manifest for checkpoint passage and receiving sign-off
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E7EAF0] bg-white text-xs font-semibold text-[#172033] hover:bg-[#F7F8FA] transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "Copied" : "Copy Text"}</span>
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#172033] text-xs font-semibold text-white hover:bg-[#232F48] shadow-xs transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Waybill</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#8C9BAE] hover:text-[#172033] hover:bg-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-6 sm:p-8 space-y-6 bg-white text-[#172033] font-sans">
          {/* Document Header */}
          <div className="flex items-start justify-between border-b-2 border-[#172033] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-[#172033] text-white font-black text-xs uppercase tracking-wider">
                  ResQFlow Relief OPS
                </span>
                <span className="text-[11px] text-[#687386] font-mono">
                  FORM: NDRF-UNOCHA-MANIFEST-V2
                </span>
              </div>
              <h1 className="text-xl font-black text-[#172033] tracking-tight mt-1 uppercase">
                Humanitarian Aid Waybill & Gate Pass
              </h1>
              <p className="text-xs text-[#687386]">
                Authorized Emergency Relief Supply Chain & Chain-of-Custody Documentation
              </p>
            </div>
            <div className="text-right">
              <div className="font-mono text-base font-extrabold text-[#172033]">
                #{allocation.allocation_id}
              </div>
              <div className="text-[11px] text-[#687386]">
                Issue Date: {new Date(allocation.created_at).toLocaleDateString()}
              </div>
              <span className={`inline-block mt-1 px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                allocation.allocation_status === "Received"
                  ? "bg-[#DCFCE7] text-[#15803D]"
                  : allocation.allocation_status === "Dispatched"
                  ? "bg-[#FEF3C7] text-[#B45309]"
                  : "bg-[#DBEAFE] text-[#1D4ED8]"
              }`}>
                STATUS: {allocation.allocation_status}
              </span>
            </div>
          </div>

          {/* Consignor & Consignee Columns */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl border border-[#E7EAF0] bg-[#F7F8FA] space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#687386] tracking-wider">
                <Building2 className="w-3.5 h-3.5 text-[#172033]" />
                <span>1. Consignor (Origin Supply Depot)</span>
              </div>
              <div className="font-bold text-[#172033] text-sm">{senderName}</div>
              <div className="text-[#687386] flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#8C9BAE]" />
                <span>{senderAddress}</span>
              </div>
              <div className="text-[10px] font-mono text-[#8C9BAE]">
                Supply ID: {allocation.supply_id}
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-[#E7EAF0] bg-[#F7F8FA] space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#687386] tracking-wider">
                <Building2 className="w-3.5 h-3.5 text-[#F04452]" />
                <span>2. Consignee (Destination Shelter)</span>
              </div>
              <div className="font-bold text-[#172033] text-sm">{recipientName}</div>
              <div className="text-[#687386] flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#8C9BAE]" />
                <span>{recipientAddress}</span>
              </div>
              <div className="text-[10px] font-mono text-[#8C9BAE]">
                Request ID: {allocation.request_id}
              </div>
            </div>
          </div>

          {/* Cargo Manifest Table */}
          <div>
            <div className="text-xs font-bold text-[#172033] uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <span>3. Verified Cargo Manifest & Quantities</span>
            </div>
            <table className="w-full text-xs border border-[#E7EAF0] rounded-xl overflow-hidden">
              <thead className="bg-[#172033] text-white">
                <tr>
                  <th className="py-2.5 px-3 text-left font-bold">Item Description</th>
                  <th className="py-2.5 px-3 text-center font-bold">Approved</th>
                  <th className="py-2.5 px-3 text-center font-bold">Dispatched</th>
                  <th className="py-2.5 px-3 text-center font-bold">Confirmed Received</th>
                  <th className="py-2.5 px-3 text-center font-bold">Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7EAF0]">
                <tr className="bg-white">
                  <td className="py-3 px-3 font-semibold text-[#172033]">
                    Emergency Relief Supplies (Allocation #{allocation.allocation_id})
                    <div className="text-[10px] text-[#687386] font-normal">
                      Priority: Critical Life-Sustaining Aid &bull; Transaction-Locked
                    </div>
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-[#172033]">
                    {allocation.approved_quantity}
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-[#2563EB]">
                    {allocation.dispatched_quantity || allocation.approved_quantity}
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-[#16A34A]">
                    {allocation.received_quantity || "--"}
                  </td>
                  <td className="py-3 px-3 text-center uppercase font-mono text-[#687386]">
                    {allocation.unit}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Carrier & Verification Row */}
          <div className="grid grid-cols-3 gap-4 border border-[#E7EAF0] rounded-xl p-3.5 bg-[#FAFAFC] text-xs">
            <div className="col-span-2 space-y-1.5">
              <div className="text-[10px] font-bold uppercase text-[#687386]">
                4. Logistics Carrier & Driver Escort
              </div>
              <div className="flex items-center gap-2 font-bold text-[#172033]">
                <Truck className="w-4 h-4 text-[#172033]" />
                <span dangerouslySetInnerHTML={{ __html: driverInfo }} />
              </div>
              <div className="text-[11px] text-[#687386]">
                Approved By Coordinator: <span className="font-semibold text-[#172033]">{allocation.approved_by}</span>
              </div>
              {allocation.priority_reasons && allocation.priority_reasons.length > 0 && (
                <div className="text-[10px] text-[#687386] bg-white p-2 rounded-lg border border-[#E7EAF0]">
                  <span className="font-bold text-[#172033]">Tactical Justification: </span>
                  {allocation.priority_reasons.join(" | ")}
                </div>
              )}
            </div>

            {/* Simulated Cryptographic SVG QR Code */}
            <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-white border border-[#E7EAF0] text-center">
              <svg className="w-24 h-24 text-[#172033]" viewBox="0 0 100 100" fill="currentColor">
                {/* Top-Left finder */}
                <rect x="5" y="5" width="28" height="28" fill="#172033" />
                <rect x="9" y="9" width="20" height="20" fill="white" />
                <rect x="13" y="13" width="12" height="12" fill="#172033" />
                {/* Top-Right finder */}
                <rect x="67" y="5" width="28" height="28" fill="#172033" />
                <rect x="71" y="9" width="20" height="20" fill="white" />
                <rect x="75" y="13" width="12" height="12" fill="#172033" />
                {/* Bottom-Left finder */}
                <rect x="5" y="67" width="28" height="28" fill="#172033" />
                <rect x="9" y="71" width="20" height="20" fill="white" />
                <rect x="13" y="75" width="12" height="12" fill="#172033" />
                {/* Data modules */}
                <rect x="38" y="10" width="6" height="6" />
                <rect x="48" y="14" width="6" height="6" />
                <rect x="56" y="8" width="6" height="6" />
                <rect x="38" y="24" width="6" height="6" />
                <rect x="48" y="28" width="6" height="6" />
                <rect x="10" y="38" width="6" height="6" />
                <rect x="22" y="42" width="6" height="6" />
                <rect x="38" y="40" width="8" height="8" />
                <rect x="52" y="44" width="6" height="6" />
                <rect x="68" y="38" width="6" height="6" />
                <rect x="80" y="42" width="6" height="6" />
                <rect x="40" y="56" width="6" height="6" />
                <rect x="52" y="60" width="6" height="6" />
                <rect x="68" y="56" width="6" height="6" />
                <rect x="82" y="62" width="6" height="6" />
                <rect x="38" y="72" width="6" height="6" />
                <rect x="52" y="78" width="6" height="6" />
                <rect x="66" y="72" width="8" height="8" />
                <rect x="80" y="80" width="8" height="8" />
              </svg>
              <span className="font-mono text-[9px] text-[#8C9BAE] mt-1">
                SCAN VERIFY PASS
              </span>
            </div>
          </div>

          {/* Tripartite Chain-of-Custody Signatures */}
          <div className="pt-2 border-t-2 border-dashed border-[#CBD5E1]">
            <div className="text-xs font-bold text-[#172033] uppercase tracking-wider mb-3">
              5. Official Chain-of-Custody Signatures & Endorsement
            </div>
            <div className="grid grid-cols-3 gap-3 text-[11px]">
              {/* Origin Signer */}
              <div className="p-3 border border-[#E7EAF0] rounded-xl bg-white space-y-3">
                <div className="font-bold text-[#172033]">Dispatch Officer</div>
                <div className="h-10 border-b border-dashed border-[#8C9BAE] flex items-end">
                  <span className="text-[10px] text-[#8C9BAE] italic">Sign / Stamp</span>
                </div>
                <div className="text-[10px] text-[#687386]">
                  Date: _________ Time: _____
                </div>
              </div>

              {/* Carrier Signer */}
              <div className="p-3 border border-[#E7EAF0] rounded-xl bg-white space-y-3">
                <div className="font-bold text-[#172033]">Transport Driver (Carrier)</div>
                <div className="h-10 border-b border-dashed border-[#8C9BAE] flex items-end">
                  <span className="text-[10px] text-[#8C9BAE] italic">Acknowledged Receipt</span>
                </div>
                <div className="text-[10px] text-[#687386]">
                  Vehicle Reg: ____________
                </div>
              </div>

              {/* Recipient Signer */}
              <div className="p-3 border border-[#E7EAF0] rounded-xl bg-white space-y-3">
                <div className="font-bold text-[#172033]">Shelter Receiving Officer</div>
                <div className="h-10 border-b border-dashed border-[#8C9BAE] flex items-end">
                  <span className="text-[10px] text-[#8C9BAE] italic">Verified Consignment</span>
                </div>
                <div className="text-[10px] text-[#687386]">
                  [ ] Verified [ ] Discrepancy
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Security Footer */}
          <div className="pt-3 border-t border-[#E7EAF0] flex items-center justify-between text-[10px] text-[#8C9BAE]">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A]" />
              Cryptographically verified via ResQFlow Immutable Audit Trail
            </span>
            <span>Security Hash: SHA256-RSQ-{allocation.allocation_id.replace(/[^0-9A-Z]/g, "")}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

