import React from "react";

interface HighlightItem {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const HIGHLIGHTS: HighlightItem[] = [
  {
    id: "no-accidents",
    title: "No accidents",
    description: "Reported by Carfax",
    icon: (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className="w-11 h-11 sm:w-9 sm:h-9 text-[#0f172a] shrink-0"
        aria-hidden="true"
      >
        {/* Front car silhouette */}
        <path
          d="M6.5 15.5 8.6 9.8A2.2 2.2 0 0 1 10.65 8.4h10.7a2.2 2.2 0 0 1 2.05 1.4l2.1 5.7"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M5 16.5a2 2 0 0 1 2-2h18a2 2 0 0 1 2 2v5a1.2 1.2 0 0 1-1.2 1.2h-1.6v1.5a1 1 0 0 1-1 1h-1.6a1 1 0 0 1-1-1v-1.5H11.4v1.5a1 1 0 0 1-1 1H8.8a1 1 0 0 1-1-1v-1.5H6.2A1.2 1.2 0 0 1 5 21.5v-5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="9.2" cy="18.3" r="1.1" fill="currentColor" />
        {/* Check badge */}
        <circle
          cx="23.5"
          cy="22.5"
          r="5"
          fill="#ffffff"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="m21.4 22.5 1.4 1.4 2.8-2.8"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: "low-mileage",
    title: "Low KM Driven",
    description: "Under 15,000 km",
    icon: (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className="w-11 h-11 sm:w-9 sm:h-9 text-[#0f172a] shrink-0"
        aria-hidden="true"
      >
        {/* Speedometer outer arc */}
        <path
          d="M4.5 22.5a11.5 11.5 0 0 1 23 0"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M4.5 22.5h23"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Ticks */}
        <path
          d="M16 11v2.3M8.2 14.5l1.6 1.6M23.8 14.5l-1.6 1.6M6 19h2M24 19h2"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Needle pointing to lower-left */}
        <path
          d="M16 20.5 11.2 15.8"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <circle cx="16" cy="20.5" r="1.8" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: "single-owner",
    title: "Single Owner",
    description: "Only one previous owner",
    icon: (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className="w-11 h-11 sm:w-9 sm:h-9 text-[#0f172a] shrink-0"
        aria-hidden="true"
      >
        {/* Single person / owner silhouette */}
        <circle
          cx="14"
          cy="11"
          r="4.2"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M6.5 24.5c0-3.8 3.35-6.5 7.5-6.5 1.85 0 3.55.52 4.85 1.4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Verified check badge */}
        <circle
          cx="23.5"
          cy="22.5"
          r="5"
          fill="#ffffff"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="m21.4 22.5 1.4 1.4 2.8-2.8"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

export default function VehicleHighlights() {
  return (
    <section
      aria-labelledby="vdp-highlights-heading"
      className="w-full border-y border-gray-200 py-7 font-sans"
    >
      <h2
        id="vdp-highlights-heading"
        className="text-[24px] sm:text-[22px] font-semibold text-black mb-6"
      >
        Highlights
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
        {HIGHLIGHTS.map((item) => (
          <div key={item.id} className="flex items-start gap-4 sm:gap-3.5 min-w-0">
            <div className="mt-0.5">{item.icon}</div>
            <div className="min-w-0">
              <h3 className="text-[19px] sm:text-[16px] font-semibold text-[#0f172a] leading-snug">
                {item.title}
              </h3>
              <p className="mt-1 text-[16px] sm:text-[14px] font-normal text-[#64748b] leading-snug">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
