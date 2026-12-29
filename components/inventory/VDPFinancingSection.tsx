"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { Check, Zap, Hand, Tag, ShieldCheck,Database } from "lucide-react";
import QueryParamLink from "@/components/common/QueryParamLink";
import { MessageModal } from "@/components/inventory/VehicleInfo";
import { calculatePayment } from "@/lib/payment";
import { getEffectivePrice } from "@/utils/pricing";

const formatCurrency = (amount: number) =>
  Math.floor(amount).toLocaleString("en-CA", {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

const getPaymentFrequencyDetails = (frequency?: string) => {
  const normalizedFrequency = frequency?.trim().toLowerCase();

  switch (normalizedFrequency) {
    case "bi-weekly":
    case "biweekly":
    case "bi weekly":
      return {
        label: "biweekly",
        shortLabel: "biweekly",
        paymentsPerYear: 26,
      };

    case "weekly":
      return {
        label: "weekly",
        shortLabel: "weekly",
        paymentsPerYear: 52,
      };

    case "monthly":
      return {
        label: "monthly",
        shortLabel: "mo",
        paymentsPerYear: 12,
      };

    case "yearly":
    case "annually":
    case "annual":
      return {
        label: "yearly",
        shortLabel: "yr",
        paymentsPerYear: 1,
      };

    default:
      return {
        label: "biweekly",
        shortLabel: "biweekly",
        paymentsPerYear: 26,
      };
  }
};

const InfoIcon = ({ paymentFrequency }: { paymentFrequency: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<{
    top: number;
    left: number;
    placement: "above" | "below";
  } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const tooltipWidth = Math.min(240, Math.max(0, window.innerWidth - 32));
    const center = rect.left + rect.width / 2;
    const left = Math.max(
      16,
      Math.min(center - tooltipWidth / 2, window.innerWidth - tooltipWidth - 16)
    );
    const placement = rect.top >= 100 ? "above" : "below";

    setPosition({
      top: placement === "above" ? rect.top - 8 : rect.bottom + 8,
      left,
      placement,
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isOpen, updatePosition]);

  return (
    <div className="relative inline-flex items-center">
      <button
        ref={triggerRef}
        type="button"
        aria-label="Estimated payment information"
        aria-expanded={isOpen}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        className="inline-flex items-center justify-center p-0.5 cursor-pointer"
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

      {isOpen &&
        position &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="tooltip"
            className={`fixed z-[10000] w-[240px] max-w-[calc(100vw-32px)] rounded-lg bg-black px-3 py-2 text-[13px] font-normal leading-snug tracking-wide text-white shadow-lg pointer-events-none ${
              position.placement === "above" ? "-translate-y-full" : ""
            }`}
            style={{
              top: position.top,
              left: position.left,
            }}
          >
            Estimated {paymentFrequency} payment. Taxes and licensing fees are not included.
          </div>,
          document.body
        )}
    </div>
  );
};

export default function VDPFinancingSection({ vehicle }: { vehicle: any }) {
  const [paymentType, setPaymentType] = useState<"finance" | "cash">("finance");
  const [isRequestInfoOpen, setIsRequestInfoOpen] = useState(false);

  const effectivePrice = getEffectivePrice(vehicle?.price, vehicle?.special_price) ?? 0;
  const inventoryId = String(vehicle?.id || vehicle?.inventory_id || "");
  const isTestFinanceVehicle = inventoryId === "";
  const isFinancingEnabled =
    isTestFinanceVehicle || Number(vehicle?.financing_on) === 1;

  const downPayment = isTestFinanceVehicle
    ? 5000
    : Number(vehicle?.downpayment ?? 0);
  const additionalFees = Number(vehicle?.financing_additional_fees ?? 0);
  const interestRate = Number(vehicle?.interest_rate);
  const termMonths = Number(vehicle?.term);

  const paymentFrequency = getPaymentFrequencyDetails(vehicle?.payment_frequency);

  const paymentAmount = isTestFinanceVehicle
    ? 149
    : calculatePayment(
        effectivePrice,
        additionalFees,
        downPayment,
        interestRate,
        termMonths,
        paymentFrequency.paymentsPerYear
      );

  const cashTotal = effectivePrice + (additionalFees > 0 ? additionalFees : 0);

  const financeColumn = (
    <div className="flex flex-col justify-between h-full">
      <div>
        <p className="text-[13px] text-white w-fit px-2 py-1 rounded-lg mb-2 bg-brand">
          Pay {paymentFrequency.label}
        </p>

        <p className="md:mt-2 text-[30px] sm:text-[34px] flex items-center gap-2 font-bold tracking-tight text-black leading-none">
          <span>
            Est. {formatCurrency(paymentAmount ?? 0)}/{paymentFrequency.shortLabel}
          </span>
          <InfoIcon paymentFrequency={paymentFrequency.label} />
        </p>

        <p className="mt-2 text-[13px] font-normal text-[#6B7280]">
          {interestRate}% APR · {termMonths} mos. · {formatCurrency(downPayment)} down
        </p>

        <ul className="mt-5 space-y-2.5 text-[14px] font-normal text-[#374151]">
          <li className="flex items-center gap-2.5">
            <Check className="h-4 w-4 text-[#111111] shrink-0" strokeWidth={2.2} />
            Over 99% get pre-qualified
          </li>
          <li className="flex items-center gap-2.5">
            <Zap className="h-4 w-4 text-[#111111] shrink-0" strokeWidth={2} />
            Takes less than 3 minutes to get results
          </li>
          <li className="flex items-center gap-2.5">
            <Hand className="h-4 w-4 text-[#111111] shrink-0" strokeWidth={2} />
            All credit types welcome
          </li>
        </ul>
      </div>

      <div className="mt-6">
        <QueryParamLink
          href={`/finance?inventory_id=${inventoryId}`}
          className="inline-flex h-10 w-full sm:w-auto items-center justify-center rounded-lg border border-[#D1D5DB] bg-white px-6 text-[14px] font-medium text-[#111111] transition-colors hover:bg-[#F3F4F6]"
        >
          Get pre-qualified
        </QueryParamLink>
        
      </div>
    </div>
  );

  const cashColumn = (
    <div className="flex flex-col justify-between h-full">
      <div>
        <p className="text-[13px] text-white w-fit px-2 py-1 rounded-lg mb-2 bg-brand">
          Pay cash
        </p>

        <p className="mt-1.5 text-[28px] sm:text-[32px] font-bold tracking-tight text-[#111111] leading-none">
          {formatCurrency(cashTotal)}
        </p>

        <p className="mt-2 text-[13px] font-normal text-[#6B7280]">
          Plus taxes and licensing fee*
        </p>

        <div className="mt-5 divide-y divide-[#E5E7EB] border-t border-b border-[#E5E7EB] text-[14px]">
          <div className="flex items-center justify-between py-2">
            <span className="text-[#4B5563] flex items-center gap-2">
              <Tag className="h-4 w-4 text-[#111111]" strokeWidth={1.8} />
              Dealer fees
            </span>
            <span className="font-medium text-[#111111]">$0</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-[#4B5563] flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#111111]" strokeWidth={1.8} />
              Hidden charges
            </span>
            <span className="font-medium text-[#111111]">$0</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="font-semibold text-[#111111] flex items-center gap-2">
              <Database className="h-4 w-4 text-[#111111]" strokeWidth={1.8} />
              Cash price
            </span>
            <span className="font-semibold text-[#111111]">
              {formatCurrency(cashTotal)}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <button
          type="button"
          onClick={() => setIsRequestInfoOpen(true)}
          className="inline-flex h-10 w-full sm:w-auto cursor-pointer items-center justify-center rounded-lg bg-brand px-6 text-[14px] font-medium text-white transition-colors hover:bg-[#262626]"
        >
          Request Info
        </button>
      </div>
    </div>
  );

  return (
    <section className="w-full font-sans mb-12 sm:mb-0">
      <div className="flex flex-col gap-6">
        <h2 className="text-[20px] font-semibold tracking-[-0.015em] text-[#111111] leading-tight">
          Cardora Transparent Pricing
        </h2>

        {isFinancingEnabled ? (
          <>
            {/* Mobile / Responsive Pill Tab Switcher (< md) */}
            <div className="grid grid-cols-2 rounded-full bg-[#F3F4F6] p-1 md:hidden">
              <button
                type="button"
                onClick={() => setPaymentType("finance")}
                className={`rounded-full px-3 py-2 cursor-pointer text-[13px] font-semibold transition-all ${
                  paymentType === "finance"
                    ? "bg-white text-[#111111] shadow-xs"
                    : "text-[#6B7280]"
                }`}
              >
                Pay {paymentFrequency.label}
              </button>
              <button
                type="button"
                onClick={() => setPaymentType("cash")}
                className={`rounded-full px-3 py-2 cursor-pointer text-[13px] font-semibold transition-all ${
                  paymentType === "cash"
                    ? "bg-white text-[#111111] shadow-xs"
                    : "text-[#6B7280]"
                }`}
              >
                Pay cash
              </button>
            </div>

            {/* Mobile: Single Soft-Gray Card */}
            <div className="md:hidden rounded-[20px] bg-[#F5F5F6] p-5 sm:p-6">
              {paymentType === "finance" ? financeColumn : cashColumn}
            </div>

            {/* Desktop: Evercars 2 Separate Soft-Gray Rounded Cards */}
            <div className="hidden md:grid md:grid-cols-2 gap-4">
              <div className="rounded-[20px] bg-[#F5F5F6] p-6">
                {financeColumn}
              </div>
              <div className="rounded-[20px] bg-[#F5F5F6] p-6">
                {cashColumn}
              </div>
            </div>
          </>
        ) : (
          /* Financing off: Always show Cash block only */
          <div className="rounded-[20px] bg-[#F5F5F6] p-5 sm:p-6">
            {cashColumn}
          </div>
        )}
      </div>

      <MessageModal
        isOpen={isRequestInfoOpen}
        onClose={() => setIsRequestInfoOpen(false)}
        vehicle={vehicle}
      />
    </section>
  );
}
