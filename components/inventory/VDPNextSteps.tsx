import {
  ArrowLeftRight,
  CarFront,
  CircleDollarSign,
  ShieldCheck,
  Truck,
} from "lucide-react";

const STEPS = [
  {
    id: "reserve",
    title: "Reserve",
    subtitle: "Find your car",
    icon: CarFront,
    active: true,
  },
  {
    id: "trade-in",
    title: "Trade-in",
    subtitle: "Get a quick offer",
    icon: ArrowLeftRight,
    active: false,
  },
  {
    id: "protection",
    title: "Protection",
    subtitle: "Cover your vehicle",
    icon: ShieldCheck,
    active: false,
  },
  {
    id: "financing",
    title: "Financing",
    subtitle: "If applicable",
    icon: CircleDollarSign,
    active: false,
  },
  {
    id: "pickup",
    title: "Pickup or delivery",
    subtitle: "Get your car",
    icon: Truck,
    active: false,
  },
];

export default function VDPNextSteps() {
  return (
    <section
      aria-labelledby="vdp-next-steps-heading"
      className="w-full font-sans"
    >
      <div className="flex flex-col gap-6">
        <h2
          id="vdp-next-steps-heading"
          className="text-[20px] font-semibold tracking-[-0.015em] text-[#111111] leading-tight"
        >
          Next steps
        </h2>

        {/* Desktop 5-Column Horizontal Stepper */}
        <div className="hidden sm:grid grid-cols-5 gap-3 relative">
          {/* Background connecting line */}
          <div
            aria-hidden="true"
            className="absolute top-[18px] left-[18px] right-[18px] h-px bg-[#E5E7EB]"
          />
          {/* Active progress segment */}
          <div
            aria-hidden="true"
            className="absolute top-[18px] left-[18px] w-[14%] h-[2px] -translate-y-[0.5px] bg-[#111111]"
          />

          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.id} className="relative flex flex-col items-start min-w-0">
                <div
                  className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-[10px] ${
                    step.active
                      ? "bg-[#111111] text-white"
                      : "bg-[#F3F4F6] text-[#4B5563]"
                  }`}
                >
                  <Icon className="h-6 w-6" strokeWidth={1.9} />
                </div>
                <h3 className="mt-3 text-[14px] font-semibold text-[#111111] leading-snug">
                  {step.title}
                </h3>
                <p className="mt-0.5 text-[13px] font-normal text-[#6B7280] leading-snug">
                  {step.subtitle}
                </p>
              </div>
            );
          })}
        </div>

        {/* Mobile Vertical Timeline */}
        <div className="sm:hidden flex flex-col gap-8 relative pl-1">
          <div
            aria-hidden="true"
            className="absolute top-4 bottom-4 left-[29px] w-px bg-[#E5E7EB]"
          />
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.id} className="relative flex items-center gap-4">
                <div
                  className={`relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-[10px] ${
                    step.active
                      ? "bg-[#111111] text-white"
                      : "bg-[#F3F4F6] text-[#4B5563]"
                  }`}
                >
                  <Icon className="h-8 w-8" strokeWidth={1.9} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[16px] font-semibold text-[#111111] leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-[14px] font-normal text-[#6B7280] leading-snug">
                    {step.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
