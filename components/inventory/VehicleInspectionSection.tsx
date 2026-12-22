"use client";

import React, { useMemo, useState } from "react";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import type { Vehicle } from "@/types/vehicle";
import Image from "next/image";

interface VehicleInspectionSectionProps {
  vehicle: Partial<Vehicle>;
  dealershipName?: string;
}

const INSPECTION_ROWS = [
  { label: "Under the hood", status: "Passed" },
  { label: "Exterior", status: "Passed" },
  { label: "Interior", status: "Passed" },
  { label: "How it drives", status: "Passed" },
  { label: "How it looks", status: "Passed" },
  { label: "Detailing", status: "Passed" },
  { label: "History", status: "No reported accidents" },
];

const DETAILED_INSPECTION_GROUPS = [
  {
    title: "Engine & Mechanical",
    points: [
      "Engine oil, filter & fluid levels",
      "Cooling system, belts & hoses",
      "Battery load test & charging system",
      "Transmission & drivetrain operation",
    ],
  },
  {
    title: "Brakes, Steering & Suspension",
    points: [
      "Brake pads, rotors & calipers",
      "Tire tread depth & even wear",
      "Steering alignment & suspension bushings",
      "ABS & stability control diagnostics",
    ],
  },
  {
    title: "Exterior, Glass & Lighting",
    points: [
      "Body panels, paint finish & frame",
      "Windshield, mirrors & wiper blades",
      "Headlights, taillights & signals",
      "Doors, latches & trunk seals",
    ],
  },
  {
    title: "Interior, Safety & Road Test",
    points: [
      "Airbags, seatbelts & warning lights",
      "Climate control & infotainment",
      "Road test acceleration & braking",
      "Full interior & exterior detailing",
    ],
  },
];

/**
 * Extracts the "Vehicle History Report" URL from `vehicle.files`.
 * Supports semicolon-separated `"Label   https://..."` strings as well as arrays/objects.
 */
export function extractVehicleHistoryReportUrl(files: unknown): string | null {
  if (!files) return null;

  const extractFromString = (raw: string): string | null => {
    const segments = raw
      .split(/[;\r\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const segment of segments) {
      if (/vehicle\s*history\s*report/i.test(segment)) {
        const match = segment.match(/https?:\/\/[^\s;]+/i);
        if (match) return match[0];
      }
    }

    // Fallback: match a CARFAX VHR URL directly if label formatting varies
    const vhrMatch = raw.match(/https?:\/\/vhr\.carfax\.[^\s;]+/i);
    return vhrMatch ? vhrMatch[0] : null;
  };

  if (typeof files === "string") {
    const trimmed = files.trim();
    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      try {
        return extractVehicleHistoryReportUrl(JSON.parse(trimmed));
      } catch {
        // Fall through to string parser
      }
    }
    return extractFromString(trimmed);
  }

  if (Array.isArray(files)) {
    for (const item of files) {
      if (typeof item === "string") {
        const found = extractFromString(item);
        if (found) return found;
      } else if (item && typeof item === "object") {
        const record = item as Record<string, unknown>;
        const label = String(
          record.name ?? record.label ?? record.title ?? record.type ?? ""
        );
        const url = String(
          record.url ?? record.link ?? record.href ?? record.value ?? ""
        );
        if (/vehicle\s*history\s*report/i.test(label) && /^https?:\/\//i.test(url)) {
          return url;
        }
      }
    }
  }

  return null;
}

export default function VehicleInspectionSection({
  vehicle,
  dealershipName = "Cardora",
}: VehicleInspectionSectionProps) {
  const [showDetails, setShowDetails] = useState(false);

  const reportUrl = useMemo(
    () => extractVehicleHistoryReportUrl(vehicle?.files),
    [vehicle?.files]
  );

  return (
    <section
      aria-labelledby="inspection-section-heading"
      className="w-full mt-10 lg:mt-12"
    >
      {/* Top Centered Header */}
      <div className="text-start mx-auto mb-6">
        <h2
          id="inspection-section-heading"
          className="text-[22px] md:text-[26px] font-bold text-[#0f172a] tracking-tight"
        >
          150-Point Inspection
        </h2>
        <p className="mt-2 text-[13px] md:text-[14px] text-[#64748b] leading-relaxed">
          This vehicle has been carefully inspected and reconditioned to ensure
          it meets our high safety and performance standards.
        </p>
      </div>

      {/* Stacked Cards */}
      <div className="flex flex-col gap-3.5 w-full">
        {/* Card 1: Certified Banner */}
        <div className="flex items-center gap-4 border border-gray-200 rounded-xl bg-white px-5 py-4">
          <div className="w-11 h-11 rounded-full bg-brand/20 flex items-center justify-center shrink-0">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-5 h-5 text-brand"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.6" />
              <path
                d="M7.5 13.5 9 10a1.5 1.5 0 0 1 1.4-.9h3.2a1.5 1.5 0 0 1 1.4.9l1.5 3.5v2.2h-1.3v-.9H8.8v.9H7.5v-2.2Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <path
                d="M10.2 7.2 12 5.8l1.8 1.4"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <h3 className="text-[15px] font-bold text-[#0f172a] leading-snug">
              {dealershipName} Certified
            </h3>
            <p className="text-[13px] text-[#64748b] mt-0.5">
              This vehicle passed our 150-point inspection.
            </p>
          </div>
        </div>

        {/* Card 2: Inspection Checklist */}
        <div className="border border-gray-200 rounded-xl bg-white px-5 py-4">
          <ul className="space-y-3">
            {INSPECTION_ROWS.map((row) => (
              <li
                key={row.label}
                className="flex items-center justify-between gap-4 text-[13.5px]"
              >
                <span className="text-[#475569]">{row.label}</span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#0f172a]">
                  <Check className="w-4 h-4 text-[#16a34a] shrink-0" strokeWidth={2.4} />
                  {row.status}
                </span>
              </li>
            ))}
          </ul>


          {showDetails && (
            <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {DETAILED_INSPECTION_GROUPS.map((group) => (
                <div
                  key={group.title}
                  className="rounded-lg bg-slate-50/80 border border-gray-100 p-3.5"
                >
                  <h4 className="text-[13px] font-semibold text-[#0f172a] mb-2">
                    {group.title}
                  </h4>
                  <ul className="space-y-1.5">
                    {group.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-[12.5px] text-[#475569]"
                      >
                        <Check
                          className="w-3.5 h-3.5 text-[#16a34a] mt-0.5 shrink-0"
                          strokeWidth={2.4}
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

           <button
          type="button"
          onClick={() => setShowDetails((prev) => !prev)}
          className="flex items-center justify-center gap-2 pt-3 text-[13px] border-t border-gray-200 font-semibold text-brand hover:underline mt-1.5"
        >
         View complete 150-point inspection
          {showDetails ? (
            <ChevronUp className="w-4 h-4" strokeWidth={2.4} />
          ) : (
            <ChevronDown className="w-4 h-4" strokeWidth={2.4} />
          )}
        </button>
        </div>

        {/* Card 3: CARFAX Vehicle History Report */}
        {reportUrl && (
          <div className="flex items-center justify-between gap-4 border border-gray-200 rounded-xl bg-white px-5 py-4">
            <Image src="https://cdn.carfax.ca/vehicle-history/images/1.0.0/carfax-canada.svg" alt="CARFAX" className="w-36 h-auto" width={64} height={24} />
            <a
              href={reportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand hover:underline"
            >
              <span>View Report</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-3.5 h-3.5"
                aria-hidden="true"
              >
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
