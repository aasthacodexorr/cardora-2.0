import React from "react";
import { ShieldCheck, CarFront, UserCheck, Gauge } from "lucide-react";

interface VehicleHighlightsProps {
  dealershipName?: string;
  odometer?: number | string | null;
}

export default function VehicleHighlights({
  dealershipName = "Cardora",
  odometer,
}: VehicleHighlightsProps) {
  const numericOdo =
    odometer !== undefined && odometer !== null ? Number(odometer) : null;
  const isLowKm =
    numericOdo !== null && Number.isFinite(numericOdo) && numericOdo > 0 && numericOdo < 50000;

  const fourthCard =
    numericOdo !== null && Number.isFinite(numericOdo) && numericOdo > 0
      ? {
          id: "odometer",
          title: `${numericOdo.toLocaleString("en-CA")} km`,
          description: isLowKm ? "Low KM driven" : "Odometer",
          icon: <Gauge className="h-8 w-8 text-white" strokeWidth={2} />,
        }
      : {
          id: "low-mileage",
          title: "Low KM Driven",
          description: "Quality verified",
          icon: <Gauge className="h-8 w-8 text-white" strokeWidth={2} />,
        };

  const highlights = [
    {
      id: "certified",
      title: `${dealershipName} Certified`,
      description: "150-point inspected",
      icon: <ShieldCheck className="h-8 w-8 text-white" strokeWidth={2} />,
    },
    {
      id: "no-accidents",
      title: "No accidents",
      description: "Reported by Carfax",
      icon: <CarFront className="h-8 w-8 text-white" strokeWidth={2} />,
    },
    {
      id: "single-owner",
      title: "Single owner",
      description: "Only one previous owner",
      icon: <UserCheck className="h-8 w-8 text-white" strokeWidth={2} />,
    },
    fourthCard,
  ];

  return (
    <section
      aria-labelledby="vdp-highlights-heading"
      className="w-full font-sans"
    >
      <div className="flex flex-col gap-6">
        <h2
          id="vdp-highlights-heading"
          className="text-[20px] font-semibold tracking-[-0.015em] text-[#111111] leading-tight"
        >
          Highlights
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {highlights.map((item) => (
            <div
              key={item.id}
              className="flex flex-col lg:justify-between gap-6 rounded-[18px] bg-[#F5F5F6] p-4 sm:p-5 min-w-0"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-[10px] bg-[#111111] shrink-0">
                {item.icon}
              </div>
              <div className="min-w-0">
                <h3 className="text-[14px] sm:text-[15px] font-semibold text-[#111111] leading-snug">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-[13px] font-normal text-[#6B7280] leading-snug">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
