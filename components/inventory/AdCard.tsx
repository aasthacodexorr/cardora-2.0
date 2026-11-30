"use client";
import AdCard1 from '@/assets/icons/ad-card-1.jpg'
import AdCard2 from '@/assets/icons/ad-card-2.jpg'
import AdCard3 from '@/assets/icons/ad-card-3.jpg'
import { setQueryParams } from "@/utils/queryParams";
import {
  Tag,
  CreditCard,
  ShieldCheck,
  Award,
  Truck,
  RefreshCw,
  Timer,
  Handshake,
} from "lucide-react";



const CardShell = ({
  onClick,
  className = "",
  children,
}: {
  onClick: () => void;
  className?: string;
  children: React.ReactNode;
}) => (
  <div
    role="button"
    tabIndex={0}
    onClick={onClick}
    onKeyDown={(e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onClick();
      }
    }}
    className={`relative block h-full min-h-[460px] lg:min-h-[460px] overflow-hidden rounded-[23px] border border-[#E6EDE9] bg-white shadow-[0_3px_15px_rgba(0,0,0,0.07)] cursor-pointer ${className}`}
  >
    {children}
  </div>
);


/* -------------------------------------------------------------------------
   1) Finance ad — Carvana-style wordmark, green theme, links to Finance page
------------------------------------------------------------------------- */

export const FinanceAdCard = () => {
  const financeUrl = "/financing";

  return (
    <CardShell
      onClick={() => {
        window.location.href = setQueryParams(financeUrl);
      }}
      className="relative min-h-[500px] lg:min-h-[120px] justify-start items-stretch bg-[#F5FAF8] text-[#10213A] px-5 py-4 shadow-[0_2px_12px_rgba(0,0,0,0.07)] border border-[#E2ECE8] rounded-[20px]"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#F8FCFA] via-[#F3FAF7] to-[#EAF8F2] pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 flex flex-col h-full w-full">

        {/* Heading */}
        <div className="mb-7">
          <h3 className="text-[25px] leading-[1.08] font-extrabold tracking-[-0.8px] text-[#10213A]">
            The way car buying
            <br />
            <span className="relative inline-block italic">
              should be.
              <svg
                className="absolute -bottom-[9px] left-0 w-[95%] h-[9px]"
                viewBox="0 0 180 12"
                fill="none"
                preserveAspectRatio="none"
              >
                <path
                  d="M2 9C48 3 115 1 177 5"
                  stroke="#00A651"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h3>
        </div>

        {/* Features */}
        <div className="flex flex-col gap-5">

          {/* Feature 1 */}
          <div className="flex items-center gap-3">
            <div className="w-[52px] h-[52px] shrink-0 rounded-[10px] bg-white/80 flex items-center justify-center">
              <Tag
                size={29}
                strokeWidth={2.1}
                className="text-[#00A651]"
              />
            </div>

            <div className="min-w-0">
              <h4 className="text-[16px] font-bold leading-tight text-[#10213A]">
                One Price.
              </h4>
              <p className="mt-1 text-[11px] leading-[1.35] text-[#586476]">
                The price you see is the price you pay.
              </p>
            </div>
          </div>

          {/* Feature 2 */}
          <div className="flex items-center gap-3">
            <div className="w-[52px] h-[52px] shrink-0 rounded-[10px] bg-white/80 flex items-center justify-center">
              <CreditCard
                size={30}
                strokeWidth={2}
                className="text-[#00A651]"
              />
            </div>

            <div className="min-w-0">
              <h4 className="text-[16px] font-bold leading-tight text-[#10213A]">
                Cash or Finance.
              </h4>
              <p className="mt-1 text-[11px] leading-[1.35] text-[#586476]">
                Same great price, your way.
              </p>
            </div>
          </div>

          {/* Feature 3 */}
          <div className="flex items-center gap-3">
            <div className="w-[52px] h-[52px] shrink-0 rounded-[10px] bg-white/80 flex items-center justify-center">
              <ShieldCheck
                size={30}
                strokeWidth={2}
                className="text-[#00A651]"
              />
            </div>

            <div className="min-w-0">
              <h4 className="text-[16px] font-bold leading-tight text-[#10213A]">
                No Hidden Dealer Fees.
              </h4>
              <p className="mt-1 text-[11px] leading-[1.35] text-[#586476]">
                No surprise admin, doc, or finance fees.
              </p>
            </div>
          </div>

        </div>

        {/* CTA */}
        <div className="mt-auto pt-2 pb-10 flex justify-center">
          <span className="w-[85%] min-h-[46px] flex items-center justify-center rounded-[9px] bg-[#009F49] hover:bg-[#008D40] text-white text-[13px] font-bold transition-colors shadow-sm">
            Get Pre-Qualified
          </span>
        </div>
      </div>

      {/* Bottom decorative waves */}
      <div className="absolute bottom-0 left-0 right-0 h-[65px] overflow-hidden pointer-events-none">
        <svg
          viewBox="0 0 500 75"
          preserveAspectRatio="none"
          className="absolute bottom-0 w-full h-full"
        >
          <path
            d="M0 12 C120 45 210 65 310 45 C390 28 445 15 500 5 L500 75 L0 75 Z"
            fill="#B7F0DA"
          />
          <path
            d="M0 38 C115 72 200 76 295 65 C380 55 440 18 500 10 L500 75 L0 75 Z"
            fill="#65D6AA"
          />
        </svg>
      </div>
    </CardShell>
  );
};

