
"use client";

import { Tag, CreditCard, ShieldCheck } from "lucide-react";

const promises = [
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

export default function FinancePromiseStrip() {
  return (
    <div className="w-full bg-white">
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center sm:gap-3 lg:gap-4">
        <h3 className="shrink-0 text-[38px] sm:text-[14px] lg:text-[25px] font-bold lg:font-extrabold tracking-tight text-[#10213A] leading-tight">
          The way car buying
          <span className="text-[#00A651] italic ml-1">
            should be.
          </span>
        </h3>

        <div className="hidden sm:block h-24 w-px bg-gray-200 shrink-0" />

        <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-3 lg:gap-2">
            {promises.map(({ icon: Icon, title, description }, index) => (
              <div
                key={title}
                className={`flex items-start gap-3 min-w-0 ${
                  index !== 0
                    ? "sm:border-l sm:border-gray-200 sm:pl-3 lg:pl-4"
                    : ""
                }`}
              >
                {/* Icon */}
                <div className="w-10 h-10 sm:w-11 sm:h-11 lg:w-[45px] lg:h-[45px] shrink-0 flex items-center justify-center">
                  <Icon
                    className="w-full h-full text-[#00A651]"
                    strokeWidth={1.9}
                  />
                </div>

                {/* Text */}
                <div className="min-w-0">
                  <h4 className="text-[20px] sm:text-[15px] lg:text-[17px] xl:text-[14px] font-extrabold text-[#10213A] leading-tight">
                    {title}
                  </h4>

                  <p className="mt-1 text-[16px] sm:text-[11px] lg:text-[12px] xl:text-[13px] text-[#526071] leading-snug">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
      </div>
    </div>
  );
}
