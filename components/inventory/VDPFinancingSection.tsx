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

  if (!isFinancingEnabled) {
    return null;
  }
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
        <p className="hidden md:block w-fit rounded-xl px-2 text-[16px] font-semibold text-black bg-brand-green-medium/40">
          Pay {paymentFrequency.label}
        </p>

        <p className="md:mt-2 text-[30px] sm:text-[34px] flex items-center gap-2 font-bold tracking-tight text-black leading-none">
          <span>
            Est. {formatCurrency(paymentAmount ?? 0)}/{paymentFrequency.shortLabel}
          </span>
          <InfoIcon paymentFrequency={paymentFrequency.label} />
        </p>

        <p className="mt-2 text-[14px] font-normal text-[#526071]">
          {interestRate}% APR • {termMonths} mos. • {formatCurrency(downPayment)} down
        </p>

        <div className="mt-3 space-y-3 text-[14px] font-normal text-black">
          <p className="flex items-center gap-3">
            <Check className="h-4.5 w-4.5 text-[#00A651] shrink-0" />
            Over 99% get pre-qualified
          </p>
          <p className="flex items-center gap-3">
            <Zap className="h-4.5 w-4.5 text-[#00A651] shrink-0" />
            Takes less than 3 minutes to get results
          </p>
          <p className="flex items-center gap-3">
            <Hand className="h-4.5 w-4.5 text-[#00A651] shrink-0" />
            All credit types welcome
          </p>
        </div>
      </div>

      <div className="mt-6">
        <QueryParamLink
          href={`/finance?inventory_id=${inventoryId}`}
          className="block w-full rounded-full bg-brand px-5 py-3.5 text-center text-[15px] font-semibold text-white hover:opacity-90 transition-opacity"
        >
          Get pre-qualified
        </QueryParamLink>
        <p className="mt-2.5 text-center text-[14px] font-normal text-[#526071]">
          No impact to your credit
        </p>
      </div>
    </div>
  );

  const cashColumn = (
    <div className="flex flex-col justify-between h-full">
      <div>
        <p className="hidden md:block w-fit rounded-xl px-2 text-[16px] font-semibold text-black bg-brand-green-medium/40">
          Pay cash
        </p>

        <p className="md:mt-2 text-[30px] sm:text-[34px] font-bold tracking-tight text-black leading-none">
          {formatCurrency(cashTotal)}
        </p>

        <p className="mt-1.5 text-[14px] font-normal text-[#526071]">
          Plus taxes and licensing fee*
        </p>

        <div className="mt-3 space-y-3 text-[14px] font-normal text-black">
          <p className="flex items-center gap-3">
            <Tag className="h-4.5 w-4.5 text-[#00A651] shrink-0" />
            Zero dealer fees
          </p>
          <p className="flex items-center gap-3">
            <ShieldCheck className="h-4.5 w-4.5 text-[#00A651] shrink-0" />
            Zero hidden charges
          </p>
          <p className="flex items-center gap-3">
            <Database className="h-4.5 w-4.5 text-[#00A651] shrink-0" />
            Zero surprises
          </p>
        </div>
      </div>

      <div className="md:pb-[26px] mt-5 md:mt-0">
        <button
          type="button"
          onClick={() => setIsRequestInfoOpen(true)}
          className="block w-full cursor-pointer rounded-full bg-brand px-5 py-3.5 text-center text-[15px] font-semibold text-white hover:opacity-90 transition-opacity"
        >
          Request Info
        </button>
      </div>
    </div>
  );

  return (
    <section className="w-full mt-8 font-sans">
      <h2 className="text-[22px] font-semibold text-black mb-[30px]">
        Cardora Transparent Pricing
      </h2>

      {/* Mobile / Responsive Pill Tab Switcher (< md) */}
      <div className="mb-4 grid grid-cols-2 rounded-full bg-[#F2F4F7] p-1 md:hidden">
        <button
          type="button"
          onClick={() => setPaymentType("finance")}
          className={`rounded-full px-3 py-2.5 cursor-pointer text-[14px] font-semibold transition-all ${
            paymentType === "finance"
              ? "bg-white text-[#00A651] border border-[#00A651] shadow-sm"
              : "text-[#526071] border border-transparent"
          }`}
        >
          Pay {paymentFrequency.label}
        </button>
        <button
          type="button"
          onClick={() => setPaymentType("cash")}
          className={`rounded-full px-3 py-2.5 cursor-pointer text-[14px] font-semibold transition-all ${
            paymentType === "cash"
              ? "bg-white text-[#00A651] border border-[#00A651] shadow-sm"
              : "text-[#526071] border border-transparent"
          }`}
        >
          Pay cash
        </button>
      </div>

      {/* Main Card */}
      <div className="w-full rounded-[24px] border border-gray-200 bg-white p-6 sm:p-8 shadow-sm">
        {/* Mobile: Active Tab Content */}
        <div className="md:hidden">
          {paymentType === "finance" ? financeColumn : cashColumn}
        </div>

        {/* Desktop: Side-by-side 2-Column Layout */}
        <div className="hidden md:grid md:grid-cols-2">
          <div className="md:pr-8 md:border-r md:border-gray-200">
            {financeColumn}
          </div>
          <div className="md:pl-8">{cashColumn}</div>
        </div>
      </div>

      <MessageModal
        isOpen={isRequestInfoOpen}
        onClose={() => setIsRequestInfoOpen(false)}
        vehicle={vehicle}
      />
    </section>
  );
}