/* -------------------------------------------------------------------------
   2) Trade-In ad — links to Trade-In page
------------------------------------------------------------------------- */

export const TradeInAdCard = () => {
  const tradeInUrl = "/trade-in-my-car";

  const benefits = [
    {
      icon: Timer,
      label: (
        <>
          Quick & Easy
          <br />
          Process
        </>
      ),
    },
    {
      icon: Tag,
      label: (
        <>
          Get a
          <br />
          Real Market
          <br />
          Value
        </>
      ),
    },
    {
      icon: Handshake,
      label: (
        <>
          Use It
          <br />
          Toward Your
          <br />
          Next Vehicle
        </>
      ),
    },
  ];

  return (
    <CardShell
      onClick={() => {
        window.location.href = setQueryParams(tradeInUrl);
      }}
      className="flex flex-col px-5 pt-4 pb-[10px] sm:px-4  min-h-[500px] lg:min-h-[120px]"
    >
      {/* Heading */}
      <div className="relative z-10 text-center">
        <h3 className="text-[27px] font-semibold leading-[1.15] tracking-[-1.1px] text-[#080F23] sm:text-[25px]">
          Get Your{" "}
          <span className="relative inline-block italic text-[#00A651]">
            Trade-In
            <svg
              className="absolute -bottom-[8px] left-0 h-[9px] w-full"
              viewBox="0 0 140 12"
              fill="none"
              preserveAspectRatio="none"
            >
              <path
                d="M3 9C38 2 96 1 137 6"
                stroke="#00A651"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
          </span>{" "}
          Value
        </h3>

        <p className="mt-4 text-[13px] leading-[1.5] text-[#384157]">
          Find out what your current vehicle is worth in minutes.
        </p>
      </div>

      {/* Vehicle Exchange Graphic */}
      <div className="relative z-10 flex h-[125px] items-center justify-center overflow-hidden">
        <img
          src={AdCard2?.src}
          alt="Trade in your vehicle"
          className="h-full w-[230px] object-contain"
        />
      </div>

      {/* Benefits Panel */}
      <div className="relative z-10 grid grid-cols-3 rounded-[19px] bg-[#EFFBF5] px-2 py-3">
        {benefits.map(({ icon: Icon, label }, index) => (
          <div
            key={index}
            className={`flex min-w-0 flex-col items-center justify-center text-center ${
              index !== 0 ? "border-l border-[#8DE5BF]" : ""
            }`}
          >
            <Icon
              className="mb-1 h-[43px] w-[43px] text-[#009F43]"
              strokeWidth={1.9}
            />

            <p className="text-[12px] font-extrabold leading-[1.15] tracking-[-0.25px] text-[#080F23] sm:text-[10px]">
              {label}
            </p>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="relative z-10 mt-14 flex justify-center">
        <span className="flex min-h-[43px] w-[75%] items-center justify-center gap-2 rounded-[12px] bg-[#009F49] px-4 text-[15px] font-extrabold text-white shadow-sm transition-colors duration-200 hover:bg-[#008D40]">
          Value Your Trade
          <span className="text-xl leading-none">→</span>
        </span>
      </div>

      {/* Bottom Decorative Waves */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-[75px] overflow-hidden">
        <svg
          viewBox="0 0 500 90"
          preserveAspectRatio="none"
          className="absolute bottom-0 h-full w-full"
        >
          <path
            d="M0 12 C110 48 190 68 285 65 C370 62 430 25 500 12 L500 90 L0 90 Z"
            fill="#D5F9EA"
          />
          <path
            d="M0 35 C105 75 205 85 300 72 C390 59 440 24 500 10 L500 90 L0 90 Z"
            fill="#7DE9C2"
          />
          <path
            d="M0 60 C120 89 215 89 310 72 C395 55 450 15 500 4 L500 90 L0 90 Z"
            fill="#16C987"
          />
        </svg>
      </div>
    </CardShell>
  );
};

/* -------------------------------------------------------------------------
   3) Clutch-style ad — bold orange/black marketplace styling
------------------------------------------------------------------------- */
export const GreatDealsAdCard = () => {
  return (
    <CardShell
      onClick={() => { }}
      className="bg-white text-[#0B1A30] justify-center items-center gap-4 px-6 py-8 text-center border border-gray-200 rounded-2xl shadow-sm"
    >
      {/* Graphic / Image */}
      <div className="w-full flex items-center justify-center my-4 bg-white">
        <img
          src={AdCard3?.src}
          alt="Cardora Certified"
          className="w-72 h-auto object-contain transform -rotate-12 bg-white transition-transform duration-300"
        />
      </div>

      {/* Heading with Info Icon */}
      <h3 className="text-[22px] font-bold tracking-tight text-[#051329] leading-[26px] flex items-center justify-center gap-1.5 flex-wrap">
        <span>Every vehicle you see is Cardora Certified.</span>

      </h3>

      {/* Subtext */}
      <p className="text-[14px] text-gray-500 leading-snug max-w-[250px] mx-auto">
       Thoroughly inspected and serviced by our certified technicians.
      </p>

    </CardShell>
  );
};




export const EssentialPackageAdCard = () => {
  const features = [
    {
      icon: ShieldCheck,
      title: "Optimum Safety Certification",
      description: "A higher safety standard for added peace of mind.",
    },
    {
      icon: Award,
      title: "6 Month / 10,000 km Warranty",
      description: "Coverage you can count on.",
    },
    {
      icon: Truck,
      title: "24 Hour Roadside Assistance",
      description: "Help when you need it, anywhere in Canada.",
    },
    {
      icon: RefreshCw,
      title: "10-Day Exchange Program",
      description: "Love it or exchange it within 10 days.",
    },
  ];

  return (
    <CardShell
      onClick={() => {
        window.location.href = setQueryParams("/protection-plans");
      }}
      className="flex flex-col px-5 pt-4 pb-[20px] sm:px-6  min-h-[500px] lg:min-h-[120px]"
    >
      {/* Heading */}
      <div className="relative z-10">
        <h3 className="text-[27px] sm:text-[25px] font-semibold leading-[1.12] tracking-[-1.2px] text-[#080F23]">
          The{" "}
          <span className="relative inline-block italic text-[#00A651]">
            Essential
            <svg
              className="absolute -bottom-[9px] left-0 h-[9px] w-full"
              viewBox="0 0 140 12"
              fill="none"
              preserveAspectRatio="none"
            >
              <path
                d="M3 9C38 2 96 1 137 6"
                stroke="#00A651"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
          </span>{" "}
          Package
        </h3>

        <p className="mt-4 text-[13px] leading-[1.5] text-[#384157]">
          Added protection, confidence, and value with every vehicle.
        </p>
      </div>

      {/* Features Panel */}
      <div className="relative z-10 mt-2 flex flex-col gap-1 rounded-[19px] bg-[#F0FBF5] px-3 py-2.5">
        {features.map(({ icon: Icon, title, description }, index) => (
          <div
            key={title}
            className="flex min-h-[52px] items-center gap-3 py-1"
          >
            {/* Icon */}
            <div className="flex h-[48px] w-[58px] shrink-0 items-center justify-center rounded-[12px] bg-[#E4F8ED] text-[#009F43]">
              <Icon
                className="h-[37px] w-[37px]"
                strokeWidth={1.9}
              />
            </div>

            {/* Divider */}
            <div className="h-[38px] w-px shrink-0 bg-[#8DE5BF]" />

            {/* Text */}
            <div className="min-w-0 pl-0.5">
              <h4 className="text-[14px] font-extrabold leading-[1.2] tracking-[-0.25px] text-[#080F23] sm:text-[15px]">
                {title}
              </h4>

              <p className="mt-0.5 text-[11px] leading-[1.3] text-[#354052]">
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Decorative Waves */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-[75px] overflow-hidden">
        <svg
          viewBox="0 0 500 90"
          preserveAspectRatio="none"
          className="absolute bottom-0 h-full w-full"
        >
          <path
            d="M0 12 C110 48 190 68 285 65 C370 62 430 25 500 12 L500 90 L0 90 Z"
            fill="#D5F9EA"
          />
          <path
            d="M0 35 C105 75 205 85 300 72 C390 59 440 24 500 10 L500 90 L0 90 Z"
            fill="#7DE9C2"
          />
          <path
            d="M0 60 C120 89 215 89 310 72 C395 55 450 15 500 4 L500 90 L0 90 Z"
            fill="#16C987"
          />
        </svg>
      </div>
    </CardShell>
  );
};



/* -------------------------------------------------------------------------
   Ordered list used by the grid interleaving logic in page.tsx.
   Index 0 -> Finance, 1 -> Trade-In, 2 -> Clutch-style.
------------------------------------------------------------------------- */
export const AD_CARDS: React.ComponentType[] = [
  FinanceAdCard,
  TradeInAdCard,
  EssentialPackageAdCard,
];
