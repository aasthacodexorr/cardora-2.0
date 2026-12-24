"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";

import { PriceDrop } from "@/components/common/PriceDrop";
import { getConstants } from "@/constants";
import { useAppConfig } from "@/app/providers";
import { useWishlist } from "@/context/WishlistContext";
import { getEffectivePrice, isValidPriceDrop } from "@/utils/pricing";
import { parseImageUrls } from "@/utils/formatters";
import { MessageModal } from "./VehicleInfo";
import { RecentlyViewedTag } from "@/components/inventory/RecentlyViewedTag";
import { useRecentlyViewed } from "@/lib/recentlyViewed";
import StockNumber from "@/components/inventory/StockNumber";
import { calculatePayment } from "@/lib/payment";

/* =========================
   HitCard Component (Inventory)
========================= */

export type HitCardHit = {
  inventory_id?: string | number;
  year?: number | string;
  make?: string;
  model?: string;
  trim?: string;
  price?: number | string;
  special_price?: number | string;
  odometer?: number | string;
  drivetrain?: string;
  stock_no?: string;
  status?: string;
  sub_status?: string;
  image_urls?: string;
  vehicle_type?: string;
  financing_on?: number | string;
  financing_special?: number | string;
  financing_additional_fees?: number | string;
  emi_amount?: number | string;
  downpayment?: number | string;
  payment_frequency?: string;
  interest_rate?: number | string;
  term?: number | string;
  [key: string]: unknown;
};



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
        label: "Yearly",
        paymentsPerYear: 1,
      };

    default:
      return {
        label: "biweekly",
        paymentsPerYear: 26,
      };
  }
};

/* =========================
   Currency formatters
========================= */

