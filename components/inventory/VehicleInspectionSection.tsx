"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, ChevronUp, X } from "lucide-react";
import Image from "next/image";
import type { Vehicle } from "@/types/vehicle";
import { INSPECTION_150_CATEGORIES } from "./inspection150Points";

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
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({
    "vin-history": true,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isDrawerOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDrawerOpen]);

  const reportUrl = useMemo(
    () => extractVehicleHistoryReportUrl(vehicle?.files),
    [vehicle?.files]
  );

  const toggleCategory = (id: string) => {
    setOpenCategories((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const vehicleName = [vehicle?.year, vehicle?.make, vehicle?.model, vehicle?.trim]
    .filter(Boolean)
    .join(" ");

  const vinNumber = vehicle?.vin ? String(vehicle.vin) : "";
  const stockNumber = vehicle?.stock_no ? String(vehicle.stock_no) : "";

  return (
    <section
      aria-labelledby="inspection-section-heading"
      className="w-full mt-10 lg:mt-12 font-sans"
    >
      {/* Top Centered Header */}
      <div className="text-start mx-auto mb-6">
        <h2
          id="inspection-section-heading"
          className="text-[22px] font-semibold text-black"
        >
          150-Point Inspection
        </h2>
        <p className="mt-2 text-[14px] font-normal text-[#64748b] leading-relaxed">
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
            <h3 className="text-[16px] font-semibold text-[#0f172a] leading-snug">
              {dealershipName} Certified
            </h3>
            <p className="text-[14px] font-normal text-[#64748b] mt-0.5">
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
                className="flex items-center justify-between gap-4 text-[14px] font-normal"
              >
                <span className="text-[#475569] text-[14px]">{row.label}</span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#0f172a]">
                  <Check className="w-4 h-4 text-[#16a34a] shrink-0" strokeWidth={2.4} />
                  {row.status}
                </span>
              </li>
            ))}
          </ul>

          <div className="border-t border-gray-200 my-4" />

          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand hover:underline cursor-pointer"
          >
            <span>View complete 150-point inspection</span>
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
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand hover:underline"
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

      {/* Right Side Drawer for Complete 150-Point Inspection */}
      {isDrawerOpen &&
        mounted &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[10000] flex justify-end">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/50 transition-opacity"
              onClick={() => setIsDrawerOpen(false)}
              aria-hidden="true"
            />

            {/* Drawer Panel */}
            <aside
              role="dialog"
              aria-modal="true"
              aria-labelledby="inspection-drawer-title"
              className="relative z-10 w-full max-w-[560px] h-full bg-white shadow-2xl flex flex-col overflow-hidden font-sans"
            >
              {/* Top Close Bar */}
              <div className="flex justify-end px-5 pt-4 pb-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  aria-label="Close 150-point inspection checklist"
                  className="p-1.5 rounded-full text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto px-6 pb-10">
                {/* Brand & Title */}
                <div className="flex items-start mb-3">
                 <Image src={"/cardora-logo.png"} alt="cardora" width={200} height={200} className="-ml-7"/>
                </div>

                <h2
                  id="inspection-drawer-title"
                  className="text-[22px] font-semibold text-[#0f172a] tracking-tight"
                >
                  150-point inspection checklist
                </h2>

                {/* Vehicle Metadata + Print Report */}
                <div className="mt-5 mb-6 flex items-start justify-between gap-4 text-[14px] font-normal text-[#334155]">
                  <div className="space-y-1">
                    {vehicleName && (
                      <p className="font-semibold text-[#0f172a] text-[16px]">
                        {vehicleName}
                      </p>
                    )}
                    {vinNumber && (
                      <p>
                        <span className="font-semibold text-[#0f172a]">VIN</span>{" "}
                        {vinNumber}
                      </p>
                    )}
                    {stockNumber && (
                      <p>
                        <span className="font-semibold text-[#0f172a]">Stock #</span>{" "}
                        {stockNumber}
                      </p>
                    )}
                    <p>
                      <span className="font-semibold text-[#0f172a]">Status</span>{" "}
                      Passed all 150 points
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="text-[14px] font-semibold text-brand hover:underline shrink-0 cursor-pointer"
                  >
                    Print Report
                  </button>
                </div>

                {/* Accordion Categories */}
                <div className="space-y-3">
                  {INSPECTION_150_CATEGORIES.map((category) => {
                    const isOpen = !!openCategories[category.id];
                    return (
                      <div
                        key={category.id}
                        className="border border-gray-200 rounded-lg overflow-hidden bg-white"
                      >
                        <button
                          type="button"
                          onClick={() => toggleCategory(category.id)}
                          aria-expanded={isOpen}
                          className="w-full flex items-center justify-between px-4 py-3.5 text-left bg-white hover:bg-gray-50 transition-colors cursor-pointer"
                        >
                          <span className="text-[16px] font-semibold text-[#0f172a]">
                            {category.title}
                          </span>
                          {isOpen ? (
                            <ChevronUp className="w-5 h-5 text-[#0f172a] shrink-0" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-[#0f172a] shrink-0" />
                          )}
                        </button>

                        {isOpen && (
                          <div className="border-t border-gray-200 overflow-x-auto">
                            <table className="w-full text-left border-collapse text-[14px]">
                              <thead>
                                <tr className="border-b border-gray-200 text-[#0f172a] font-semibold">
                                  <th className="py-2.5 pl-4 pr-2 w-10" />
                                  <th className="py-2.5 px-2">Item</th>
                                  <th className="py-2.5 px-3 text-center whitespace-nowrap">
                                    Fixed or replaced
                                  </th>
                                  <th className="py-2.5 px-4 text-center whitespace-nowrap">
                                    Passed
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-200">
                                {category.points.map((pt) => (
                                  <tr key={pt.number} className="bg-white">
                                    <td className="py-3 pl-4 pr-2 text-[#475569] font-medium align-middle">
                                      {pt.number}
                                    </td>
                                    <td className="py-3 px-2 text-[#334155] align-middle">
                                      {pt.item}
                                    </td>
                                    <td className="py-3 px-3 text-center align-middle">
                                      {pt.fixedOrReplaced ? (
                                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#00A651]/15 text-[#00A651]">
                                          <Check className="w-3.5 h-3.5" strokeWidth={2.6} />
                                        </span>
                                      ) : null}
                                    </td>
                                    <td className="py-3 px-4 text-center align-middle">
                                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-brand text-white">
                                        <Check className="w-3.5 h-3.5" strokeWidth={2.6} />
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </aside>
          </div>,
          document.body
        )}
    </section>
  );
}
