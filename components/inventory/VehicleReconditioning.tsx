"use client";

import React, { useState } from "react";
import type { Vehicle } from "@/types/vehicle";

export type ReconditioningZoneId =
  | "hood"
  | "wiperBlades"
  | "frontLeftTire"
  | "frontRightTire"
  | "rearLeftTire"
  | "rearRightTire"
  | "frontWindow"
  | "roof"
  | "rearWindow";

export interface ReconditioningItem {
  code: string;
  label: string;
  zone: ReconditioningZoneId;
}

interface GeneralBadge {
  code: string;
  label: string;
}

const DEFAULT_GENERAL_BADGES: GeneralBadge[] = [
  { code: "UVERIFY", label: "Used Car VIN Verification" },
  { code: "UINSPECT", label: "150-Point Inspection" },
];

const DEFAULT_RECONDITIONED_ITEMS: ReconditioningItem[] = [
  {
    code: "ULOF",
    label: "Used Vehicle Oil and Filter changed",
    zone: "hood",
  },
  {
    code: "UAIR",
    label: "Engine Air Filter replaced",
    zone: "hood",
  },
  {
    code: "UCABIN",
    label: "Cabin Air Filter replaced",
    zone: "hood",
  },
  {
    code: "UWIPER",
    label: "Front Wiper Blades replaced",
    zone: "wiperBlades",
  },
];

function ItemIcon({ code, active }: { code: string; active: boolean }) {
  const colorClass = active ? "text-[#1073ba]" : "text-[#4b5563]";

  switch (code) {
    case "ULOF":
      return (
        <svg
          viewBox="0 0 48 32"
          fill="none"
          className={`w-8 h-6 shrink-0 transition-colors duration-200 ${colorClass}`}
          aria-hidden="true"
        >
          {/* Oil can */}
          <path
            d="M11 14h15l4-3 10-2-1 2.5-8 2.5-4 8H11v-8Z"
            fill="currentColor"
          />
          <path
            d="M11 14H7a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h4"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15 11h7M18.5 11v3"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M41.5 13.5c0 0 2 2.4 2 3.8a2 2 0 1 1-4 0c0-1.4 2-3.8 2-3.8Z"
            fill="currentColor"
          />
        </svg>
      );

    case "UAIR":
      return (
        <svg
          viewBox="0 0 44 36"
          fill="none"
          className={`w-8 h-7 shrink-0 transition-colors duration-200 ${colorClass}`}
          aria-hidden="true"
        >
          {/* Wavy airflow arrows */}
          <path
            d="M14 11c-1.5-2 1.5-4 0-6M22 11c-1.5-2 1.5-4 0-6M30 11c-1.5-2 1.5-4 0-6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M12.2 6.5 14 4.5l1.8 2M20.2 6.5 22 4.5l1.8 2M28.2 6.5 30 4.5l1.8 2"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Filter frame */}
          <rect
            x="7"
            y="14"
            width="30"
            height="16"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path
            d="M12 14v16M16 14v16M20 14v16M24 14v16M28 14v16M32 14v16"
            stroke="currentColor"
            strokeWidth="1.8"
          />
        </svg>
      );

    case "UCABIN":
      return (
        <svg
          viewBox="0 0 40 40"
          fill="none"
          className={`w-8 h-7 shrink-0 transition-colors duration-200 ${colorClass}`}
          aria-hidden="true"
        >
          {/* Cylindrical cabin filter */}
          <g transform="rotate(24 20 20)">
            <ellipse
              cx="20"
              cy="9"
              rx="10"
              ry="4.2"
              stroke="currentColor"
              strokeWidth="2"
            />
            <ellipse
              cx="20"
              cy="9"
              rx="4.8"
              ry="1.8"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M10 9v19c0 2.3 4.5 4.2 10 4.2s10-1.9 10-4.2V9"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M13 12.5v18M16.5 13v18.5M20 13.2V32M23.5 13v18.5M27 12.5v18"
              stroke="currentColor"
              strokeWidth="1.4"
            />
          </g>
        </svg>
      );

    case "UWIPER":
    default:
      return (
        <svg
          viewBox="0 0 44 36"
          fill="none"
          className={`w-8 h-7 shrink-0 transition-colors duration-200 ${colorClass}`}
          aria-hidden="true"
        >
          {/* Dual wiper blades */}
          <path
            d="M7 30 27 8M16 30 36 8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="m13 21 6-6.5M22 21l6-6.5"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="7" cy="30" r="2" fill="currentColor" />
          <circle cx="16" cy="30" r="2" fill="currentColor" />
        </svg>
      );
  }
}

