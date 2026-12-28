"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Car,
  Check,
  Cog,
  Compass,
  Copy,
  Fuel,
  Gauge,
  Hash,
  KeyRound,
  Paintbrush,
  Palette,
  ScanBarcode,
  X,
} from "lucide-react";
import type { Vehicle } from "@/types/vehicle";

function safeParseSpecJson(jsonString: unknown): Record<string, string[]> {
  if (!jsonString) return {};
  try {
    let parsed =
      typeof jsonString === "string" ? JSON.parse(jsonString) : jsonString;

    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const keys = Object.keys(parsed as Record<string, unknown>);
      if (
        keys.length === 1 &&
        typeof (parsed as Record<string, unknown>)[keys[0]] === "object" &&
        !Array.isArray((parsed as Record<string, unknown>)[keys[0]])
      ) {
        parsed = (parsed as Record<string, unknown>)[keys[0]];
      }
    }

    const normalized: Record<string, string[]> = {};
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      for (const [key, value] of Object.entries(
        parsed as Record<string, unknown>
      )) {
        let cleanedItems: string[] = [];
        if (Array.isArray(value)) {
          cleanedItems = value.map((item) => String(item));
        } else if (value && typeof value === "object") {
          cleanedItems = Object.entries(value as Record<string, unknown>).map(
            ([subKey, subVal]) => {
              if (subVal === 1 || subVal === "1" || subVal === true) {
                return subKey;
              }
              if (subVal === 0 || subVal === "0" || subVal === false) {
                return `No ${subKey}`;
              }
              return `${subKey}: ${String(subVal)}`;
            }
          );
        } else if (value !== null && value !== undefined) {
          if (value === 1 || value === "1" || value === true) {
            cleanedItems = [key];
          } else {
            cleanedItems = [String(value)];
          }
        }
        if (cleanedItems.length > 0) {
          normalized[key] = cleanedItems;
        }
      }
    }
    return normalized;
  } catch {
    return {};
  }
}

interface AboutVehicleProps {
  vehicle: Partial<Vehicle>;
  onViewSpecs?: () => void;
  hasExtraSpecs?: boolean;
}

