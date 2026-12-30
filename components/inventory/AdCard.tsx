"use client";

import Image from "next/image";
import {
  Tag,
  CreditCard,
  ShieldCheck,
  CarFront,
  ArrowLeftRight,
  ArrowRight,
} from "lucide-react";
import certifiedWhiteEv from "@/assets/cars/certified-white-ev.png";
import tradeInWhiteVw from "@/assets/cars/tradein-white-vw.png";
import AdCard3 from "@/assets/icons/ad-card-3.jpg";
import { setQueryParams } from "@/utils/queryParams";

const CardShell = ({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => (
  <div
    className={`relative flex flex-col h-full w-full overflow-hidden rounded-[23px] border border-[#E8EAED] bg-white ${className}`}
  >
    {children}
  </div>
);

const EssentialShieldBadge = ({
  value,
  label,
}: {
  value: string;
  label: string;
}) => (
  <div className="relative flex h-[54px] w-[50px] shrink-0 items-center justify-center">
    <svg
      viewBox="0 0 56 62"
      className="h-full w-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.18)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`shield-bg-${value}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6B7280" />
          <stop offset="45%" stopColor="#2A2F35" />
          <stop offset="100%" stopColor="#111315" />
        </linearGradient>
      </defs>
      {/* Outer metallic border */}
      <path
        d="M28 2L51 11V29C51 44.5 40.5 55.5 28 60C15.5 55.5 5 44.5 5 29V11L28 2Z"
        fill="#1F2429"
        stroke="#9CA3AF"
        strokeWidth="2.5"
      />
      {/* Inner dark body */}
      <path
        d="M28 6L47 13.5V29C47 41.8 38.4 51.4 28 55.4C17.6 51.4 9 41.8 9 29V13.5L28 6Z"
        fill={`url(#shield-bg-${value})`}
      />
      {/* Green divider bar */}
      <rect x="13" y="34" width="30" height="2.4" rx="1.2" fill="#22C55E" />
    </svg>
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-0.5 text-white">
      <span className="text-[14px] font-extrabold leading-none tracking-[-0.02em]">
        {value}
      </span>
      <span className="mt-1.5 text-[7.5px] font-bold uppercase tracking-[0.06em] text-white/95">
        {label}
      </span>
    </div>
  </div>
);

/* -------------------------------------------------------------------------
   1) Finance ad — links to Financing page
------------------------------------------------------------------------- */

export const FinanceAdCard = () => {
  const financeUrl = "/financing";

  const features = [
    {
      icon: Tag,
      title: "One Price.",
      description: "The price you see is the price you pay.",
    },
    {
      icon: CreditCard,
      title: "Cash or Finance.",
      description: "Same great price, your way.",
    },
    {
      icon: ShieldCheck,
      title: "No Hidden Dealer Fees.",
      description: "No surprise admin, doc, or finance fees.",
    },
  ];

  return (
    <CardShell className="px-5 pt-5 pb-5 sm:px-5">
      {/* Heading */}
      <h3 className="text-[26px] sm:text-[28px] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#0A0A0A]">
        The way car buying
        <br />
        <span className="italic">should be.</span>
      </h3>

      {/* Centered Vehicle Cutout */}
      <div className="my-3 flex items-center justify-center">
        <div className="w-[82%] max-w-[235px]">
          <Image
            src={certifiedWhiteEv}
            alt="Modern white electric SUV"
            className="h-auto w-full object-contain drop-shadow-[0_10px_16px_rgba(0,0,0,0.12)]"
          />
        </div>
      </div>

      {/* Features */}
      <div className="flex flex-col gap-3 mt-8">
        {features.map(({ icon: Icon, title, description }) => (
          <div key={title} className="flex items-start gap-3">
            <Icon
              className="mt-0.5 h-6 w-6 shrink-0 text-[#111111]"
              strokeWidth={1.9}
            />
            <div className="min-w-0">
              <h4 className="text-[15px] font-bold leading-snug text-[#0A0A0A]">
                {title}
              </h4>
              <p className="text-[12px] leading-[1.35] text-[#52525B]">
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="mt-auto pt-5">
        <button
          type="button"
          onClick={() => {
            window.location.href = setQueryParams(financeUrl);
          }}
          className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0A0A0A] px-5 text-[14.5px] font-bold text-white transition-colors duration-200 hover:bg-[#1F2937]"
        >
          <span>Get Pre-Qualified</span>
          <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>
    </CardShell>
  );
};

/* -------------------------------------------------------------------------
   2) Trade-In ad — links to Trade-In page
------------------------------------------------------------------------- */

export const TradeInAdCard = () => {
  const tradeInUrl = "/trade-in-my-car";

  return (
    <CardShell className="px-5 pt-5 pb-5 text-left">
      {/* Heading */}
      <div>
        <h3 className="text-[28px] sm:text-[30px] font-black leading-[1.03] tracking-[-0.035em] text-[#0A0A0A]">
          Get Your
          <br />
          Trade-In Value
        </h3>

        <p className="mx-1 mt-2 max-w-[260px] text-[13.5px] leading-[1.38] font-normal text-[#6B7280]">
          Find out what your current vehicle is worth in minutes.
        </p>
      </div>

      {/* Centered Vehicle Cutout */}
      <div className="my-3.5 flex items-center justify-center">
        <div className="w-[88%] max-w-[250px]">
          <Image
            src={tradeInWhiteVw}
            alt="Trade in your current vehicle"
            className="h-auto w-full object-contain"
          />
        </div>
      </div>

      {/* 3-Column Benefits Row */}
      <div className="grid grid-cols-3 items-stretch pt-0.5">
        <div className="flex flex-col items-center justify-start px-1.5 text-center">
          <CarFront className="mb-1.5 h-9 w-9 text-[#111111]" strokeWidth={1.8} />
          <p className="text-[13px] font-extrabold leading-[1.15] text-[#0A0A0A]">
            70,000+
          </p>
          <p className="mt-0.5 text-[10px] font-bold leading-[1.2] text-[#0A0A0A]">
            Cars Purchased
          </p>
        </div>

        <div className="flex flex-col items-center justify-start border-x border-[#DCDDE2] px-1.5 text-center">
          <Tag className="mb-1.5 h-8 w-8 text-[#111111]" strokeWidth={1.8} />
          <p className="text-[11px] font-bold leading-[1.22] text-[#18181B]">
            Get a Real
            <br />
            Market Value
          </p>
        </div>

        <div className="flex flex-col items-center justify-start px-1.5 text-center">
          <ArrowLeftRight
            className="mb-1.5 h-8 w-8 text-[#111111]"
            strokeWidth={1.8}
          />
          <p className="text-[11px] font-bold leading-[1.22] text-[#18181B]">
            Use It Toward
            <br />
            Your Next
            <br />
            Vehicle
          </p>
        </div>
      </div>

      {/* CTA */}
      <div className="mt-auto pt-4">
        <button
          type="button"
          onClick={() => {
            window.location.href = setQueryParams(tradeInUrl);
          }}
          className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0A0A0A] px-5 text-[14.5px] font-bold text-white transition-colors duration-200 hover:bg-[#1F2937]"
        >
          <span>Value Your Trade-In</span>
          <ArrowRight className="h-4 w-4" strokeWidth={2.4} />
        </button>
      </div>
    </CardShell>
  );
};

/* -------------------------------------------------------------------------
   3) Essential Package ad — links to Protection Plans page
------------------------------------------------------------------------- */

export const EssentialPackageAdCard = () => {
  const features = [
    {
      value: "150",
      label: "POINT",
      title: "Optimum Safety Certification",
      description: "A higher safety standard for added peace of mind.",
    },
    {
      value: "120",
      label: "DAY",
      title: "120-Day Warranty",
      description: "Coverage you can count on.",
    },
    {
      value: "24",
      label: "HOUR",
      title: "24-Hour Roadside Assistance",
      description: "Help when you need it, anywhere in Canada.",
    },
    {
      value: "10",
      label: "DAY",
      title: "10-Day Exchange Program",
      description: "Love it or exchange it within 10 days.",
    },
  ];

  return (
    <CardShell className="px-5 pt-5 pb-5 sm:px-4">
      {/* Heading */}
      <h3 className="text-start text-[25px] sm:text-[26px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#0A0A0A]">
        The <span className="italic">Essential</span> Package
      </h3>

      {/* Features List */}
      <div className="mt-10 flex flex-col gap-3">
        {features.map(({ value, label, title, description }) => (
          <div key={title} className="flex items-center gap-3">
            <EssentialShieldBadge value={value} label={label} />
            <div className="min-w-0">
              <h4 className="text-[15px] font-bold leading-snug text-[#0A0A0A]">
                {title}
              </h4>
              <p className="mt-0.5 text-[13px] leading-[1.32] text-[#52525B]">
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="mt-auto">
        <button
          type="button"
          onClick={() => {
            window.location.href = setQueryParams("/protection-plans");
          }}
          className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0A0A0A] px-5 text-[14.5px] font-bold text-white transition-colors duration-200 hover:bg-[#1F2937]"
        >
          <span>Learn More</span>
          <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>
    </CardShell>
  );
};

/* -------------------------------------------------------------------------
   4) Legacy Certified deals card (kept for export compatibility)
------------------------------------------------------------------------- */
export const GreatDealsAdCard = () => {
  return (
    <CardShell className="bg-white text-[#0B1A30] justify-center items-center gap-4 px-6 py-8 text-center border border-gray-200 rounded-2xl shadow-sm">
      <div className="w-full flex items-center justify-center my-4 bg-white">
        <img
          src={AdCard3?.src}
          alt="Cardora Certified"
          className="w-72 h-auto object-contain transform -rotate-12 bg-white transition-transform duration-300"
        />
      </div>

      <h3 className="text-[22px] font-bold tracking-tight text-[#051329] leading-[26px] flex items-center justify-center gap-1.5 flex-wrap">
        <span>Every vehicle you see is Cardora Certified.</span>
      </h3>

      <p className="text-[14px] text-gray-500 leading-snug max-w-[250px] mx-auto">
        Thoroughly inspected and serviced by our certified technicians.
      </p>
    </CardShell>
  );
};

/* -------------------------------------------------------------------------
   Ordered list used by the grid interleaving logic in InventoryView.tsx.
   Index 0 -> Finance, 1 -> Trade-In, 2 -> Essential Package.
------------------------------------------------------------------------- */
export const AD_CARDS: React.ComponentType[] = [
  FinanceAdCard,
  TradeInAdCard,
  EssentialPackageAdCard,
];
