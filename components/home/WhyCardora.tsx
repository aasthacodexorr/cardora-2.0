
import {
  ClipboardCheck,
  ShieldCheck,
  RefreshCw,
  Truck,
  Wrench,
} from "lucide-react";

const cardoraBenefits = [
  { title: "150-point", subtitle: "inspection", Icon: ClipboardCheck },
  { title: "6-month", subtitle: "warranty", Icon: ShieldCheck },
  { title: "10-day", subtitle: "exchange", Icon: RefreshCw },
  { title: "Roadside", subtitle: "assistance", Icon: Truck },
  { title: "Dedicated", subtitle: "service centre", Icon: Wrench },
];

export default function WhyCardora() {
  return (
    <section className="w-full overflow-x-auto">
      <div className="grid h-[clamp(150px,8.3vw,170px)] w-full min-w-0 grid-cols-[26.5%_repeat(5,minmax(0,1fr))] items-center border border-[#E3EBE7] bg-[#F8FCFA] px-8 shadow-[0_2px_5px_rgba(0,0,0,0.04)] max-w-[1600px] mx-auto">
        
        {/* Heading */}
        <div className="flex h-[55%] min-w-0 items-center border-r border-[#D8E1DD] pr-3">
          <h2 className="whitespace-nowrap text-[clamp(26px,2.8vw,52px)] font-extrabold leading-none tracking-[-1.8px] text-black">
            Why Cardora?
          </h2>
        </div>

        {/* Benefits */}
        {cardoraBenefits.map(({ title, subtitle, Icon }, index) => (
          <div
            key={title}
            className={`flex h-[55%] min-w-0 items-center justify-center gap-3 px-3 ${
              index !== cardoraBenefits.length - 1
                ? "border-r border-[#D8E1DD]"
                : ""
            }`}
          >
            <Icon
              strokeWidth={2}
              className="h-[clamp(30px,3vw,58px)] w-[clamp(30px,3vw,58px)] shrink-0 text-[#00A651]"
            />

            <div className="flex min-w-0 flex-col">
              <span className="whitespace-nowrap text-[clamp(13px,1.17vw,24px)] font-bold leading-[1.3] tracking-[-0.5px] text-[#080D19]">
                {title}
              </span>

              <span className="whitespace-nowrap text-[clamp(13px,1.17vw,24px)] font-bold leading-[1.3] tracking-[-0.5px] text-[#080D19]">
                {subtitle}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