const AboutVehicle = ({
  vehicle,
  onViewSpecs,
  hasExtraSpecs = false,
}: AboutVehicleProps) => {
  const [copiedVin, setCopiedVin] = useState(false);
  const [isSpecsModalOpen, setIsSpecsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"features" | "specs">("features");
  const [mounted, setMounted] = useState(false);

  const parsedStandard = useMemo(
    () => safeParseSpecJson(vehicle.standard),
    [vehicle.standard]
  );
  const parsedOptional = useMemo(
    () => safeParseSpecJson(vehicle.optional),
    [vehicle.optional]
  );
  const parsedTechSpecs = useMemo(
    () => safeParseSpecJson(vehicle.technical_specification),
    [vehicle.technical_specification]
  );

  const hasFeaturesTabContent =
    Object.keys(parsedStandard).length > 0 ||
    Object.keys(parsedOptional).length > 0;
  const hasTechSpecsTabContent = Object.keys(parsedTechSpecs).length > 0;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isSpecsModalOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsSpecsModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSpecsModalOpen]);

  const rawKeyCount =
    vehicle?.key_count ?? vehicle?.number_of_keys ?? vehicle?.keys;
  const keyCount =
    typeof rawKeyCount === "number"
      ? rawKeyCount
      : typeof rawKeyCount === "string" && rawKeyCount.trim()
        ? Number(rawKeyCount)
        : null;
  const resolvedKeyCount =
    keyCount !== null && Number.isFinite(keyCount) && keyCount > 0
      ? keyCount
      : 2;

  const vin = vehicle?.vin ? String(vehicle.vin) : null;
  const stockNo = vehicle?.stock_no ? String(vehicle.stock_no) : null;

  const handleCopyVin = async () => {
    if (!vin) return;
    try {
      await navigator.clipboard.writeText(vin);
      setCopiedVin(true);
      window.setTimeout(() => setCopiedVin(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const openSpecsModal = () => {
    if (onViewSpecs) {
      onViewSpecs();
      return;
    }
    setIsSpecsModalOpen(true);
  };

  const specs: Array<{
    key: string;
    label: string;
    value: string;
    icon: React.ReactNode;
    copyable?: boolean;
  }> = [];

  if (vehicle?.odometer !== undefined && vehicle?.odometer !== null) {
    specs.push({
      key: "odometer",
      label: "Odometer",
      value: `${Number(vehicle.odometer).toLocaleString("en-CA")} km`,
      icon: <Gauge className="h-[18px] w-[18px] text-[#111111]" strokeWidth={1.7} />,
    });
  }

  if (vehicle?.body_type) {
    specs.push({
      key: "body_type",
      label: "Body style",
      value: String(vehicle.body_type),
      icon: <Car className="h-[18px] w-[18px] text-[#111111]" strokeWidth={1.7} />,
    });
  }

  if (vehicle?.exterior_color) {
    specs.push({
      key: "exterior_color",
      label: "Exterior color",
      value: String(vehicle.exterior_color),
      icon: <Paintbrush className="h-[18px] w-[18px] text-[#111111]" strokeWidth={1.7} />,
    });
  }

  if (vehicle?.interior_color) {
    specs.push({
      key: "interior_color",
      label: "Interior color",
      value: String(vehicle.interior_color),
      icon: <Palette className="h-[18px] w-[18px] text-[#111111]" strokeWidth={1.7} />,
    });
  }

  if (vehicle?.drivetrain) {
    specs.push({
      key: "drivetrain",
      label: "Drivetrain",
      value: String(vehicle.drivetrain),
      icon: <Compass className="h-[18px] w-[18px] text-[#111111]" strokeWidth={1.7} />,
    });
  }

  if (vehicle?.transmission) {
    specs.push({
      key: "transmission",
      label: "Transmission",
      value: String(vehicle.transmission),
      icon: <Cog className="h-[18px] w-[18px] text-[#111111]" strokeWidth={1.7} />,
    });
  }

  if (vehicle?.fuel_type) {
    specs.push({
      key: "fuel_type",
      label: "Fuel type",
      value: String(vehicle.fuel_type),
      icon: <Fuel className="h-[18px] w-[18px] text-[#111111]" strokeWidth={1.7} />,
    });
  }

  specs.push({
    key: "keys",
    label: "Access",
    value: `${resolvedKeyCount} ${resolvedKeyCount === 1 ? "key" : "keys"}`,
    icon: <KeyRound className="h-[18px] w-[18px] text-[#111111]" strokeWidth={1.7} />,
  });

  if (stockNo) {
    specs.push({
      key: "stock",
      label: "Stock",
      value: stockNo,
      icon: <Hash className="h-[18px] w-[18px] text-[#111111]" strokeWidth={1.7} />,
    });
  }

  if (vin) {
    specs.push({
      key: "vin",
      label: "VIN",
      value: vin,
      icon: <ScanBarcode className="h-[18px] w-[18px] text-[#111111]" strokeWidth={1.7} />,
      copyable: true,
    });
  }

  return (
    <section aria-labelledby="vdp-vehicle-specs-heading" className="w-full font-sans">
      <div className="flex flex-col gap-6">
        <h2
          id="vdp-vehicle-specs-heading"
          className="text-[20px] font-semibold tracking-[-0.015em] text-[#111111] leading-tight"
        >
          Vehicle specs
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-5">
          {specs.map((spec) => (
            <div key={spec.key} className="flex items-start gap-2.5 min-w-0">
              <div className="mt-0.5 shrink-0">{spec.icon}</div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <p className={`text-[14px] sm:text-[15px] font-medium text-[#111111] leading-snug ${spec.copyable ? "break-all sm:break-normal" : "break-words"}`}>
                    {spec.value}
                  </p>
                  {spec.copyable && (
                    <button
                      type="button"
                      onClick={handleCopyVin}
                      aria-label={copiedVin ? "VIN copied" : "Copy VIN"}
                      title={copiedVin ? "Copied!" : "Copy VIN"}
                      className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111111] transition-colors"
                    >
                      {copiedVin ? (
                        <Check className="h-3.5 w-3.5 text-[#00A651]" strokeWidth={2.5} />
                      ) : (
                        <Copy className="h-3.5 w-3.5" strokeWidth={1.8} />
                      )}
                    </button>
                  )}
                </div>
                <p className="mt-0.5 text-[13px] font-normal text-[#6B7280] leading-snug">
                  {spec.label}
                </p>
              </div>
            </div>
          ))}
        </div>

        {(hasExtraSpecs || onViewSpecs) && (
          <div>
            <button
              type="button"
              onClick={openSpecsModal}
              className="inline-flex h-9 cursor-pointer items-center justify-center rounded-full bg-[#F3F4F6] px-4 text-[13px] font-medium text-[#111111] transition-colors hover:bg-[#E5E7EB]"
            >
              View features and specs
            </button>
          </div>
        )}
      </div>

      {isSpecsModalOpen &&
        mounted &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 sm:p-6">
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
              onClick={() => setIsSpecsModalOpen(false)}
              aria-hidden="true"
            />

            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="vdp-specs-modal-title"
              className="relative z-10 w-full max-w-[760px] max-h-[85vh] rounded-[24px] bg-white shadow-2xl flex flex-col overflow-hidden font-sans"
            >
              {/* Header */}
              <div className="flex items-center justify-between gap-4 px-6 pt-5 pb-3 shrink-0">
                <h3
                  id="vdp-specs-modal-title"
                  className="text-[20px] font-semibold tracking-[-0.015em] text-[#111111]"
                >
                  Features and specs
                </h3>
                <button
                  type="button"
                  onClick={() => setIsSpecsModalOpen(false)}
                  aria-label="Close features and specs modal"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#F3F4F6] text-[#4B5563] hover:bg-[#E5E7EB] hover:text-[#111111] transition-colors"
                >
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>

              {/* Centered Pill Segmented Tab Switcher (Features | Specs) */}
              <div className="flex justify-center px-6 pb-4 shrink-0 border-b border-[#F0F0F0]">
                <div
                  role="tablist"
                  aria-label="Features and specs tabs"
                  className="inline-flex items-center rounded-full bg-[#F3F4F6] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "features"}
                    onClick={() => setActiveTab("features")}
                    className={`rounded-full px-5 py-2 text-[14px] font-medium transition-all cursor-pointer ${
                      activeTab === "features"
                        ? "bg-white text-[#111111] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                        : "text-[#6B7280] hover:text-[#111111]"
                    }`}
                  >
                    Features
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "specs"}
                    onClick={() => setActiveTab("specs")}
                    className={`rounded-full px-5 py-2 text-[14px] font-medium transition-all cursor-pointer ${
                      activeTab === "specs"
                        ? "bg-white text-[#111111] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                        : "text-[#6B7280] hover:text-[#111111]"
                    }`}
                  >
                    Specs
                  </button>
                </div>
              </div>

              {/* Tab Content */}
              <div className="flex-1 overflow-y-auto px-6 py-5">
                {activeTab === "features" ? (
                  <div className="space-y-7">
                    {!hasFeaturesTabContent ? (
                      <p className="text-[14px] text-[#6B7280] text-center py-8">
                        No detailed feature list is available for this vehicle.
                      </p>
                    ) : (
                      <>
                        {Object.keys(parsedStandard).length > 0 && (
                          <div className="space-y-5">
                            <h4 className="text-[15px] font-semibold text-[#111111]">
                              Standard Features
                            </h4>
                            <div className="space-y-5">
                              {Object.entries(parsedStandard).map(
                                ([subTitle, itemsList]) => (
                                  <div key={subTitle} className="space-y-2.5">
                                    <h5 className="text-[13px] font-semibold text-[#4B5563] border-b border-[#EDEDED] pb-1.5">
                                      {subTitle}
                                    </h5>
                                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                                      {itemsList.map((feature, idx) => (
                                        <li
                                          key={idx}
                                          className="flex items-start gap-2.5 text-[13px] text-[#1F2937]"
                                        >
                                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#00C875] text-white">
                                            <Check className="h-2.5 w-2.5" strokeWidth={3} />
                                          </span>
                                          <span>{feature}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )
                              )}
                            </div>
                          </div>
                        )}

                        {Object.keys(parsedOptional).length > 0 && (
                          <div className="space-y-5 pt-2">
                            <h4 className="text-[15px] font-semibold text-[#111111]">
                              Vehicle Options
                            </h4>
                            <div className="space-y-5">
                              {Object.entries(parsedOptional).map(
                                ([subTitle, itemsList]) => (
                                  <div key={subTitle} className="space-y-2.5">
                                    <h5 className="text-[13px] font-semibold text-[#4B5563] border-b border-[#EDEDED] pb-1.5">
                                      {subTitle}
                                    </h5>
                                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                                      {itemsList.map((feature, idx) => (
                                        <li
                                          key={idx}
                                          className="flex items-start gap-2.5 text-[13px] text-[#1F2937]"
                                        >
                                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#00C875] text-white">
                                            <Check className="h-2.5 w-2.5" strokeWidth={3} />
                                          </span>
                                          <span>{feature}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )
                              )}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ) : (
                  <div className="space-y-6">
                    {hasTechSpecsTabContent ? (
                      Object.entries(parsedTechSpecs).map(
                        ([subTitle, itemsList]) => (
                          <div key={subTitle} className="space-y-2.5">
                            <h4 className="text-[14px] font-semibold text-[#111111] border-b border-[#EDEDED] pb-1.5">
                              {subTitle}
                            </h4>
                            <ul className="divide-y divide-[#F0F0F0]">
                              {itemsList.map((item, idx) => {
                                const colonIndex = item.indexOf(":");
                                const hasPair = colonIndex > 0;
                                return (
                                  <li
                                    key={idx}
                                    className="flex items-center justify-between gap-4 py-2.5 text-[13px]"
                                  >
                                    {hasPair ? (
                                      <>
                                        <span className="text-[#6B7280]">
                                          {item.slice(0, colonIndex).trim()}
                                        </span>
                                        <span className="font-medium text-[#111111] text-right">
                                          {item.slice(colonIndex + 1).trim()}
                                        </span>
                                      </>
                                    ) : (
                                      <span className="text-[#1F2937]">{item}</span>
                                    )}
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        )
                      )
                    ) : (
                      <ul className="divide-y divide-[#F0F0F0]">
                        {specs.map((spec) => (
                          <li
                            key={spec.key}
                            className="flex items-center justify-between gap-4 py-3 text-[14px]"
                          >
                            <span className="text-[#6B7280]">{spec.label}</span>
                            <span className="font-medium text-[#111111] text-right break-words">
                              {spec.value}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};

export default AboutVehicle;