function GeneralBadgeIcon({ code }: { code: string }) {
  switch (code) {
    case "USMOG":
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
          <circle
            cx="18"
            cy="19"
            r="12"
            fill="#eff6ff"
            stroke="#1073ba"
            strokeWidth="2"
          />
          <circle
            cx="18"
            cy="19"
            r="8.5"
            fill="none"
            stroke="#1073ba"
            strokeWidth="1.2"
            strokeDasharray="2 1.5"
          />
          <path
            d="m13.5 19 3 3 6-6.5"
            fill="none"
            stroke="#1073ba"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M19 6.5 22 4m2.5 4L28 6"
            stroke="#ef4444"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case "UVERIFY":
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
          <path
            d="M6 17.5 9.5 11.5A3 3 0 0 1 12.1 10h11.8a3 3 0 0 1 2.6 1.5L30 17.5v7.5a1.5 1.5 0 0 1-1.5 1.5h-2a1.5 1.5 0 0 1-1.5-1.5v-1H11v1a1.5 1.5 0 0 1-1.5 1.5h-2A1.5 1.5 0 0 1 6 25v-7.5Z"
            fill="#16a34a"
          />
          <path
            d="m14 18.2 2.6 2.6 5.4-5.4"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "UINSPECT":
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
          <circle
            cx="18"
            cy="18"
            r="12"
            fill="#f3f4f6"
            stroke="#9ca3af"
            strokeWidth="2.5"
            strokeDasharray="3 2"
          />
          <circle
            cx="18"
            cy="18"
            r="8.5"
            fill="#ffffff"
            stroke="#22c55e"
            strokeWidth="1.8"
          />
          <text
            x="18"
            y="20.8"
            textAnchor="middle"
            fontSize="7.5"
            fontWeight="700"
            fill="#16a34a"
          >
            150
          </text>
        </svg>
      );

    case "UDETAIL":
    default:
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
          <path
            d="M5.5 21.5c0-1.4.8-2.6 2-3.2l2.8-4.5A2.5 2.5 0 0 1 12.4 12.5h9.4a2.5 2.5 0 0 1 2 1l2.7 3.8 2.4.8a2.3 2.3 0 0 1 1.6 2.2v2.2H5.5v-1Z"
            fill="#0d9488"
          />
          <circle cx="11" cy="24" r="2.8" fill="#ffffff" stroke="#0d9488" strokeWidth="1.8" />
          <circle cx="25" cy="24" r="2.8" fill="#ffffff" stroke="#0d9488" strokeWidth="1.8" />
          <path
            d="M17 6v3M15.5 7.5h3M25 7.5v2.5M23.75 8.75h2.5"
            stroke="#14b8a6"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

function GreenCheckmark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="w-6 h-6 shrink-0 text-[#4caf50]"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="m8 12.3 2.7 2.7L16.3 9.4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface VehicleReconditioningProps {
  vehicle?: Partial<Vehicle>;
}

