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
      className="w-full font-sans"
    >
      <div className="flex flex-col gap-6">
        <h2
          id="inspection-section-heading"
          className="text-[20px] font-semibold tracking-[-0.015em] text-[#111111] leading-tight"
        >
          Inspection and history
        </h2>

        {/* Evercars 2-Column Inspection & History Split */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
          {/* Left Column: Expert 150-point inspection */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-3 pb-4">
              <h3 className="text-[15px] font-semibold text-[#111111]">
                Expert 150-point inspection
              </h3>
              <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand shrink-0">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-brand text-white">
                  <Check className="h-2.5 w-2.5" strokeWidth={3} />
                </span>
                {dealershipName} Certified
              </span>
            </div>

            <ul className="divide-y divide-[#EDEDED] border-t border-b border-[#EDEDED]">
              {INSPECTION_ROWS.filter((row) => row.label !== "History").map((row) => (
                <li
                  key={row.label}
                  className="flex items-center justify-between gap-4 py-3 text-[14px]"
                >
                  <span className="text-[#4B5563]">{row.label}</span>
                  <span className="inline-flex items-center rounded-full bg-brand px-2.5 py-0.5 text-[12px] font-semibold text-white">
                    {row.status}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4">
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-full bg-[#F3F4F6] px-4 text-[13px] font-medium text-[#111111] transition-colors hover:bg-[#E5E7EB]"
              >
                Inspection report
              </button>
            </div>
          </div>

          {/* Right Column: Vehicle history (CARFAX) */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-3 pb-4">
              <h3 className="text-[15px] font-semibold text-[#111111]">
                Vehicle history
              </h3>
              <Image
                src="https://cdn.carfax.ca/vehicle-history/images/1.0.0/carfax-canada.svg"
                alt="CARFAX Canada"
                className="h-5 w-auto"
                width={90}
                height={20}
              />
            </div>

            <ul className="divide-y divide-[#EDEDED] border-t border-b border-[#EDEDED]">
              <li className="flex items-center justify-between gap-4 py-3 text-[14px]">
                <span className="text-[#4B5563]">No Accidents</span>
                <span className="inline-flex items-center rounded-full bg-brand px-2.5 py-0.5 text-[12px] font-semibold text-white">
                  Passed
                </span>
              </li>
              <li className="flex items-center justify-between gap-4 py-3 text-[14px]">
                <span className="text-[#4B5563]">1 previous owner</span>
                <span className="inline-flex items-center rounded-full bg-brand px-2.5 py-0.5 text-[12px] font-semibold text-white">
                  Passed
                </span>
              </li>
              <li className="flex items-center justify-between gap-4 py-3 text-[14px]">
                <span className="text-[#4B5563]">VIN verification</span>
                <span className="inline-flex items-center rounded-full bg-brand px-2.5 py-0.5 text-[12px] font-semibold text-white">
                  Passed
                </span>
              </li>
            </ul>

            <div className="mt-4">
              {reportUrl ? (
                <a
                  href={reportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-[#F3F4F6] px-4 text-[13px] font-medium text-[#111111] transition-colors hover:bg-[#E5E7EB]"
                >
                  <span>CARFAX report</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(true)}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-full bg-[#F3F4F6] px-4 text-[13px] font-medium text-[#111111] transition-colors hover:bg-[#E5E7EB]"
                >
                  View history details
                </button>
              )}
            </div>
          </div>
        </div>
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
