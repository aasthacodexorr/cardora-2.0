"use client";
import AdCard1 from '@/assets/icons/ad-card-1.jpg'
import AdCard2 from '@/assets/icons/ad-card-2.jpg'
import AdCard3 from '@/assets/icons/ad-card-3.jpg'
import { setQueryParams } from "@/utils/queryParams";
import { Tag, CreditCard, ShieldCheck } from "lucide-react";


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
    onClick={onClick}
    className={`block h-full min-h-[500px] lg:min-h-[420px] rounded-[20px] cursor-pointer p-[2px] overflow-hidden flex flex-col border border-border-standard ${className}`}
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
      className="relative min-h-[420px] lg:min-h-[420px] justify-start items-stretch bg-[#F5FAF8] text-[#10213A] px-5 py-6 shadow-[0_2px_12px_rgba(0,0,0,0.07)] border border-[#E2ECE8] rounded-[20px]"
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
        <div className="mt-auto pt-6 pb-12 flex justify-center">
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

  return (
    <CardShell
      onClick={() => {
        window.location.href = setQueryParams(tradeInUrl);
      }}
      className="bg-white text-[#0B1A30] justify-center items-center gap-4 px-6 py-8 text-center border border-gray-200 rounded-2xl shadow-sm"
    >
      {/* Graphic / Image */}
      <img
        src={AdCard2?.src}
        alt="Trade in your car"
        className="w-48 h-auto mx-auto mb-2"
      />

      {/* Heading */}
      <h3 className="text-[22px] font-bold tracking-tight text-[#051329]">
        Trade in your car
      </h3>

      {/* Subtext */}
      <p className="text-[14px] text-gray-500 leading-snug max-w-[240px] mx-auto">
        Get a real offer in less than 2 minutes. Sell, trade or track your value.
      </p>

      {/* Call to Action Button */}
       <span className="mt-2 inline-block rounded-lg bg-brand text-white text-[14px] px-6 py-2.5 hover:opacity-90 transition-opacity transition-colors cursor-pointer">
        Get your offer
      </span>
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

/* -------------------------------------------------------------------------
   Ordered list used by the grid interleaving logic in page.tsx.
   Index 0 -> Finance, 1 -> Trade-In, 2 -> Clutch-style.
------------------------------------------------------------------------- */
export const AD_CARDS: React.ComponentType[] = [
  FinanceAdCard,
  TradeInAdCard,
  GreatDealsAdCard,
];
