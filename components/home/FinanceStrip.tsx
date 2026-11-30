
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

export default function FinanceHomeStrip() {
  return (
    <section className="w-full bg-white py-6 sm:py-8 lg:py-10">
      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-[19px]">
        <div className="flex flex-col lg:flex-row lg:items-center gap-5 lg:gap-6">
          
          {/* Heading */}
          <h3 className="shrink-0 text-[22px] sm:text-[28px] lg:text-[35px] font-extrabold tracking-tight text-[#10213A] leading-tight">
            The way car buying
            <span className="text-[#00A651] italic ml-1">
              should be.
            </span>
          </h3>

          {/* Desktop Divider */}
          <div className="hidden lg:block h-[105px] w-px bg-gray-200 shrink-0" />

          {/* Promises */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-3 lg:gap-5">
            {promises.map(({ icon: Icon, title, description }, index) => (
              <div
                key={title}
                className={`flex lg:items-start items-center gap-3 min-w-0 ${
                  index !== 0
                    ? "sm:border-l sm:border-gray-200 sm:pl-3 lg:pl-5"
                    : ""
                }`}
              >
                {/* Icon */}
                <div className="w-10 h-10 sm:w-11 sm:h-11 lg:w-[54px] lg:h-[54px] shrink-0 flex items-center justify-center">
                  <Icon
                    className="w-full h-full text-[#00A651]"
                    strokeWidth={1.9}
                  />
                </div>

                {/* Text */}
                <div className="min-w-0">
                  <h4 className="text-[15px] sm:text-[15px] lg:text-[18px] xl:text-[20px] font-extrabold text-[#10213A] leading-tight">
                    {title}
                  </h4>

                  <p className="mt-1 text-[12px] sm:text-[11px] lg:text-[12px] xl:text-[13px] text-[#526071] leading-snug">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
