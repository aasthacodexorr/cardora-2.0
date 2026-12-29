// components/VehicleInfo.tsx
"use client"; // <--- This allows us to use useState right here!

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import checkout from "@/assets/icons/checkout.png";
import { PhoneCall } from "lucide-react";
import { PriceDrop } from "@/components/common/PriceDrop";
import { getConstants } from "@/constants";
import { useAppConfig } from "@/app/providers";
import { createPortal } from "react-dom";
import { setQueryParams } from "@/utils/queryParams";
import QueryParamIframe from "@/components/common/QueryParamIframe";
import QueryParamLink from "@/components/common/QueryParamLink";
import VDPWishlistButton from "@/components/inventory/VDPWishlistButton";
import { getEffectivePrice, isValidPriceDrop } from "@/utils/pricing";
import { calculatePayment } from "@/lib/payment";

const getPaymentFrequencyDetails = (frequency?: string) => {
  const normalizedFrequency = frequency?.trim().toLowerCase();

  switch (normalizedFrequency) {
    case "bi-weekly":
    case "biweekly":
    case "bi weekly":
      return {
        label: "biweekly",
        paymentsPerYear: 26,
      };

    case "weekly":
      return {
        label: "weekly",
        paymentsPerYear: 52,
      };

    case "monthly":
      return {
        label: "mo",
        paymentsPerYear: 12,
      };

    case "yearly":
    case "annually":
    case "annual":
      return {
        label: "yearly",
        paymentsPerYear: 1,
      };

    default:
      return {
        label: "biweekly",
        paymentsPerYear: 26,
      };
  }
};

const formatCashDown = (amount: number): string =>
  amount.toLocaleString("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0,
  });

