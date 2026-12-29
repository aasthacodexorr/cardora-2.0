"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import Image from "next/image";
import type { Vehicle } from "@/types/vehicle";

interface VehicleDescriptionButtonProps {
  description?: string | null;
  vehicle: Partial<Vehicle>;
}

export default function VehicleDescriptionButton({
  description,
  vehicle,
}: VehicleDescriptionButtonProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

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

  const trimmedDescription = description?.trim();
  if (!trimmedDescription) {
    return null;
  }

  const vehicleName = [vehicle?.year, vehicle?.make, vehicle?.model, vehicle?.trim]
    .filter(Boolean)
    .join(" ");
  const vinNumber = vehicle?.vin ? String(vehicle.vin) : "";
  const stockNumber = vehicle?.stock_no ? String(vehicle.stock_no) : "";

  return (
    <>
      <div className="w-full -mt-6">
        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          className="inline-flex h-9 cursor-pointer items-center justify-center rounded-full bg-[#F3F4F6] px-4 text-[13px] font-medium text-[#111111] transition-colors hover:bg-[#E5E7EB]"
        >
          Vehicle Description
        </button>
      </div>

      {/* Right Side Drawer for Vehicle Description */}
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
              aria-labelledby="vehicle-description-drawer-title"
              className="relative z-10 w-full max-w-[560px] h-full bg-white shadow-2xl flex flex-col overflow-hidden font-sans"
            >
              {/* Top Close Bar */}
              <div className="flex justify-end px-5 pt-4 pb-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  aria-label="Close vehicle description"
                  className="p-1.5 rounded-full text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto px-6 pb-10">
                {/* Brand & Title */}
                <div className="flex items-start mb-3">
                  <Image
                    src="/cardora-logo.png"
                    alt="cardora"
                    width={200}
                    height={200}
                    className="-ml-7"
                  />
                </div>

                <h2
                  id="vehicle-description-drawer-title"
                  className="text-[22px] font-semibold text-[#0f172a] tracking-tight"
                >
                  Vehicle Description
                </h2>

                {/* Vehicle Metadata */}
                <div className="mt-4 mb-6 space-y-1 text-[14px] font-normal text-[#334155] pb-5 border-b border-gray-200">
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
                </div>

                {/* Vehicle Description Body */}
                <div
                  className="text-[14px] sm:text-[15px] leading-relaxed text-[#334155] space-y-3 [&_hr]:my-4 [&_hr]:border-gray-200 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-3 [&_strong]:text-[#0f172a]"
                  dangerouslySetInnerHTML={{ __html: trimmedDescription }}
                />
              </div>
            </aside>
          </div>,
          document.body
        )}
    </>
  );
}
