/* =========================
   Trade-In Page View (Shared)
   Renders the Sell / Trade-In page for both the main /trade-in-my-car route
   and city-specific /sell-my-car-{city} location pages.
========================= */

"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Clock } from "lucide-react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import Image from "next/image";

import { getConstants } from "@/constants";
import { useAppConfig } from "@/app/providers";
import whiteSuv from "@/assets/cars/car-white-suv 1.png";
import QueryParamIframe from "@/components/common/QueryParamIframe";
import type { TradeInLocationPageConfig } from "@/lib/tradeInLocationPages";

const DEFAULT_STEPS = [
  {
    title: "Find your car",
    duration: "About 1 minute",
    description:
      "Enter your VIN or vehicle details to find the car you want to sell or trade.",
  },
  {
    title: "Tell us about your car",
    duration: "About 4 minutes",
    description:
      "Answer some quick questions about your car and its condition, and provide your details so we can contact you.",
  },
  {
    title: "We'll send you an offer",
    duration: "About 2 minutes",
    description:
      "If no additional information is required, you'll receive our offer for your car in one business day.",
  },
  {
    title: "Book an inspection and get paid",
    duration: "About 1 minute",
    description:
      "If you choose to accept our offer, you can book an inspection to confirm your car's condition and get paid.",
  },
];

const WHY_CARDS = [
  {
    eyebrow: "FAST",
    title: "A minute to a number",
    description:
      "Instant estimate from your VIN, and a firm offer within hours instead of a week of listings, lowballs, and no-shows.",
  },
  {
    eyebrow: "EASY",
    title: "All from your couch",
    description:
      "Photos, ownership, and payoff details straight from your phone. We take care of the paperwork and pay off your lender directly.",
  },
  {
    eyebrow: "TRANSPARENT",
    title: "The range, not just a number",
    description:
      "Every estimate comes with the market range behind it. One offer, the same at every step on Cardora. No desk, no re-negotiation.",
    hasRangeBar: true,
  },
];

function BanknoteIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="12" x="2" y="6" rx="2" />
      <circle cx="12" cy="12" r="2" />
      <path d="M6 12h.01M18 12h.01" />
    </svg>
  );
}

function BadgePercentIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" />
      <path d="m15 9-6 6" />
      <path d="M9 9h.01" />
      <path d="M15 15h.01" />
    </svg>
  );
}

const PAYOFF_CARDS = [
  {
    icon: BanknoteIcon,
    title: "Lower your down payment",
    description:
      "Your trade-in value applies directly to the car you're buying, shrinking what you pay out of pocket. As you shop, every payment estimate already includes it.",
  },
  {
    icon: BadgePercentIcon,
    title: "Pay less sales tax",
    description:
      "In Ontario, you're only taxed on the difference between your next car and your trade. On a $15,000 trade, that can be four figures back in your pocket.",
  },
];

const DEFAULT_FAQS = [
  {
    q: "How does selling my car to cardora work?",
    a: "cardora makes selling your car fast and easy. Simply enter your vehicle details, get an instant online offer, schedule a quick inspection, and get paid on the spot. No obligations, no pushy salespeople.",
  },
  {
    q: "What documents do I need to sell my car?",
    a: "You'll need: Valid government ID, Vehicle Ownership, All keys & fobs. If your car has a loan or lease, bring the payoff letter and we'll handle the rest.",
  },
  {
    q: "Do you buy cars that still have a loan or financing on them?",
    a: "Yes! cardora will pay off your existing loan or lease directly with the bank. If your car is worth more than the payoff, you keep the difference. If it's worth less, we'll guide you on the best options.",
  },
  {
    q: "How long is my online offer valid for?",
    a: "Your cardora offer is valid for 7 days. This gives you enough time to compare options or shop around without feeling rushed.",
  },
  {
    q: "How quickly do I get paid?",
    a: "You get paid the same day you bring your car in. Payment can be made via EMT, cheque, or direct deposit—whichever is easiest for you.",
  },
  {
    q: "Can I trade in my vehicle instead of selling it?",
    a: "Yes! You can trade in your current vehicle and use the value toward your next purchase. We handle all paperwork and give you the highest value possible to maximize your savings.",
  },
  {
    q: "Do I need to buy a car from cardora to sell you mine?",
    a: "Not at all. We buy cars even if you're not purchasing one from us. Many customers simply want cash or want to get rid of an unused vehicle.",
  },
  {
    q: "How does cardora determine my vehicle's value?",
    a: "We use real-time market data, vehicle history, condition reports, and recent sales in your area to give you an accurate and competitive offer. No guesswork—just transparent pricing.",
  },
  {
    q: "What if I owe more on my car than it's worth?",
    a: "This is very common. We can still buy your car. We'll calculate the shortfall and help you determine the best way to clear the loan. If trading in, you may be able to roll the balance into your next vehicle.",
  },
];