export const PriceAndCTA = ({ vehicle }: any) => {
  const appConfig = useAppConfig();
  const { SITE_CONFIG } = getConstants(appConfig);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState<"price" | null>(null);
  const [showSticky, setShowSticky] = useState(false);
  const [priceTooltipPosition, setPriceTooltipPosition] = useState<{
    top: number;
    left: number;
    placement: "above" | "below";
  } | null>(null);

  const inlineContainerRef = useRef<HTMLDivElement>(null);
  const priceTooltipTriggerRef = useRef<HTMLButtonElement>(null);
  const tooltipHoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savingsAmount =
    Number(vehicle?.price || 0) - Number(vehicle?.special_price || 0);


  const effectivePrice =
    getEffectivePrice(vehicle?.price, vehicle?.special_price) ?? 0;

  const hasPriceDrop =
    isValidPriceDrop(vehicle?.price, vehicle?.special_price);


  const isSold =
    vehicle?.status?.toLowerCase() !== "instock";

  const isAsIs =
    vehicle?.vehicle_type?.toLowerCase() === "as-is";

  const hasPrice = effectivePrice > 0;

  const isTestFinanceVehicle =
    String(vehicle?.id || vehicle?.inventory_id || "") === "";
  const downPayment = isTestFinanceVehicle
    ? 5000
    : Number(vehicle?.downpayment ?? 0);
  const additionalFees = Number(vehicle?.financing_additional_fees ?? 0);
  const interestRate = Number(vehicle?.interest_rate);
  const termMonths = Number(vehicle?.term);

  const paymentFrequency = getPaymentFrequencyDetails(vehicle?.payment_frequency);

  const biweeklyPayment = isTestFinanceVehicle
    ? 149
    : calculatePayment(
      effectivePrice,
      additionalFees,
      downPayment,
      interestRate,
      termMonths,
      paymentFrequency.paymentsPerYear
    );

  const hasBiweeklyPayment =
    isTestFinanceVehicle ||
    (Number(vehicle?.financing_on) === 1 &&
      biweeklyPayment != null &&
      Number.isFinite(downPayment) &&
      downPayment >= 0);

  const vehicleId = String(vehicle?.id || vehicle?.inventory_id || "");
  const financeHref = `/finance?inventory_id=${vehicleId}`;

  // 1. Detect when inline CTAs are scrolled out of view
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        // When the inline CTA leaves the screen top/bottom, show the sticky bar on mobile
        setShowSticky(!entry.isIntersecting);
      },
      {
        root: null,
        threshold: 0,
      }
    );

    if (inlineContainerRef.current) {
      observer.observe(inlineContainerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // 2. Close tooltip when clicking outside the info icon / tooltip
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      if (
        !target.closest("[data-price-tooltip]") &&
        !target.closest("[data-price-tooltip-content]")
      ) {
        setActiveTooltip(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (activeTooltip !== "price") {
      return;
    }

    const updateTooltipPosition = () => {
      const trigger = priceTooltipTriggerRef.current;
      if (!trigger) return;

      const rect = trigger.getBoundingClientRect();
      const tooltipWidth = Math.min(240, window.innerWidth - 32);
      const placement = rect.top >= 110 ? "above" : "below";
      const center = rect.left + rect.width / 2;

      setPriceTooltipPosition({
        top: placement === "above" ? rect.top - 8 : rect.bottom + 8,
        left: Math.max(
          16 + tooltipWidth / 2,
          Math.min(center, window.innerWidth - 16 - tooltipWidth / 2)
        ),
        placement,
      });
    };

    updateTooltipPosition();
    window.addEventListener("resize", updateTooltipPosition);
    window.addEventListener("scroll", updateTooltipPosition, true);

    return () => {
      window.removeEventListener("resize", updateTooltipPosition);
      window.removeEventListener("scroll", updateTooltipPosition, true);
    };
  }, [activeTooltip]);

  useEffect(
    () => () => {
      if (tooltipHoverTimeoutRef.current) {
        clearTimeout(tooltipHoverTimeoutRef.current);
      }
    },
    []
  );

  const clearTooltipHoverTimeout = () => {
    if (tooltipHoverTimeoutRef.current) {
      clearTimeout(tooltipHoverTimeoutRef.current);
      tooltipHoverTimeoutRef.current = null;
    }
  };

  const scheduleTooltipClose = () => {
    clearTooltipHoverTimeout();
    tooltipHoverTimeoutRef.current = setTimeout(() => {
      setActiveTooltip(null);
      tooltipHoverTimeoutRef.current = null;
    }, 120);
  };

  return (
    <>
      {/* Primary Inline Container (Observed) */}
      <div ref={inlineContainerRef} className="bg-white rounded-b-2xl px-5 pb-5 text-start tracking-wide">

        {!isSold && (
          <>
            {isAsIs ? (
              /* =========================
                 AS-IS VEHICLE
                 ========================= */
              <div className="flex items-center justify-center gap-1 my-4">
                <div className="flex items-center justify-center gap-1 text-price-green">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>

                  <p className="text-[25px] font-extrabold leading-none">
                    Call for price
                  </p>
                </div>
              </div>
            ) : hasPrice ? (
              /* =========================
               NORMAL VEHICLE - HAS PRICE
               ========================= */
              <div className="my-2">
                <div
                  className="relative rounded-xl bg-white py-2"
                >
                  {!isSold && hasPriceDrop && (
                    <div className="mb-1.5 w-fit rounded-lg bg-brand px-2 py-1.5 text-[13px] font-medium leading-none text-white">
                      Price drop
                    </div>
                  )}


                  <div
                    className={`flex gap-3 ${hasPriceDrop
                        ? "items-start justify-start"
                        : !hasBiweeklyPayment
                          ? "items-start justify-start"
                          : "items-center justify-start"
                      }`}
                  >
                    {/* Price and HST Section */}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                        <div className="flex  items-center gap-x-1 gap-y-1">
                          <PriceDrop
                            price={vehicle?.price}
                            specialPrice={vehicle?.special_price}
                            className={`font-bold leading-none text-price-black ${
                              hasBiweeklyPayment
                                ? "text-[17px] sm:text-[20px]"
                                : "text-[26px] sm:text-[30px]"
                            }`}
                            showArrow={true}
                          />

                          {/* Info icon next to price */}
                          <div data-price-tooltip className="relative inline-flex items-start group">
                            <button
                              ref={priceTooltipTriggerRef}
                              type="button"
                              onClick={() => {
                                clearTooltipHoverTimeout();
                                setActiveTooltip("price");
                              }}
                              onMouseEnter={() => {
                                clearTooltipHoverTimeout();
                                setActiveTooltip("price");
                              }}
                              onMouseLeave={scheduleTooltipClose}
                              aria-label="Price information"
                              aria-expanded={activeTooltip === "price"}
                              className="flex items-center justify-center p-0.5"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 120 120"
                                className="material-symbols-rounded cursor-pointer"
                                data-icon="info"
                                data-filled="false"
                                fill="currentColor"
                                aria-hidden="true"
                                style={{
                                  fontSize: "16px",
                                  width: "1em",
                                  height: "1em",
                                  color: "rgb(96, 96, 96)",
                                  flexShrink: 0,
                                  lineHeight: 1,
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  userSelect: "none",
                                }}
                              >
                                <path d="M60 83h1l1-1 1-2v-22l-1-2-2-1-2 1v2 22 2l2 1zm0-35h1l1-1 1-2-1-2-2-1-2 1-1 2 1 2 2 1zm0 57q-9 0-18-4-8-3-14-9t-9-14q-4-9-4-18t4-18q3-8 9-14t14-9q9-4 18-4t18 4q8 3 14 9t9 14q4 9 4 18t-4 18q-3 8-9 14t-14 9q-9 4-18 4zm0-5q17 0 28-12 12-11 12-28t-12-28q-11-12-28-12t-28 12q-12 11-12 28t12 28q11 12 28 12zm0-40z" />
                              </svg>
                            </button>
                          </div>
                        </div>

                        {/* Savings Badge - Only when price drop exists */}
                        {hasPriceDrop && savingsAmount > 0 && (
                          <div className="w-fit shrink-0 rounded-md bg-brand/10 px-2 py-1.5 text-[12px] font-semibold leading-none text-price-green">
                            Save ${savingsAmount.toLocaleString("en-CA")}
                          </div>
                        )}
                      </div>

                      {/* HST and Licensing */}
                      <div className="mt-2 flex items-center gap-1 text-xs font-medium text-price-black">
                        + HST &amp; licensing
                      </div>

                      {/* Biweekly and Cash Down - Below Price when Price Drop Exists */}
                      {hasPriceDrop && hasBiweeklyPayment && (
                        <div className="mt-2 pt-1">
                          <p className="text-[18px] font-semibold mt-1 leading-tight text-price-black">
                            Est. ${(biweeklyPayment!).toLocaleString("en-CA", {
                              minimumFractionDigits: 0,
                              maximumFractionDigits: 0,
                            })}
                            <span className="text-gray-900">
                              /{paymentFrequency.label}
                            </span>
                          </p>

                          {Number.isFinite(downPayment) && downPayment >= 0 && (
                            <p className="mt-0 text-[15px] font-medium text-gray-900">
                              {formatCashDown(downPayment)} cash down
                            </p>
                          )}
                        </div>
                      )}
                    </div>


                    {!hasPriceDrop && hasBiweeklyPayment && (
                      <div className="flex shrink-0 flex-col items-center justify-center gap-1">
                        <span className="h-3.5 w-px bg-gray-300" />

                        <span className="text-sm leading-none text-gray-500">or</span>

                        <span className="h-3.5 w-px bg-gray-300" />
                      </div>
                    )}


                    {/* Biweekly and Cash Down - Beside Price when NO Price Drop */}
                    {!hasPriceDrop && hasBiweeklyPayment && (
                      <div className="">
                          <p className="text-[14px] sm:text-[18px] mt-1 lg:mt-0 font-bold leading-tight text-price-black">
                            Est. ${(biweeklyPayment!).toLocaleString("en-CA", {
                              minimumFractionDigits: 0,
                              maximumFractionDigits: 0,
                            })}
                            <span className="text-gray-900">
                              /{paymentFrequency.label}
                            </span>
                          </p>

                        {Number.isFinite(downPayment) && downPayment >= 0 && (
                          <p className=" mt-2 lg:mt-1 text-[14px] sm:text-[15px] font-medium text-gray-900">
                            {formatCashDown(downPayment)} cash down
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                </div>
              </div>
            ) : (
              /* =========================
                 NORMAL VEHICLE - NO PRICE
                 ========================= */
              <div
                className="flex items-center justify-center gap-1 my-4 text-price-green"
                onClick={() => setActiveTooltip(null)}
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>

                <p className="text-[25px] font-extrabold leading-none">
                  Call for price
                </p>
              </div>
            )}
          </>
        )}

        {/* <div className="mt-1">
          <Image src={checkout} alt="Express Checkout" />
        </div> */}

        <div className="mt-2 space-y-3">
          <QueryParamLink
            href={financeHref}
            className="cursor-pointer my-3 font-bold w-full rounded-[10px] sm:rounded-[12px] border text-white py-[12px] sm:py-[10px] text-[15px] sm:text-[16px] hover:opacity-90 shadow-md transition-opacity bg-brand-btn-gradient border-brand-green block text-center"
          >
            Get Pre-Approved
          </QueryParamLink>

          <button
            onClick={() => setIsModalOpen(true)}
            className="w-full bg-[#111111] hover:bg-[#262626] cursor-pointer font-bold py-3 rounded-[10px] sm:rounded-[12px] transition-colors text-[15px] sm:py-[10px] sm:text-[16px] text-white"
          >
            Request Info
          </button>
        </div>
      </div>

      {activeTooltip === "price" &&
        priceTooltipPosition &&
        typeof document !== "undefined" &&
        createPortal(
          <span
            data-price-tooltip-content
            role="tooltip"
            onMouseEnter={clearTooltipHoverTimeout}
            onMouseLeave={scheduleTooltipClose}
            className={`fixed z-[10000] w-[240px] max-w-[calc(100vw-32px)] rounded-md bg-black px-3 py-2 text-xs font-normal normal-case tracking-normal text-white shadow-lg ${priceTooltipPosition.placement === "above"
                ? "-translate-x-1/2 -translate-y-full"
                : "-translate-x-1/2"
              }`}
            style={{
              top: priceTooltipPosition.top,
              left: priceTooltipPosition.left,
            }}
          >
            {appConfig?.site?.inventory_pricing_verbage || "Price does not include taxes and licensing fees."}
          </span>,
          document.body
        )}

      {/* Dynamic Sticky Mobile Action Bar */}
      <div className={`fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 px-4 py-3 shadow-2xl lg:hidden flex gap-3 transition-transform duration-300 ease-in-out ${showSticky ? "translate-y-0" : "translate-y-full"}`}>
        <QueryParamLink
          href={financeHref}
          className="flex-1 text-center font-bold rounded-xl text-white py-3 text-[15px] bg-brand-btn-gradient border border-brand-green shadow-md flex items-center justify-center"
        >
          Get Pre-Approved
        </QueryParamLink>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex-1 bg-[#111111] hover:bg-[#262626] font-bold py-3 rounded-xl text-[15px] text-white transition-colors"
        >
          Request Info
        </button>
      </div>

      <MessageModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        vehicle={vehicle}
      />
    </>
  );
};

// 2. This sub-component stays completely decoupled and lightweight
export const VehicleHeader = ({ vehicle }: any) => {
  const numericOdometer =
    vehicle?.odometer !== undefined && vehicle?.odometer !== null
      ? Number(vehicle.odometer)
      : NaN;
  const formattedOdometer =
    Number.isFinite(numericOdometer) && numericOdometer > 0
      ? `${numericOdometer.toLocaleString("en-CA")} km`
      : null;
  const subtitleParts = [vehicle?.trim, formattedOdometer].filter(Boolean);

  return (
    <div className="relative rounded-t-2xl px-5 pt-5 pb-2 text-left w-full bg-white">
      <div className="absolute top-3 right-4 hidden lg:block">
        <VDPWishlistButton vehicle={vehicle} className="!p-2" />
      </div>
      <h1 className="lg:pr-10 text-[20px] sm:text-[20px] font-semibold tracking-[-0.02em] text-[#111111] leading-tight">
        {vehicle?.year} {vehicle?.make} {vehicle?.model}
      </h1>

      {subtitleParts.length > 0 && (
        <p className="text-[14px] sm:text-[15px] text-[#6B7280] mt-1 font-normal">
          {subtitleParts.join(" · ")}
        </p>
      )}
    </div>
  );
};

// 3. MessageModal Overlay
export const MessageModal = ({ isOpen, onClose, vehicle }: any) => {
  const appConfig = useAppConfig();
  const SITE_CONFIG = getConstants(appConfig).SITE_CONFIG;

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      document.body.style.touchAction = "none";
    } else {
      document.body.style.overflow = "";
      document.body.style.touchAction = "";
    }

    return () => {
      document.body.style.overflow = "";
      document.body.style.touchAction = "";
    };
  }, [isOpen]);

  if (!isOpen || !mounted) return null;

  const baseUrl = SITE_CONFIG?.urls.vehiclePageContactUsBaseUrl || "";
  const inventoryId =
    typeof vehicle === "string" || typeof vehicle === "number"
      ? vehicle
      : vehicle?.id || vehicle?.inventory_id || "";

  const separator = baseUrl.includes("?") ? "&" : "?";
  const iframeSrc = inventoryId
    ? `${baseUrl}${separator}inventory_id=${inventoryId}`
    : baseUrl;

  return createPortal(
    <div className="fixed inset-0 bg-black/50 z-[9999] overflow-y-auto p-4 sm:p-6 flex min-h-full items-center justify-center">
      <div className="bg-white rounded-2xl w-full max-w-[520px] relative p-6 lg:p-8 flex flex-col my-auto shadow-xl">

        <button
          onClick={onClose}
          className="absolute right-5 top-5 cursor-pointer text-gray-400 hover:text-gray-600 transition-colors z-10"
          type="button"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h2 className="text-[24px] font-bold text-gray-900 mb-5">Got a question</h2>
        <div className="w-full">
          <QueryParamIframe
            src={iframeSrc}
            className="w-full rounded-2xl h-[600px] border-0"
            title="Contact Us"
            allow="payment"
          />
        </div>
      </div>
    </div>,
    document.body
  );
};