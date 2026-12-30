"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Check,
  ShieldCheck,
  Award,
  Truck,
  MoveHorizontal,
  Disc3,
  Sparkles,
  FileText,
  Droplet,
  ClipboardCheck,
} from "lucide-react";
import certifiedWhiteEv from "@/assets/cars/certified-white-ev.png";

const ORBIT_FEATURES = [
  { icon: ShieldCheck, label: "Optimum Safety Certification" },
  { icon: Award, label: "6-Month / 10,000 km Warranty" },
  { icon: Truck, label: "24-Hour Roadside Assistance" },
  { icon: MoveHorizontal, label: "4-Wheel Alignment Check" },
  { icon: Disc3, label: "Brake & Tire Service (as Required)" },
  { icon: Sparkles, label: "Complete Interior & Exterior Detailing" },
  { icon: FileText, label: "CARFAX Vehicle History Report" },
  { icon: Droplet, label: "Fresh Oil & Filter Change" },
  { icon: ClipboardCheck, label: "150+ Point Vehicle Inspection" },
] as const;

const COUNT = ORBIT_FEATURES.length;
const STEP_DEG = 360 / COUNT;
const BASE_ANGLE_DEG = 90; // 6:00 bottom-center focal slot

// Timing constants (ms) mirroring Evercars' inspection orbit cadence
const EXPAND_ENTER_MS = 60;
const HOLD_EXPANDED_MS = 1900;
const COLLAPSE_TO_CHECK_MS = 520;
const ROTATE_STEP_MS = 680;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

type OrbitPhase = "arriving" | "expanded" | "collapsing" | "rotating";