/* Animation Variants */
const heroTextContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
  },
};

const heroTextItem: Variants = {
  hidden: { opacity: 0, y: 25 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.215, 0.61, 0.355, 1.0] },
  },
};

const heroFormVariants: Variants = {
  hidden: { opacity: 0, y: 30, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.65, delay: 0.3, ease: "easeOut" },
  },
};

const graphicVariants: Variants = {
  hidden: { opacity: 0, scaleY: 0.8 },
  visible: {
    opacity: 1,
    scaleY: 1,
    transition: { duration: 0.8, delay: 0.4, ease: "easeOut" },
  },
};

/** Top-down car silhouette SVG pointing downward along the timeline road. */
function TopViewCar({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Side mirrors */}
      <rect x="2" y="80" width="7" height="10" rx="3" fill="#E4E4E7" stroke="#18181B" strokeWidth="1.5" />
      <rect x="55" y="80" width="7" height="10" rx="3" fill="#E4E4E7" stroke="#18181B" strokeWidth="1.5" />
      {/* Wheels */}
      <rect x="5" y="20" width="5" height="20" rx="2" fill="#18181B" />
      <rect x="54" y="20" width="5" height="20" rx="2" fill="#18181B" />
      <rect x="5" y="86" width="5" height="20" rx="2" fill="#18181B" />
      <rect x="54" y="86" width="5" height="20" rx="2" fill="#18181B" />
      {/* Main body */}
      <rect
        x="8"
        y="6"
        width="48"
        height="116"
        rx="16"
        fill="#FFFFFF"
        stroke="#18181B"
        strokeWidth="2"
      />
      {/* Hood lines */}
      <path d="M18 92 L20 112 M46 92 L44 112" stroke="#D4D4D8" strokeWidth="1.5" strokeLinecap="round" />
      {/* Rear window */}
      <path
        d="M16 20 C16 16, 48 16, 48 20 L45 36 C45 38, 19 38, 19 36 Z"
        fill="#18181B"
      />
      {/* Cabin roof */}
      <rect x="15" y="38" width="34" height="36" rx="8" fill="#F4F4F5" stroke="#D4D4D8" strokeWidth="1.2" />
      <rect x="19" y="42" width="26" height="24" rx="5" fill="#27272A" opacity="0.85" />
      {/* Front windshield (bottom since car drives downward) */}
      <path
        d="M15 74 L49 74 L47 93 C47 96, 17 96, 17 93 Z"
        fill="#18181B"
      />
      {/* Taillights (top) */}
      <rect x="12" y="8" width="11" height="4" rx="2" fill="#EF4444" />
      <rect x="41" y="8" width="11" height="4" rx="2" fill="#EF4444" />
      {/* Headlights (bottom) */}
      <rect x="12" y="116" width="11" height="4" rx="2" fill="#FEF08A" />
      <rect x="41" y="116" width="11" height="4" rx="2" fill="#FEF08A" />
    </svg>
  );
}