export default function VehicleReconditioning({
  vehicle,
}: VehicleReconditioningProps) {
  const [activeZone, setActiveZone] = useState<ReconditioningZoneId | null>(
    null
  );
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);

  const items: ReconditioningItem[] =
    Array.isArray(vehicle?.reconditioning_items) &&
    vehicle.reconditioning_items.length > 0
      ? vehicle.reconditioning_items
      : DEFAULT_RECONDITIONED_ITEMS;

  const activeZones = new Set(items.map((item) => item.zone));

  const isHoodActive = activeZone === "hood";
  const isWiperActive = activeZone === "wiperBlades";

  const handleItemEnter = (item: ReconditioningItem) => {
    setHoveredCode(item.code);
    setActiveZone(item.zone);
  };

  const handleItemLeave = () => {
    setHoveredCode(null);
    setActiveZone(null);
  };

  const handleItemClick = (item: ReconditioningItem) => {
    // Allow touch devices to toggle selection cleanly while keeping desktop hover identical
    if (hoveredCode === item.code && activeZone === item.zone) {
      setHoveredCode(null);
      setActiveZone(null);
    } else {
      setHoveredCode(item.code);
      setActiveZone(item.zone);
    }
  };

  const handleZoneEnter = (zone: ReconditioningZoneId) => {
    setHoveredCode(null);
    setActiveZone(zone);
  };

  const handleZoneLeave = () => {
    setHoveredCode(null);
    setActiveZone(null);
  };

  const handleZoneClick = (zone: ReconditioningZoneId) => {
    if (activeZone === zone && hoveredCode === null) {
      setActiveZone(null);
    } else {
      setHoveredCode(null);
      setActiveZone(zone);
    }
  };

  const isItemActive = (item: ReconditioningItem) => {
    if (hoveredCode) {
      return hoveredCode === item.code;
    }
    return activeZone === item.zone;
  };

  const leftItems = items.filter((_, idx) => idx % 2 === 0);
  const rightItems = items.filter((_, idx) => idx % 2 === 1);
  const vinVerificationBadge = DEFAULT_GENERAL_BADGES[0];
  const inspectionBadge = DEFAULT_GENERAL_BADGES[1];

  const renderItemRow = (item: ReconditioningItem) => {
    const active = isItemActive(item);
    return (
      <li
        key={item.code}
        data-code={item.code}
        onMouseEnter={() => handleItemEnter(item)}
        onMouseLeave={handleItemLeave}
        onClick={() => handleItemClick(item)}
        className="cursor-pointer select-none"
      >
        <div
          className={`flex items-center justify-between gap-3 px-3 py-3.5 transition-colors duration-150 ${
            active ? "bg-[#fefde5] rounded-[12px]" : "bg-transparent"
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`transition-transform duration-150 ${
                active ? "translate-x-1" : "translate-x-0"
              }`}
            >
              <ItemIcon code={item.code} active={active} />
            </div>
            <span
              className={`text-[14px] leading-snug transition-colors duration-150 ${
                active ? "text-[#111] font-medium" : "text-[#333] font-normal"
              }`}
            >
              {item.label}
            </span>
          </div>
          <GreenCheckmark />
        </div>
      </li>
    );
  };

  const renderBadge = (badge: GeneralBadge) => (
    <div
      key={badge.code}
      data-code={badge.code}
      className="flex items-center gap-2"
    >
      <GeneralBadgeIcon code={badge.code} />
      <span className="text-[12px] font-semibold leading-tight text-[#8c8c8c]">
        {badge.label}
      </span>
    </div>
  );

  return (
    <section
      aria-labelledby="reconditioning-heading"
      className="w-full font-sans"
    >
      <style>{`
        @keyframes reconAnimOpacity {
          0% { opacity: 0.5; transform: scale(0.92); }
          50% { opacity: 0.14; transform: scale(1.08); }
          100% { opacity: 0.5; transform: scale(0.92); }
        }
        .recon-pulse-circle {
          transform-box: fill-box;
          transform-origin: center;
          animation: reconAnimOpacity 1.1s infinite ease-in-out;
        }
      `}</style>

      <h2
        id="reconditioning-heading"
        className="text-[20px] font-semibold tracking-[-0.015em] text-[#111111] leading-tight"
      >
        Reconditioning
      </h2>

      <div className="mt-2 mb-5">
        <div className="flex items-center gap-1.5 mb-1.5">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="w-4 h-4 shrink-0 text-[#00C875]"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.8" />
            <path
              d="m8 12.3 2.7 2.7L16.3 9.4"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-[14px] font-semibold text-[#059669]">
            Included with the Essential Package
          </span>
        </div>
        <p className="text-[14px] font-normal text-[#6B7280] leading-relaxed max-w-2xl">
          Give your next vehicle a fresh start with our optional Essential Package.
        </p>
      </div>

      {/* Desktop 3-column layout (>= lg) & Mobile stacked layout (< lg) */}
      <div className="flex flex-col lg:flex-row lg:items-stretch lg:justify-between gap-6 w-full rounded-[20px] bg-[#F5F5F6] p-4 sm:p-6">
        {/* Mobile: All reconditioned items at top */}
        <div className="order-1 lg:hidden w-full">
          <ul className="w-full divide-y divide-[#E5E7EB]">
            {items.map(renderItemRow)}
          </ul>
        </div>

        {/* Desktop Left Column: Even items (top) + VIN Verification in slot 2 (bottom) */}
        <div className="hidden lg:flex lg:order-1 lg:w-[36%] flex-col justify-between py-2">
          <ul className="w-full divide-y divide-[#E5E7EB]">
            {leftItems.map(renderItemRow)}
          </ul>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 pt-8">
            <div aria-hidden="true" />
            {renderBadge(vinVerificationBadge)}
          </div>
        </div>

        {/* Center Vehicle Top-Down Wireframe SVG */}
        <div className="order-2 lg:order-2 w-full lg:w-[24%] flex items-center justify-center py-2">
          <div className="w-full max-w-[230px] sm:max-w-[250px] lg:max-w-[210px]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 297.39 600.16"
              className="w-full h-auto overflow-visible"
              role="img"
              aria-label="Vehicle reconditioning inspection diagram"
            >
              {/* Static Vehicle Wireframe */}
              <g
                id="vehicle"
                fill="none"
                stroke="#111111"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.4"
              >
                <path
                  d="M149.89,599s66.81,2.28,98.7-29.61"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M149.51.92s52.31,1,86.85,16.78c0,0,23.69,14.8,28.63,47.38,5.73,37.87,4.45,98.66,1,113.5V313.8l1,87.84s4,14.81,3,56.26c0,0,3,87.85-19.74,109.56,0,0-26.65,28.62-100.67,28.62"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M149.51,6.84S249.69,10.79,255.61,72c0,0,6.91,75.51,4.93,108.08l5.86-2.64"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M149.51,2.89s55.27,3,61.19,17.77"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M255,67.54l-.82-21.22S242.75,22.9,196.88,10.79"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M149.51,133.18s46-.82,77.26,12.06c15.91,6.55,28,17.67,28.35,36.3l4.93-1,1,139.17-5.92,147.07s-15.8-39.48-21.72-60.21l1-88.83.35-50.78,10.64-42.57,6.77-1-1,88.4v11.84l-16.78,3"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M220.57,33.49S235.73,50,235.06,149.31L227.48,145S228.47,63.1,220.57,33.49Z"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M253.87,172.35s8.15-130-33.3-138.86"
                  transform="translate(0 0.08)"
                />
                <polygon
                  fill="#111111"
                  stroke="none"
                  points="247.57 48.02 246.8 40.42 235.98 35.93 247.57 48.02"
                />
                <polygon
                  fill="#111111"
                  stroke="none"
                  points="218.21 23.99 231.5 27.2 232.8 31.98 218.21 23.99"
                />
                <path
                  d="M149.51,127.26s35.53,2,35.53-34.55V31"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M149.51,142.06s66.78-.58,96.56,16L230.44,245.7S186,231.88,149.51,231.88"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M149.51,150.94s88.83-1,87.84,22.71l-9.87,61.19s0,4.94-8.88,3a249.7,249.7,0,0,0-69.09-9.87"
                  transform="translate(0 0.08)"
                />
                <line x1="255.12" y1="181.62" x2="252.15" y2="223.08" />
                <path
                  d="M234.39,267.41s1.82-14.65-3.95-21.71l-3,23.69-4.94-2,2.76-23.21"
                  transform="translate(0 0.08)"
                />
                <polyline points="251.17 324.24 251.17 334.61 234.39 335.59 234.39 326.71 234.39 317.83 251.18 310.58" />
                <polyline points="251.18 323.09 261.04 319.8 265.97 312.89" />
                <polygon points="227.48 269.46 219.58 512.27 214.65 512.27 222.54 267.49 227.48 269.46" />
                <line x1="249.19" y1="411.59" x2="234.66" y2="410.74" />
                <polyline points="251.17 334.61 249.19 411.59 247.7 447.77" />
                <path
                  d="M229.67,571.49l.38,1.93a1.5,1.5,0,0,0,2.15,1.05l15.49-7.74a1.51,1.51,0,0,0,.73-.8L255,549.07a1.48,1.48,0,0,0,.08-.75l-1-7.25a1.51,1.51,0,0,0-2.94-.22l-5.74,20.09a1.52,1.52,0,0,1-.71.9l-14.3,8A1.48,1.48,0,0,0,229.67,571.49Z"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M268.94,500.7s-5.93-.36-6.92,11.49l-6.9,36.52"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M233.4,514.16s0-65.14,5.92-53.3l11.85,29.61s-1,51.33-7.9,40.47S233.4,514.16,233.4,514.16Z"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M240,462.62l13.11,27.85s-2,60.21-10.86,69.09c0,0-28.62,19.74-92.77,19.74"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M149.51,548.71c34.54,0,55.27-5.93,55.27-5.93,12.83-3,14.8-30.59,14.8-30.59a97.16,97.16,0,0,0,2,18.75c-4.94,11.84-9.87,12.83-9.87,12.83s-21.72,7.9-62.18,7.9"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M209.3,544.54s4.86,23.41,1.89,25.39c0,0-26.15,7.4-61.68,7.4"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M230.93,521.56s-2.46,7.41-9.37,10.37l9.37,33.42,11.35-5.79,4.61-10.85Z"
                  transform="translate(0 0.08)"
                />
                <line x1="230.44" y1="522.14" x2="235.38" y2="467.85" />
                <line x1="255.12" y1="467.85" x2="269.86" y2="482" />
                <path
                  d="M254.62,182s18.76,7.89,24.68,19.74c0,0,2,3,0,7.89l-19.25-9.38v-4.93l-6.39-3.83Z"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M150.49.92s-52.31,1-86.85,16.78c0,0-23.69,14.8-28.63,47.38-5.73,37.87-4.45,98.66-1,113.5V313.8l-1,87.84s-3.95,14.81-3,56.26c0,0-3,87.85,19.74,109.56,0,0,26.65,28.62,100.67,28.62"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M150.88,6.84S50.7,10.79,44.77,72c0,0-6.9,75.51-4.93,108.08L34,177.42"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M150.88,2.89s-55.27,3-61.2,17.77"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M45.43,67.54l.83-21.22S57.64,22.9,103.5,10.79"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M150.49,133.18s-46-.82-77.26,12.06c-15.91,6.55-28,17.67-28.35,36.3l-4.93-1L39,319.72l5.92,147.07s15.8-39.48,21.72-60.21l1-88.83-.39-50.34L55.37,224l-7.52-1,1,88.83v11.84l16.78,3"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M79.81,33.49S64.65,50,65.32,149.31L72.9,145S71.92,63.1,79.81,33.49Z"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M46.51,172.35s-8.15-130,33.3-138.86"
                  transform="translate(0 0.08)"
                />
                <polygon
                  fill="#111111"
                  stroke="none"
                  points="52.81 48.02 53.59 40.42 64.4 35.93 52.81 48.02"
                />
                <polygon
                  fill="#111111"
                  stroke="none"
                  points="82.17 23.99 68.88 27.2 67.58 31.98 82.17 23.99"
                />
                <path
                  d="M150.49,127.26S115,129.23,115,92.71V31"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M150.88,142.06s-66.79-.58-96.56,16L69.94,245.7s44.42-13.82,80.94-13.82"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M150.88,150.94S62.05,150,63,173.65l9.87,61.19s0,4.94,8.89,3a249.61,249.61,0,0,1,69.09-9.87"
                  transform="translate(0 0.08)"
                />
                <line x1="45.27" y1="181.62" x2="48.23" y2="223.08" />
                <path
                  d="M66,267.41s-1.83-14.65,3.94-21.71l3,23.69,4.94-2L75.08,244.2"
                  transform="translate(0 0.08)"
                />
                <polyline points="48.83 324.24 48.83 334.61 65.61 335.59 65.61 326.71 65.61 317.83 48.82 310.58" />
                <polyline points="49.2 323.09 39.35 319.8 34.41 312.89" />
                <polygon points="72.9 269.46 80.8 512.27 85.73 512.27 77.84 267.49 72.9 269.46" />
                <line x1="51.19" y1="411.59" x2="65.72" y2="410.74" />
                <polyline points="49.22 334.61 51.19 411.59 52.68 447.77" />
                <path
                  d="M150.88,599s-66.82,2.28-98.7-29.61"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M70.72,571.49l-.39,1.93a1.5,1.5,0,0,1-2.15,1.05L52.7,566.73a1.43,1.43,0,0,1-.73-.8l-6.56-16.86a1.6,1.6,0,0,1-.09-.75l1-7.25a1.51,1.51,0,0,1,2.94-.22L55,560.94a1.49,1.49,0,0,0,.71.9l14.3,8A1.5,1.5,0,0,1,70.72,571.49Z"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M31.44,500.7s5.93-.36,6.92,11.49l6.91,36.52"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M67,514.16s0-65.14-5.92-53.3L49.22,490.47s1,51.33,7.89,40.47S67,514.16,67,514.16Z"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M60.36,462.62,47.24,490.47s2,60.21,10.86,69.09c0,0,28.62,19.74,92.78,19.74"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M150.88,548.71c-34.55,0-55.27-5.93-55.27-5.93-12.84-3-14.81-30.59-14.81-30.59a97.63,97.63,0,0,1-2,18.75c4.93,11.84,9.87,12.83,9.87,12.83s21.71,7.9,62.18,7.9"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M91.08,544.54S86.23,568,89.19,569.93c0,0,26.16,7.4,61.69,7.4"
                  transform="translate(0 0.08)"
                />
                <path
                  d="M69.45,521.56s2.47,7.41,9.38,10.37l-9.38,33.42L58.1,559.56l-4.61-10.85Z"
                  transform="translate(0 0.08)"
                />
                <line x1="69.94" y1="522.14" x2="65.01" y2="467.85" />
                <line x1="45.27" y1="467.85" x2="30.52" y2="482" />
                <path
                  d="M45.38,182s-18.76,7.89-24.68,19.74c0,0-2,3,0,7.89L40,200.29v-4.93l6.39-3.83Z"
                  transform="translate(0 0.08)"
                />
                {/* 4 Tires */}
                <g fill="#111111" stroke="none">
                  <rect
                    x="264.97"
                    y="82.91"
                    width="4.96"
                    height="69.12"
                    rx="2"
                    ry="2"
                  />
                  <rect
                    x="265.96"
                    y="427.37"
                    width="4.96"
                    height="69.12"
                    rx="2"
                    ry="2"
                  />
                  <rect
                    x="30.07"
                    y="82.91"
                    width="4.96"
                    height="69.12"
                    rx="2"
                    ry="2"
                  />
                  <rect
                    x="29.08"
                    y="427.37"
                    width="4.96"
                    height="69.12"
                    rx="2"
                    ry="2"
                  />
                </g>
                <line x1="216.13" y1="512.27" x2="83.87" y2="512.27" />
              </g>

              {/* Zone: Hood / Bonnet */}
              {activeZones.has("hood") && (
                <g
                  id="_hood_"
                  className="cursor-pointer"
                  onMouseEnter={() => handleZoneEnter("hood")}
                  onMouseLeave={handleZoneLeave}
                  onClick={() => handleZoneClick("hood")}
                >
                  <path
                    id="highlight-4"
                    d="M149.51,123.33c-59,0-80.08,13.62-87.54,22.23A2.68,2.68,0,0,1,57.25,144C55.46,120.28,52.72,53.76,76.47,38.6c0,0,24.64-19.42,73-19.42h-.11c48.39,0,73,19.42,73,19.42,23.75,15.16,21,81.68,19.22,105.41a2.68,2.68,0,0,1-4.72,1.55c-7.46-8.61-28.57-22.23-87.53-22.23"
                    transform="translate(0 0.08)"
                    fill="#7dd3fc"
                    fillOpacity={isHoodActive ? 0.35 : 0}
                    stroke="#0284c7"
                    strokeOpacity={isHoodActive ? 0.55 : 0}
                    strokeWidth="1.5"
                    className="transition-all duration-200"
                  />
                  <g
                    id="indicator-4"
                    style={{
                      opacity: activeZone && !isHoodActive ? 0.4 : 1,
                    }}
                    className="transition-opacity duration-200"
                  >
                    <circle
                      cx="149.45"
                      cy="82.92"
                      r="25"
                      fill="#f8d300"
                      className={isHoodActive ? "recon-pulse-circle" : "opacity-35"}
                    />
                    <circle
                      cx="149.45"
                      cy="82.92"
                      r="16.24"
                      fill="#f8d300"
                      fillOpacity={isHoodActive ? 0.65 : 0.45}
                    />
                    <circle
                      cx="149.45"
                      cy="82.92"
                      r="12.5"
                      fill={isHoodActive ? "#f8d300" : "#eab308"}
                    />
                    <circle
                      cx="149.45"
                      cy="82.92"
                      r="4.2"
                      fill="#1073ba"
                    />
                  </g>
                </g>
              )}

              {/* Zone: Front Wiper Blades */}
              {activeZones.has("wiperBlades") && (
                <g
                  id="_wiperBlades_"
                  className="cursor-pointer"
                  onMouseEnter={() => handleZoneEnter("wiperBlades")}
                  onMouseLeave={handleZoneLeave}
                  onClick={() => handleZoneClick("wiperBlades")}
                >
                  <path
                    id="highlight-8"
                    d="M150,134h-.51c-31.79-.36-96,16.32-95.56,22.7,0,.85.78,8.09.78,8.09-.06.21,28.05-18.23,94.92-18.47h.74c66.87.24,95,18.68,94.92,18.47,0,0,.74-7.24.78-8.09C246.53,150.3,181.79,133.61,150,134Z"
                    transform="translate(0 0.08)"
                    fill="#7dd3fc"
                    fillOpacity={isWiperActive ? 0.55 : 0}
                    stroke="#0284c7"
                    strokeOpacity={isWiperActive ? 0.75 : 0}
                    strokeWidth="1.5"
                    className="transition-all duration-200"
                  />
                  <g
                    id="indicator-8"
                    style={{
                      opacity: activeZone && !isWiperActive ? 0.4 : 1,
                    }}
                    className="transition-opacity duration-200"
                  >
                    <circle
                      cx="150"
                      cy="139.12"
                      r="25"
                      fill="#f8d300"
                      className={isWiperActive ? "recon-pulse-circle" : "opacity-35"}
                    />
                    <circle
                      cx="150"
                      cy="139.12"
                      r="16.24"
                      fill="#f8d300"
                      fillOpacity={isWiperActive ? 0.65 : 0.45}
                    />
                    <circle
                      cx="150"
                      cy="139.12"
                      r="12.5"
                      fill={isWiperActive ? "#f8d300" : "#eab308"}
                    />
                    <circle
                      cx="150"
                      cy="139.12"
                      r="4.2"
                      fill="#1073ba"
                    />
                  </g>
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* Desktop Right Column: Odd items (top) + 160-Point Inspection in slot 1 (bottom) */}
        <div className="hidden lg:flex lg:order-3 lg:w-[36%] flex-col justify-between py-2">
          <ul className="w-full divide-y-2 divide-[#eee] border-b-2 border-[#eee]">
            {rightItems.map(renderItemRow)}
          </ul>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 pt-8">
            {renderBadge(inspectionBadge)}
            <div aria-hidden="true" />
          </div>
        </div>

        {/* Mobile Bottom 2x2 Grid of Badges */}
        <div className="order-3 lg:hidden w-full pb-2">
          <div className="grid grid-cols-2 gap-x-4 gap-y-4 border-b-2 border-[#eee] pb-4">
            {DEFAULT_GENERAL_BADGES.map(renderBadge)}
          </div>
        </div>
      </div>
    </section>
  );
}
