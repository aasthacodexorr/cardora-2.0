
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-3 lg:gap-4">
        <h3 className="shrink-0 text-[18px] sm:text-[14px] lg:text-[25px] font-extrabold tracking-tight text-[#10213A] leading-tight">
          The way car buying
          <span className="text-[#00A651] italic ml-1">
            should be.
          </span>
        </h3>

        <div className="hidden sm:block h-10 w-px bg-gray-200 shrink-0" />

        <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-2 lg:gap-3 ">
          {promises.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex items-center sm:items-start gap-2 sm:gap-1.5 min-w-0">
              <Icon
                size={40}
                strokeWidth={2}
                className="w-8 h-8 sm:w-10 sm:h-10 text-[#00A651] shrink-0"
              />

              <div className="min-w-0">
                <h4 className="text-[13px] sm:text-[9px] lg:text-[15px] font-extrabold text-[#10213A] leading-tight">
                  {title}
                </h4>
                <p className="mt-0.5 text-[11px] sm:text-[7px] lg:text-[12px] text-[#526071] leading-[1.3]">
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