/** Shared centered section header with eyebrow pill, title, and subtitle. */
function SectionHeader({
  eyebrow,
  title,
  subtitle,
  dark = false,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
}) {
  return (
    <div className="max-w-[560px] mx-auto text-center">
      <div
        className={`inline-flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.14em] ${
          dark ? "text-white/50" : "text-zinc-500"
        }`}
      >
        <span className="h-[3px] w-[22px] rounded-full bg-primary" />
        <span>{eyebrow}</span>
      </div>
      <h2
        className={`mt-3 text-[28px] md:text-[36px] lg:text-[44px] font-bold tracking-tight leading-tight text-balance ${
          dark ? "text-white" : "text-zinc-900"
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-3 text-[16px] md:text-[18px] leading-relaxed ${
            dark ? "text-white/55" : "text-zinc-500"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

export interface TradeInPageViewProps {
  locationData?: TradeInLocationPageConfig;
}

export default function TradeInPageView({ locationData }: TradeInPageViewProps) {
  const appConfig = useAppConfig();
  const { SITE_CONFIG } = getConstants(appConfig);
  const [mode, setMode] = useState<"vehicle" | "vin">("vehicle");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const roadRef = useRef<HTMLDivElement | null>(null);
  const carRef = useRef<HTMLDivElement | null>(null);
  const [carTop, setCarTop] = useState(0);

  const TRADE_FORMS = {
    vehicle: {
      url: SITE_CONFIG.urls.tradeFormByVehicle,
    },
    vin: {
      url: SITE_CONFIG.urls.tradeFormByVin,
    },
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== "https://cardora.zopsoftware.com") {
        return;
      }

      const data = event.data;

      if (
        !data ||
        typeof data !== "object" ||
        data.type !== "css" ||
        typeof data.value !== "number" ||
        typeof data.element_id !== "string"
      ) {
        return;
      }

      const iframe = document.getElementById(
        data.element_id
      ) as HTMLIFrameElement | null;

      if (iframe) {
        iframe.style.height = `${Math.ceil(data.value)}px`;
      }
    };

    window.addEventListener("message", handleMessage);

    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, []);

  /* Scroll-driven car position along the vertical dashed road */
  useEffect(() => {
    let rafId: number | null = null;

    const updateCarPosition = () => {
      rafId = null;
      const roadEl = roadRef.current;
      if (!roadEl) return;

      const rect = roadEl.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const carHeight = carRef.current?.offsetHeight ?? 116;
      const maxTop = Math.max(0, roadEl.offsetHeight - carHeight - 24);

      // Progress 0 when road top reaches 65% of viewport, 1 when road bottom reaches 65%
      const anchor = viewportHeight * 0.6;
      const rawProgress = (anchor - rect.top) / Math.max(1, rect.height);
      const clamped = Math.min(1, Math.max(0, rawProgress));
      setCarTop(Math.round(clamped * maxTop));
    };

    const handleScrollOrResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateCarPosition);
    };

    updateCarPosition();
    window.addEventListener("scroll", handleScrollOrResize, { passive: true });
    window.addEventListener("resize", handleScrollOrResize, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScrollOrResize);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, []);

  const heroTitle = locationData?.hero.h1 ?? "Sell my car the easy way.";
  const howItWorksHeading =
    locationData?.howItWorks.heading ?? "The road to your offer";
  const steps = (locationData?.howItWorks.steps ?? DEFAULT_STEPS).map(
    (step, idx) => ({
      ...step,
      duration:
        "duration" in step && typeof step.duration === "string"
          ? step.duration
          : DEFAULT_STEPS[idx]?.duration ?? "Quick step",
    })
  );
  const faqHeading =
    locationData?.faq.heading ?? "Frequently asked";
  const faqs = locationData?.faq.items ?? DEFAULT_FAQS;

  const scrollToHero = () => {
    document.getElementById("trade-hero")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Hero / Quote form — Animated on Initial Page Entry */}
      <section id="trade-hero" className="w-full relative px-2 lg:px-24 lg:mt-18">
        <div className="mx-auto max-w-[1400px] px-2 md:px-9 pt-10 lg:pt-20 items-center lg:items-start relative z-10 flex flex-col lg:flex-row justify-between gap-6 lg:gap-10 pb-5">
          {/* Left: Animated Heading Typography Complex */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={heroTextContainer}
            className="w-full lg:w-auto text-left"
          >
            <motion.h1
              variants={heroTextItem}
              className={`font-bold text-gray-950 leading-[1.08] tracking-tight ${
                locationData
                  ? "text-[36px] md:text-[42px] lg:text-[52px] xl:text-[58px] md:max-w-xl"
                  : "text-[38px] md:text-[44px] lg:text-[66px] md:w-xl"
              }`}
            >
              {heroTitle}
            </motion.h1>
            <motion.p
              variants={heroTextItem}
              className="mt-4 lg:mt-6 text-[18px] lg:text-[23px] text-black max-w-xl leading-relaxed"
            >
              {locationData ? (
                locationData.hero.subLine
              ) : (
                <>
                  Fast, seamless and secure. It&apos;s the way everyone{" "}
                  <br className="hidden lg:inline" /> deserves.
                </>
              )}
            </motion.p>
          </motion.div>

          {/* Dynamic Wave, Axis Tracking Graphic and Tag for Mobile View */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={graphicVariants}
            className="block lg:hidden w-full relative pointer-events-none px-4"
          >
            <div className="w-full h-[180px] relative overflow-visible flex flex-col items-center justify-center">
              {/* Background Landscape Wave Line Vector */}
              <div className="absolute inset-x-0 top-14 -translate-y-1/2 w-full flex justify-center z-10">
                <svg
                  className=" w-full h-full"
                  viewBox="0 0 1440 500"
                  preserveAspectRatio="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M 0,310 C 350,310 400,340 648,313 C 800,295 1000,270 1440,310"
                    fill="none"
                    stroke="var(--color-primary-green3)"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              {/* Center Connected Data Badge Tracker Complex */}
              <div className="relative flex flex-col items-center">
                {/* Vertical Transparent Connector Bar Structure */}
                <div className="relative h-28 w-[38px] flex items-center justify-center z-0">
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary-green2/15 to-primary-green2/20" />
                  <div className="absolute inset-y-0 w-full bg-trade-gradient" />
                  <div className="absolute inset-y-4 w-[2px]">
                    <div
                      className="h-full w-full opacity-80"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(to bottom, white 0px, white 4px, transparent 4px, transparent 8px)",
                      }}
                    />
                  </div>
                </div>

                {/* Anchor Marker Circle Dot */}
                <div className="absolute top-[37%] z-20 flex items-center justify-center">
                  <div className="h-6 w-6 rounded-full bg-white border-[3.5px] border-primary-green2 shadow-md" />
                </div>

                {/* Valuation Floating Popup Tag */}
                <div className="bg-background-greenCard text-center px-8 py-3 rounded-xl shadow-md border border-background-greenGradientBorder/40 mt-1 z-20">
                  <div className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">
                    Jan 9, 2026
                  </div>
                  <div className="text-xl font-black text-gray-900 mt-0.5">$18,400</div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Quote Form Card Container */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={heroFormVariants}
            className="rounded-2xl shadow-xl lg:mr-7 p-5 md:p-8 pb-0 md:pb-0 w-full max-w-[440px] lg:justify-self-end z-10 bg-white border border-border-lightGray/80"
          >
            <div className="flex mb-6 cursor-pointer border-b border-border-standard">
              <button
                onClick={() => setMode("vehicle")}
                className={`flex-1 text-center pb-3 text-[16px] md:text-[18px] font-bold transition-all relative cursor-pointer ${
                  mode === "vehicle" ? "text-gray-900" : "text-gray-500"
                }`}
              >
                By Vehicle
                {mode === "vehicle" && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-brand2" />
                )}
              </button>

              <button
                onClick={() => setMode("vin")}
                className={`flex-1 text-center pb-3 text-[16px] md:text-[18px] font-bold transition-all relative cursor-pointer ${
                  mode === "vin" ? "text-gray-900" : "text-gray-500"
                }`}
              >
                VIN
                {mode === "vin" && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-primary-green2 rounded-full" />
                )}
              </button>
            </div>

            <QueryParamIframe
              key={mode}
              id={
                mode === "vehicle"
                  ? "trade_form_with_autodropdown"
                  : "trade_form_with_vin"
              }
              src={TRADE_FORMS[mode].url}
              title={
                mode === "vehicle" ? "Trade Form By Vehicle" : "Trade Form By VIN"
              }
              width="100%"
              scrolling="no"
              className="w-full border-0 block transition-[height] duration-300 ease-out"
              style={{
                height: mode === "vehicle" ? "447px" : "327px",
                minHeight: mode === "vehicle" ? "447px" : "327px",
              }}
            />
          </motion.div>
        </div>

        {/* Desktop Only Background Wave & Axis Graphic Overlays */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={graphicVariants}
          className="hidden lg:block absolute bottom-0 left-0 right-0 w-full pointer-events-none z-0"
        >
          <div className="absolute xl:-bottom-14 2xl:-bottom-20 lg:-bottom-5 w-full z-10">
            <svg
              className=" w-full h-full z-10 pointer-events-none"
              viewBox="0 0 1440 500"
              preserveAspectRatio="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M 0,310 C 350,310 400,340 648,313 C 800,295 1000,270 1440,310"
                fill="none"
                stroke="var(--color-primary-green3)"
                strokeWidth="12"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="absolute bottom-0 left-1/2 -translate-x-16 flex flex-col items-center z-10">
            {/* Vertical Transparent Connector Bar */}
            <div className="relative h-96 w-[44px] flex items-end justify-center ">
              <div className="absolute inset-0 rounded-full bg-gradient-to-b from-transparent via-primary-green2/15 to-primary-green2/20" />
              <div className="absolute inset-y-0 rounded-full bg-trade-gradient" />
              <div className="absolute inset-y-6 w-[2px]">
                <div
                  className="h-full w-full opacity-80"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(to bottom, white 0px, white 6px, transparent 6px, transparent 12px)",
                  }}
                />
              </div>
            </div>

            {/* Marker */}
            <div className="absolute bottom-[32%] z-20 flex items-center justify-center">
              <div className="h-8 w-8 rounded-full bg-white border-[4px] border-primary-green2 shadow-md" />
            </div>

            <div className="absolute top-full left-1/2 -mt-5 -translate-x-1/2 w-[44px] h-32 bg-gradient-to-b from-background-greenGradientMid/50 to-transparent" />

            {/* Valuation Floating Popup Tag */}
            <div className="bg-background-greenCard text-center px-9 py-4 rounded-xl shadow-md -translate-y-4 z-20">
              <div className="text-[10px] text-gray-500 uppercase tracking-wider">
                Jan 9, 2026
              </div>
              <div className="text-2xl font-semibold font-black text-gray-900 mt-0.5">
                $18,400
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* How it works — Vertical Road Timeline + Scroll-Driven Car Animation */}
      <section className="w-full bg-[#FAFAF8] py-16 sm:py-24">
        <div className="max-w-[1160px] mx-auto px-6">
          <SectionHeader
            eyebrow="How it works"
            title={howItWorksHeading}
            subtitle="Three stops. No dealership visits, no strangers test-driving your car, no games."
          />

          {/* Road & Alternating Step Cards */}
          <div ref={roadRef} className="relative max-w-[940px] mx-auto mt-16 pb-10">
            {/* Vertical Dashed Road Line */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-7 md:left-1/2 md:-translate-x-1/2 w-0 border-l-[3px] border-dashed border-[#DCDCD5]"
            />

            {/* Scroll-Driven Top-Down Car */}
            <div
              ref={carRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-7 md:left-1/2 -translate-x-1/2 z-[2] drop-shadow-[0_10px_8px_rgba(13,13,17,0.22)] transition-[top] duration-75 ease-out"
              style={{ top: `${carTop}px` }}
            >
              <TopViewCar className="w-[46px] md:w-[58px] h-auto" />
            </div>

            {steps.map((step, index) => {
              const isRight = index % 2 === 1;
              const isLast = index === steps.length - 1;
              return (
                <motion.div
                  key={step.title}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-60px" }}
                  variants={fadeInUp}
                  transition={{ delay: index * 0.08 }}
                  className={`relative z-[1] grid items-center grid-cols-[76px_1fr] md:grid-cols-[1fr_120px_1fr] ${
                    isLast ? "mb-0" : "mb-10 md:mb-20"
                  }`}
                >
                  <div
                    className={`col-start-2 rounded-2xl bg-white border border-zinc-200/80 p-6 sm:p-7 shadow-[0_12px_40px_-20px_rgba(13,13,17,0.12)] ${
                      isRight ? "md:col-start-3" : "md:col-start-1"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-[17px] mb-3.5">
                      {index + 1}
                    </div>
                    <h3 className="text-[19px] md:text-[22px] font-bold tracking-tight text-zinc-900">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[15px] md:text-[17px] leading-relaxed text-zinc-600">
                      {step.description}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/25 px-3 py-1.5 text-xs font-bold text-zinc-900">
                      <Clock className="w-3 h-3 text-primary" />
                      {step.duration}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Cardora — Dark 3-Card Value Proposition + Market Range Visual */}
      <section className="w-full bg-[#0D0D11] text-white py-16 sm:py-24">
        <div className="max-w-[1160px] mx-auto px-6">
          <SectionHeader
            eyebrow="Why Cardora"
            title="Fast. Easy. Transparent."
            // subtitle='That&apos;s the whole pitch. No "we pay the most" promises, just a clean process and a number you can trust.'
            dark
          />

          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5">
            {WHY_CARDS.map((card, index) => (
              <motion.div
                key={card.eyebrow}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-60px" }}
                variants={fadeInUp}
                transition={{ delay: index * 0.08 }}
                className="h-full rounded-2xl bg-[#1A1A20] border border-white/10 p-7 sm:p-8 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
                    {card.eyebrow}
                  </div>
                  <h3 className="mt-3 text-[19px] md:text-[22px] font-bold tracking-tight text-white">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-[15px] md:text-[17px] leading-relaxed text-white/60">
                    {card.description}
                  </p>
                </div>

                {card.hasRangeBar && (
                  <div className="mt-6">
                    <div className="flex items-center justify-between text-sm tabular-nums text-white/55">
                      <span>$16,900</span>
                      <span>$20,100</span>
                    </div>
                    <div className="relative h-2 rounded-full bg-white/20 mt-2">
                      <div
                        className="absolute inset-y-0 rounded-full bg-primary"
                        style={{ left: "18%", right: "18%" }}
                      />
                      <div className="absolute -top-1 left-1/2 w-4 h-4 -translate-x-1/2 rounded-full bg-primary ring-2 ring-[#1A1A20]" />
                    </div>
                    <p className="mt-2.5 text-xs text-white/45">
                      You always see where your car sits.
                    </p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          <p className="max-w-[640px] mx-auto mt-14 text-center text-[15px] text-white/55">
            One number that&apos;s real beats a big number that shrinks at the desk.{" "}
            <b className="text-white font-semibold">
              Your Cardora offer is the same on day one and day seven, with zero surprises.
            </b>
          </p>
        </div>
      </section>

      {/* The payoff — 2-Column Deal Benefits */}
      <section className="w-full bg-[#FAFAF8] py-16 sm:py-24">
        <div className="max-w-[1160px] mx-auto px-6">
          <SectionHeader
            eyebrow="The payoff"
            title="What your trade does for your deal"
            subtitle="Your offer plugs straight into your next purchase on Cardora, automatically."
          />

          <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-5 max-w-[940px] mx-auto">
            {PAYOFF_CARDS.map((card, index) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-60px" }}
                  variants={fadeInUp}
                  transition={{ delay: index * 0.08 }}
                  className="h-full rounded-2xl bg-white border border-zinc-200/80 p-8"
                >
                  <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/25 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-[#0D0D11]" />
                  </div>
                  <h3 className="text-[19px] md:text-[22px] font-bold tracking-tight text-zinc-900">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-[15px] md:text-[17px] leading-relaxed text-zinc-600">
                    {card.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Local Editorial Section (Location Pages Only) */}
      {locationData?.localSection.blocks &&
        locationData.localSection.blocks.length > 0 && (
          <section className="w-full px-3 lg:px-24 pb-10 lg:pb-14">
            <div className="mx-auto max-w-[1400px] px-2 md:px-9">
              <div className="bg-white rounded-2xl border border-border-standard p-6 sm:p-8 lg:p-12 shadow-2xs">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
                  {locationData.localSection.blocks.map((block) => (
                    <div key={block.heading}>
                      <h2 className="text-[22px] md:text-[26px] lg:text-[28px] font-bold text-gray-900 leading-snug mb-3">
                        {block.heading}
                      </h2>
                      <p className="text-[16px] md:text-[17px] text-gray-700 leading-relaxed">
                        {block.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

      {/* FAQs */}
      <section className="w-full bg-[#fafaf9] lg:mb-0 mb-6 lg:mt-0 px-3 lg:px-24">
        <div className="mx-auto max-w-[1400px] px-2 md:px-9 py-10 md:py-0 md:pb-20">
          <div className="mb-8 md:mb-12 text-center">
            <div className="mb-3 flex items-center justify-center gap-2">
              <span className="h-[3px] w-5 bg-brand" aria-hidden="true" />
              <span className="text-[12px] font-bold tracking-[0.12em] text-slate-600">
                QUESTIONS
              </span>
            </div>
            <h2 className="text-[30px] md:text-[36px] font-bold tracking-tight text-black leading-tight">
              {faqHeading}
            </h2>
          </div>

          {/* Staggered Row Entry Container */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={containerVariants}
            className="mx-auto max-w-[760px] space-y-3"
          >
            {faqs.map((faq, i) => (
              <motion.div
                key={faq.q}
                variants={fadeInUp}
                className="overflow-hidden rounded-2xl border border-[#dfe1e5] bg-white"
              >
                <button
                  type="button"
                  aria-expanded={openFaq === i}
                  aria-controls={`trade-in-faq-answer-${i}`}
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex min-h-[68px] w-full cursor-pointer items-center justify-between px-5 md:px-6 text-left transition-colors duration-200"
                >
                  <span className="pr-4 text-[16px] md:text-[18px] font-bold leading-snug text-black">
                    {faq.q}
                  </span>
                  <motion.div
                    animate={{ rotate: openFaq === i ? 180 : 0 }}
                    transition={{ duration: 0.2, ease: "easeInOut" }}
                    className="shrink-0 text-slate-500"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </motion.div>
                </button>

                {/* Accordion Expansion Drawer */}
                <AnimatePresence initial={false}>
                  {openFaq === i && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                      id={`trade-in-faq-answer-${i}`}
                      className="overflow-hidden bg-white"
                    >
                      <div className="px-5 md:px-6 pb-5 text-[14px] md:text-[15px] leading-relaxed text-slate-600">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Final Dark CTA Banner */}
      <section className="relative overflow-hidden bg-[#0D0D11] text-white py-16 sm:py-24">
        <Image
          src={whiteSuv}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -bottom-4 w-[380px] max-w-none opacity-[0.14] hidden sm:block"
        />
        <div className="relative max-w-[1160px] mx-auto px-6 text-center">
          <h2 className="text-[28px] md:text-[36px] lg:text-[44px] font-bold tracking-tight leading-tight text-balance">
            Ready to see your number?
          </h2>
          <p className="mt-3 text-[16px] md:text-[18px] leading-relaxed text-white/55">
            Takes about a minute. No obligation. The offer is yours whether you use it or not.
          </p>
          <button
            type="button"
            onClick={scrollToHero}
            className="mt-7 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90 px-9 h-12 text-base font-bold shadow cursor-pointer transition-colors"
          >
            Get my estimate
          </button>
        </div>
      </section>
    </div>
  );
}