const formatCurrency = (amount: number): string =>
  Math.floor(amount).toLocaleString("en-CA", {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

const formatCashDown = (amount: number): string =>
  amount.toLocaleString("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0,
  });

const TEST_FINANCE_INVENTORY_ID = "";
const TEST_BIWEEKLY_PAYMENT = 149;
const TEST_CASH_DOWN = 5000;

const InfoIcon = () => (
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
);

export interface HitCardProps {
  hit: HitCardHit;
  showRecentlyViewedBadge?: boolean;
  compact?: boolean;
}

export const HitCard = ({
  hit,
  showRecentlyViewedBadge = true,
  compact = false,
}: HitCardProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState<"price" | "payment" | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{
    top: number;
    left: number;
    arrowLeft: number;
    placement: "above" | "below";
  } | null>(null);

  const tooltipRef = useRef<HTMLDivElement>(null);
  const tooltipTriggerRef = useRef<HTMLButtonElement>(null);
  const hoveredTooltipRef = useRef<"price" | "payment" | null>(null);
  const appConfig = useAppConfig();

  const { SITE_CONFIG, PHONE_NUMBER, DEFAULT_PLACEHOLDER_IMAGE } = getConstants(appConfig);
  const { isInWishlist, addToWishlist, removeFromWishlist, isHydrated } = useWishlist();
  const { hasBeenViewed } = useRecentlyViewed();

  const inventoryId = String(hit.inventory_id ?? hit.id ?? "");
  const isTestFinanceVehicle = inventoryId === TEST_FINANCE_INVENTORY_ID;
  const isRecentlyViewedVehicle = hasBeenViewed(inventoryId);

  console.log(hit,"hhhhhhh");
  

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (tooltipRef.current && !tooltipRef.current.contains(event.target as Node)) {
        setActiveTooltip(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const updateTooltipPosition = useCallback((trigger: HTMLButtonElement) => {
    const rect = trigger.getBoundingClientRect();
    const tooltipWidth = Math.min(240, Math.max(0, window.innerWidth - 32));
    const center = rect.left + rect.width / 2;
    const left = Math.max(
      16,
      Math.min(center - tooltipWidth / 2, window.innerWidth - tooltipWidth - 16)
    );
    const placement = rect.top >= 100 ? "above" : "below";

    setTooltipPosition({
      top: placement === "above" ? rect.top - 8 : rect.bottom + 8,
      left,
      arrowLeft: center - left,
      placement,
    });
  }, []);

  const showTooltip = (
    type: "price" | "payment",
    trigger: HTMLButtonElement
  ) => {
    tooltipTriggerRef.current = trigger;
    updateTooltipPosition(trigger);
    setActiveTooltip(type);
  };

  useEffect(() => {
    if (!activeTooltip) return;

    const repositionTooltip = () => {
      if (tooltipTriggerRef.current) {
        updateTooltipPosition(tooltipTriggerRef.current);
      }
    };

    window.addEventListener("resize", repositionTooltip);
    window.addEventListener("scroll", repositionTooltip, true);

    return () => {
      window.removeEventListener("resize", repositionTooltip);
      window.removeEventListener("scroll", repositionTooltip, true);
    };
  }, [activeTooltip, updateTooltipPosition]);

  const toggleTooltip = (
    type: "price" | "payment",
    trigger: HTMLButtonElement
  ) => {
    if (activeTooltip === type) {
      setActiveTooltip(null);
      return;
    }

    showTooltip(type, trigger);
  };

  const phoneNumber = PHONE_NUMBER || "";
  const title = `${hit.year || ""} ${hit.make || ""} ${hit.model || ""} ${hit.trim || ""}`.trim();
  const price = getEffectivePrice(hit.price, hit.special_price) ?? 0;
  const hasPriceDrop = isValidPriceDrop(hit.price, hit.special_price);
  const km = Number(hit.odometer) || 0;
  const drivetrain = hit.drivetrain || "N/A";
  const stock = hit.stock_no || "N/A";

  const isSold = Boolean(hit.status) && String(hit.status).toLowerCase() !== "instock";
  const isDealPending = hit.sub_status === "Deal Pending";

  const downPayment = isTestFinanceVehicle
    ? TEST_CASH_DOWN
    : Number(hit.downpayment ?? 0);
  const additionalFees = Number(hit.financing_additional_fees ?? 0);
  const interestRate = Number(hit.interest_rate);
  const termMonths = Number(hit.term);

  // State for payment details modal
  const [isPaymentDetailsOpen, setIsPaymentDetailsOpen] = useState(false);

  // Lock background scrolling while the Payment options popup is open
  useEffect(() => {
    if (activeTooltip !== "payment") return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyTouchAction = document.body.style.touchAction;

    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.touchAction = prevBodyTouchAction;
    };
  }, [activeTooltip]);

  const paymentFrequency = getPaymentFrequencyDetails(hit.payment_frequency);

  const paymentAmount = isTestFinanceVehicle
    ? TEST_BIWEEKLY_PAYMENT
    : calculatePayment(
        price,
        additionalFees,
        downPayment,
        interestRate,
        termMonths,
        paymentFrequency.paymentsPerYear
      );
  const isFinancingEnabled = Number(hit.financing_on) === 1;
  const hasFinancingDetails =
    isTestFinanceVehicle ||
    (isFinancingEnabled &&
      paymentAmount != null &&
      Number.isFinite(downPayment) &&
      downPayment >= 0);

  const defaultPlaceholder =
    DEFAULT_PLACEHOLDER_IMAGE ||
    `${SITE_CONFIG?.urls?.assetBaseUrl}/image/default-placeholder.jpg`;

  const imageUrls = useMemo(() => {
    if (!hit.image_urls) return [];
    return parseImageUrls(hit.image_urls, SITE_CONFIG?.urls?.assetBaseUrl || "");
  }, [hit.image_urls, SITE_CONFIG?.urls?.assetBaseUrl]);

  const [imgIndex, setImgIndex] = useState(0);
  const [hasImgError, setHasImgError] = useState(false);

  useEffect(() => {
    setImgIndex(0);
    setHasImgError(false);
  }, [hit.inventory_id, hit.id, hit.image_urls]);

  const imageSrc = useMemo(() => {
    if (hasImgError || imageUrls.length === 0) return defaultPlaceholder;
    return imageUrls[imgIndex] || defaultPlaceholder;
  }, [hasImgError, imageUrls, imgIndex, defaultPlaceholder]);

  const handleImageError = () => {
    if (imgIndex === 0 && imageUrls.length > 1) {
      setImgIndex(1);
    } else {
      setHasImgError(true);
    }
  };

  const slug = [hit.inventory_id ?? hit.id, hit.year, hit.make, hit.model, hit.trim]
    .filter(Boolean)
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const vehicleUrl = `/inventory/${slug}`;

  return (
    <>
      <div className="relative flex flex-col justify-between h-full flex-1 w-full bg-white border border-border-standard rounded-[20px] overflow-hidden group/card shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-md transition-shadow">
        {/* Clickable Card Body Area */}
        <Link href={vehicleUrl} className="flex flex-col flex-1 focus:outline-none">
          {/* Image & Badges - Full width edge-to-edge across the top of the card */}
          <div className="relative w-full aspect-[4/3] overflow-hidden rounded-t-[19px] bg-white">
            <Image
              src={imageSrc}
              alt={title}
              fill
              sizes="(max-width: 640px) 280px, (max-width: 1024px) 340px, 400px"
              onError={handleImageError}
              className={`w-full h-full object-cover transition-transform duration-500 group-hover/card:scale-105 ${
                isSold || isDealPending ? "grayscale opacity-80" : ""
              }`}
            />

            {isSold && (
              <div
                className={`absolute uppercase left-3 z-10 rounded-lg bg-sold-overlay px-3 py-1.5 text-[13px] font-medium leading-none text-white ${
                  isRecentlyViewedVehicle ? "top-14" : "top-3"
                }`}
              >
                Sold
              </div>
            )}

            {showRecentlyViewedBadge && isRecentlyViewedVehicle && (
              <div className="absolute top-3 left-3 z-10">
                <RecentlyViewedTag variant="inline" />
              </div>
            )}

            {isDealPending && (
              <div className="absolute top-6 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-lg bg-brand-green px-2.5 py-1.5 text-[12px] font-medium leading-none text-white shadow-sm whitespace-nowrap">
                Deal Pending
              </div>
            )}

            {/* Wishlist Button */}
            {isHydrated && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();

                  if (isInWishlist(inventoryId)) {
                    removeFromWishlist(inventoryId);
                  } else {
                    addToWishlist({
                      inventory_id: inventoryId,
                      title,
                      price,
                      odometer: km,
                      image_url: imageSrc,
                      year: Number(hit.year ?? 0),
                      make: String(hit.make ?? ""),
                      model: String(hit.model ?? ""),
                      trim: String(hit.trim ?? ""),
                      stock_no: stock,
                      drivetrain,
                      status: String(hit.status ?? "instock"),
                    });
                  }
                }}
                className="absolute top-3 right-3 p-1.5 cursor-pointer rounded-full bg-white/90 hover:bg-white transition-colors shadow-md z-20"
                aria-label={isInWishlist(inventoryId) ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart
                  className={`w-5 h-5 ${isInWishlist(inventoryId) ? "fill-brand-green stroke-none" : "stroke-gray-600"
                    } transition-colors`}
                />
              </button>
            )}
          </div>

          <div className={`mx-3 ${compact ? "mt-2 h-5" : "mt-3 h-[25px]"}`}>
            {!isSold && hasPriceDrop && hit?.vehicle_type?.toLowerCase() != "as-is" && (
              <div className="w-fit z-10 rounded-lg bg-brand px-2 py-1.5 text-[13px] font-medium leading-none text-white">
                Price drop
              </div>
            )}
          </div>

          {/* Details Body */}
          <div
            className={`flex flex-col flex-1 px-[15px] ${
              compact ? "pt-2" : "pt-3"
            } pb-0 text-start`}
          >
            <h3
              className={`${
                compact ? "text-[15px] leading-5" : "text-[16px] leading-[22px]"
              } font-[600] text-foreground line-clamp-2`}
            >
              {title}
            </h3>

            {/* Mileage & Stock */}
            <p
              className={`text-[14px] text-gray-700/80 leading-[14px] ${
                compact ? "mt-1" : "mt-[10px]"
              }`}
            >
              {km.toLocaleString()} KM {drivetrain && drivetrain !== "N/A" && <>&bull; {drivetrain}</>}
            </p>

            {/* Price Selection / Call for price */}
            <div
              ref={tooltipRef}
              className={compact ? "py-2" : "py-4"}
            >
              {!isSold ? (
                hit?.vehicle_type?.toLowerCase() === "as-is" ? (
                  <div className="text-[20px] w-full font-semibold text-foreground leading-none">
                    <div className="flex justify-between items-center w-full mb-3">
                        <span className="flex items-center gap-1 text-price-green">
                          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                            />
                          </svg>
                          <span>Call for price</span>
                        </span>
                    </div>
                  </div>
                ) : price > 0 ? (
                  <div className="w-full">
                    {/* Price & Tooltip */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 min-w-0">
                        <PriceDrop
                          price={hit.price}
                          specialPrice={hit.special_price}
                          className={`${
                            compact ? "text-[21px]" : "text-[23px]"
                          } font-extrabold leading-none text-price-black`}
                        />

                        <div className="relative group shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              if (hoveredTooltipRef.current === "price") {
                                showTooltip("price", e.currentTarget);
                              } else {
                                toggleTooltip("price", e.currentTarget);
                              }
                            }}
                            onPointerEnter={(e) => {
                              hoveredTooltipRef.current = "price";
                              showTooltip("price", e.currentTarget);
                            }}
                            onPointerLeave={(e) => {
                              hoveredTooltipRef.current = null;
                              setActiveTooltip((prev) =>
                                prev === "price" ? null : prev
                              );
                            }}
                            aria-label="Price information"
                            className="flex items-center justify-center p-0.5"
                          >
                            <InfoIcon />
                          </button>

                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-[20px] w-full font-semibold leading-none">
                    <div className="flex items-center gap-1 text-price-green pb-2">
                      <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                        />
                      </svg>
                      <span>Call for price</span>
                    </div>
                  </div>
                )
              ) : null}

              {/* Bi-weekly & Down Payment Section */}
              {!isSold && hasFinancingDetails && (
                <>
                  <p className="text-[14px] text-gray-700/80 leading-[14px] mt-[5px] flex justify-start items-center gap-1">
                    {formatCurrency(paymentAmount!)}/{paymentFrequency.label} estimated
                    <span className="relative group shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setActiveTooltip("payment");
                          setIsPaymentDetailsOpen(true);
                        }}
                        aria-label="Payment information"
                        className="flex items-center justify-center p-0.5"
                      >
                        <InfoIcon />
                      </button>

                    </span>
                  </p>

                  <p className="text-[14px] text-gray-700/80 leading-[14px] mt-[4px]">
                    {formatCashDown(downPayment)} cash down
                  </p>
                </>
              )}

              <p
                className={`text-[12px] ${
                  compact ? "mb-1" : "mb-2"
                } font-light text-gray-500 mt-1`}
              >
              Stock #: <StockNumber stockNumber={stock} className="font-semibold" />
            </p>
            </div>

            
          </div>
        </Link>

        {/* Action Buttons */}
        {!isSold && !isDealPending && (
          <div
            className={`w-full rounded-[12px] ${
              compact ? "mb-2" : "mb-3"
            } px-3 mt-auto flex gap-2`}
          >
            <a
              href={phoneNumber ? `tel:${phoneNumber}` : "#"}
              className={`cursor-pointer flex-1 text-center rounded-[10px] sm:rounded-[12px] text-gray-800 bg-white hover:bg-gray-100 ${
                compact ? "py-2" : "py-[10px]"
              } text-[14px] sm:text-[15px] font-medium transition-colors border border-gray-300 flex items-center justify-center gap-1`}
            >
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
              <span>Call</span>
            </a>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className={`cursor-pointer flex-[2] text-center rounded-[10px] sm:rounded-[12px] text-white ${
                compact ? "py-2" : "py-[10px]"
              } text-[14px] sm:text-[15px] font-medium hover:opacity-90 transition-opacity bg-brand border border-brand-green2`}
            >
              Check availability
            </button>
          </div>
        )}
      </div>

      {activeTooltip === "payment" && typeof document !== "undefined"
        ? createPortal(
            <div className="fixed inset-0 z-[10000] flex items-end bg-black/50 sm:hidden">
              <button
                type="button"
                aria-label="Close payment options"
                className="absolute inset-0"
                onClick={() => setActiveTooltip(null)}
              />
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="payment-options-title"
                className="relative w-full rounded-t-[24px] bg-white px-5 pb-6 pt-4 shadow-2xl"
              >
                <div className="mb-5 flex items-center justify-between">
                  <h2 id="payment-options-title" className="text-[22px] font-bold text-gray-900">
                    Payment options
                  </h2>
                  <button
                    type="button"
                    aria-label="Close payment options"
                    onClick={() => {
                      setActiveTooltip(null);
                      setIsPaymentDetailsOpen(false);
                    }}
                    className="flex h-8 w-8 items-center cursor-pointer justify-center rounded-full hover:bg-gray-100 text-gray-400 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div>
                  <h3 className="text-[16px] font-semibold text-gray-900">Cash</h3>
                  <p className="mt-2 text-[27px] font-bold text-gray-900">
                    {formatCurrency(price)}
                  </p>
                  <p className="mt-1 text-[13px] leading-5 text-black/50">
                    Excl. HST &amp; Licensing
                  </p>
                </div>

                <div className="mt-5 pt-5">
                  <h3 className="text-[16px] font-semibold text-gray-900">Financing</h3>
                  <p className="mt-2 text-[27px] font-bold text-gray-900">
                    Est. {formatCurrency(paymentAmount!)}/{paymentFrequency.label}
                  </p>
                  <p className="mt-1 text-[13px] leading-5 text-black/50">
                    Excl. HST &amp; Licensing
                  </p>
                  <p className="mt-2 text-[13px] leading-4 text-black/50">
                    Estimate based on a {termMonths}-month term with an APR of{" "}
                    {interestRate}% and {formatCashDown(downPayment)} down.
                  </p>
                  <p className="mt-1.5 text-[13px] leading-5 text-black/50">
                    Essential Package available for purchase when financing.
                  </p>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}

      {activeTooltip === "payment" && isPaymentDetailsOpen && typeof document !== "undefined"
        ? createPortal(
            <div className="fixed inset-0 z-[10000] hidden bg-black/50 sm:flex items-center justify-center p-4">
              <button
                type="button"
                aria-label="Close payment options"
                className="absolute inset-0"
                onClick={() => {
                  setActiveTooltip(null);
                  setIsPaymentDetailsOpen(false);
                }}
              />
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="payment-options-title-desktop"
                className="relative bg-white rounded-[20px] px-5 py-5 shadow-2xl max-w-[460px] w-full"
              >
                <div className="mb-5 flex items-center justify-between">
                  <h2 id="payment-options-title-desktop" className="text-[22px] font-bold text-gray-900">
                    Payment options
                  </h2>
                  <button
                    type="button"
                    aria-label="Close payment options"
                    onClick={() => {
                      setActiveTooltip(null);
                      setIsPaymentDetailsOpen(false);
                    }}
                    className="flex h-8 w-8 items-center cursor-pointer justify-center rounded-full text-gray-400 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div>
                  <h3 className="text-[16px] font-semibold text-gray-900">Cash</h3>
                  <p className="mt-2 text-[27px] font-bold text-gray-900">
                    {formatCurrency(price)}
                  </p>
                  <p className="mt-1 text-[13px] leading-5 text-black/50">
                    Excl. HST &amp; Licensing.
                  </p>
                </div>

                <div className="mt-5 pt-3">
                  <h3 className="text-[16px] font-semibold text-gray-900">Financing</h3>
                  <p className="mt-2 text-[27px] font-bold text-gray-900">
                    Est. {formatCurrency(paymentAmount!)}/{paymentFrequency.label}
                  </p>
                  <p className="mt-1 text-[13px] leading-5 text-black/50">
                    Excl. HST &amp; Licensing.
                  </p>
                  <p className="mt-2 text-[13px] leading-4 text-black/50">
                    Estimate based on a {termMonths}-month term with an APR of{" "}
                    {interestRate}% and {formatCashDown(downPayment)} down.
                  </p>
                  <p className="mt-1.5 text-[13px] leading-5 text-black/50">
                    Essential Package available for purchase when financing.
                  </p>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}

      {activeTooltip === "price" && tooltipPosition && typeof document !== "undefined"
        ? createPortal(
            <div
              role="tooltip"
              className={`fixed z-[10000] hidden w-[240px] max-w-[calc(100vw-32px)] rounded-lg bg-black px-3 py-2.5 text-xs leading-5 text-white shadow-xl sm:block sm:text-sm ${
                tooltipPosition.placement === "above" ? "-translate-y-full" : ""
              }`}
              style={{
                top: tooltipPosition.top,
                left: tooltipPosition.left,
              }}
            >
              Price does not include taxes and licensing fees.
              <span
                className="absolute h-2.5 w-2.5 rotate-45 bg-black"
                style={{
                  left: tooltipPosition.arrowLeft - 5,
                  ...(tooltipPosition.placement === "above"
                    ? { bottom: -5 }
                    : { top: -5 }),
                }}
              />
            </div>,
            document.body
          )
        : null}

      {/* Availability Modal */}
      <MessageModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} vehicle={hit} />
    </>
  );
};