export default function EssentialOrbitHero() {
  const [step, setStep] = useState(0);
  const [orbitOffsetDeg, setOrbitOffsetDeg] = useState(0);
  const [phase, setPhase] = useState<OrbitPhase>("arriving");
  const [checkedSet, setCheckedSet] = useState<Set<number>>(() => new Set());
  const [isPaused, setIsPaused] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);

  const activeIndex = ((step % COUNT) + COUNT) % COUNT;

  useEffect(() => {
    if (isPaused) return;

    const clearTimers = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    clearTimers();

    if (phase === "arriving") {
      // Brief frame as the icon settles at 6:00 so CSS width/opacity transition plays smoothly
      timerRef.current = setTimeout(() => {
        setPhase("expanded");
      }, EXPAND_ENTER_MS);
    } else if (phase === "expanded") {
      timerRef.current = setTimeout(() => {
        setPhase("collapsing");
      }, HOLD_EXPANDED_MS);
    } else if (phase === "collapsing") {
      // Mark checked right as the pill finishes collapsing back into a circle
      timerRef.current = setTimeout(() => {
        setCheckedSet((prev) => {
          const next = new Set(prev);
          next.add(activeIndex);
          return next;
        });
        setPhase("rotating");
      }, COLLAPSE_TO_CHECK_MS);
    } else if (phase === "rotating") {
      const startOffset = -step * STEP_DEG;
      const nextStep = step + 1;
      const targetOffset = -nextStep * STEP_DEG;
      const startTime = performance.now();

      const animate = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / ROTATE_STEP_MS, 1);
        const eased = easeInOutCubic(progress);
        const currentOffset = startOffset + (targetOffset - startOffset) * eased;
        setOrbitOffsetDeg(currentOffset);

        // Reset any green checkmark back to its original icon as it crosses the 12:00 shield
        setCheckedSet((prev) => {
          if (prev.size === 0) return prev;
          let changed = false;
          const next = new Set(prev);
          prev.forEach((idx) => {
            const rawAngle = (BASE_ANGLE_DEG + idx * STEP_DEG + currentOffset) % 360;
            const norm = ((rawAngle % 360) + 360) % 360;
            if (norm >= 242 && norm <= 298) {
              next.delete(idx);
              changed = true;
            }
          });
          return changed ? next : prev;
        });

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(animate);
        } else {
          setOrbitOffsetDeg(targetOffset);
          setStep(nextStep);
          setPhase("arriving");
        }
      };

      rafRef.current = requestAnimationFrame(animate);
    }

    return clearTimers;
  }, [phase, step, activeIndex, isPaused]);

  const handleSelectFeature = (idx: number) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    // Pick the nearest step index corresponding to feature idx so the ring stays aligned
    const baseLoop = Math.floor(step / COUNT) * COUNT;
    const targetStep = baseLoop + idx;
    setStep(targetStep);
    setOrbitOffsetDeg(-targetStep * STEP_DEG);
    setCheckedSet((prev) => {
      const next = new Set(prev);
      next.delete(idx);
      return next;
    });
    setPhase("arriving");
  };

  return (
    <section className="relative w-full overflow-hidden bg-white lg:mt-20">
      <div className="mx-auto">
        <div
          className="relative overflow-hidden px-4 pt-12 pb-10 sm:px-8 sm:pt-12 sm:pb-14  lg:px-12 lg:pt-14 lg:pb-16"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Centered Heading */}
          <div className="relative z-10 text-center">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#374151] sm:text-xs"
            >
              Protection Plans
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45 }}
              className="text-[28px] font-extrabold leading-[1.08] tracking-tight text-[#0F172A] sm:text-[42px] lg:text-[52px]"
            >
              Cardora Essential Package<span className="text-[#00A651]">.</span>
            </motion.h1>

            <p className="mx-auto mt-3 max-w-[540px] text-[14px] leading-6 text-[#6B7280] sm:text-[16px] lg:text-[17px]">
              A professionally prepared vehicle with added protection, reliability, and peace of mind from day one.
            </p>
          </div>

          {/* Orbit Stage (same animation on Desktop & Mobile/Tablet) */}
          <div className="relative mx-auto mt-8 aspect-[1.16/1] w-full max-w-[340px] sm:mt-10 sm:aspect-[1.58/1] sm:max-w-[560px] lg:mt-10 lg:aspect-[2.15/1] lg:max-w-[820px]">
            {/* Stationary Dotted Oval Track */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 460"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <ellipse
                cx="500"
                cy="235"
                rx="435"
                ry="178"
                fill="none"
                stroke="#9CA3AF"
                strokeWidth="3"
                strokeOpacity="0.45"
                strokeLinecap="round"
                strokeDasharray="1 16"
              />
            </svg>

            {/* Stationary Top-Center Black Shield Badge (12:00) */}
            <div
              className="pointer-events-none absolute left-1/2 top-[12.4%] z-30 -translate-x-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 48 54"
                className="h-9 w-8 drop-shadow-[0_6px_14px_rgba(0,0,0,0.18)] sm:h-12 sm:w-11 lg:h-[56px] lg:w-[50px]"
                fill="none"
              >
                <defs>
                  <linearGradient id="shield-glint" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="rgba(255,255,255,0)" />
                    <stop offset="50%" stopColor="rgba(255,255,255,0.22)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                  </linearGradient>
                  <clipPath id="shield-clip">
                    <path d="M24 2L44 10V26C44 38.5 34.8 47.7 24 52C13.2 47.7 4 38.5 4 26V10L24 2Z" />
                  </clipPath>
                </defs>
                <path
                  d="M24 2L44 10V26C44 38.5 34.8 47.7 24 52C13.2 47.7 4 38.5 4 26V10L24 2Z"
                  fill="#0B0F17"
                />
                <g clipPath="url(#shield-clip)">
                  <rect
                    x="-10"
                    y="0"
                    width="18"
                    height="60"
                    fill="url(#shield-glint)"
                    transform="skewX(-18)"
                  >
                    <animate
                      attributeName="x"
                      values="-24;68;68"
                      keyTimes="0;0.35;1"
                      dur="3.6s"
                      repeatCount="indefinite"
                    />
                  </rect>
                </g>
                <path
                  d="M15.5 26.5L21.5 32.5L33 20.5"
                  stroke="#FFFFFF"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Stationary Centered Car Cutout */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="pointer-events-none absolute left-1/2 top-[51%] z-10 w-[56%] -translate-x-1/2 -translate-y-1/2 sm:w-[56%] lg:w-[49%]"
            >
              <Image
                src={certifiedWhiteEv}
                alt="Cardora Essential Package certified vehicle"
                priority
                className="h-auto w-full object-contain drop-shadow-[0_14px_20px_rgba(15,23,42,0.14)]"
              />
            </motion.div>

            {/* Orbiting Feature Nodes */}
            {ORBIT_FEATURES.map(({ icon: Icon, label }, idx) => {
              const angleDeg = BASE_ANGLE_DEG + idx * STEP_DEG + orbitOffsetDeg;
              const rad = (angleDeg * Math.PI) / 180;
              const sin = Math.sin(rad);
              const cos = Math.cos(rad);

              // Exact SVG ellipse geometry in percentages (viewBox 0 0 1000 460, cx=500, cy=235, rx=435, ry=178)
              const leftPct = 50 + 43.5 * cos;
              const topPct = (235 / 460) * 100 + (178 / 460) * 100 * sin;

              // 3D depth scaling & opacity (front/bottom = 1, back/top = smaller & softer)
              const depth = (sin + 1) / 2; // 0 at top (12:00), 1 at bottom (6:00)
              const scale = 0.72 + 0.28 * depth;
              const opacity = 0.46 + 0.54 * depth;
              const zIndex = depth > 0.55 ? 30 : depth > 0.25 ? 20 : 5;

              const isExpanded = phase === "expanded" && idx === activeIndex;
              const isChecked = checkedSet.has(idx) && !isExpanded;

              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => handleSelectFeature(idx)}
                  aria-label={label}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    transform: `translate(-50%, -50%) scale(${isExpanded ? 1 : scale})`,
                    opacity: isExpanded ? 1 : opacity,
                    zIndex: isExpanded ? 40 : zIndex,
                  }}
                  className={`absolute inline-flex h-8 w-max max-w-[calc(100vw-2rem)] min-w-[32px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full border sm:h-10 sm:min-w-[40px] lg:h-11 lg:min-w-[44px] transition-[background-color,color,border-color,padding,box-shadow] duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isExpanded
                      ? "border-[#E5E7EB] bg-white px-3.5 text-[#111827] shadow-[0_10px_28px_rgba(15,23,42,0.12)] sm:px-4 lg:px-5"
                      : isChecked
                        ? "border-[#00C875] bg-[#00C875] px-[7px] text-white shadow-[0_4px_12px_rgba(0,200,117,0.28)] sm:px-[10px] lg:px-[11px]"
                        : "border-[#E5E7EB] bg-white px-[7px] text-[#4B5563] shadow-[0_4px_12px_rgba(15,23,42,0.08)] hover:border-[#00A651] hover:text-[#00A651] sm:px-[10px] lg:px-[11px]"
                  }`}
                >
                  {isChecked ? (
                    <Check
                      className="h-3.5 w-3.5 shrink-0 sm:h-[18px] sm:w-[18px] lg:h-5 lg:w-5"
                      strokeWidth={2.8}
                    />
                  ) : (
                    <Icon
                      className="h-3.5 w-3.5 shrink-0 sm:h-[18px] sm:w-[18px] lg:h-5 lg:w-5"
                      strokeWidth={1.9}
                    />
                  )}

                  <span
                    className={`grid transition-[grid-template-columns,opacity,margin] duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isExpanded
                        ? "ml-1.5 grid-cols-[1fr] opacity-100 sm:ml-2"
                        : "ml-0 grid-cols-[0fr] opacity-0"
                    }`}
                  >
                    <span className="overflow-hidden whitespace-nowrap text-[11px] font-semibold leading-normal tracking-[-0.01em] text-[#111827] sm:text-[13.5px] lg:text-[14px]">
                      {label}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
