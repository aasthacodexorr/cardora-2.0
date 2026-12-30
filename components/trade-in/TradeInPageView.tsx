/* =========================
   Trade-In / Sell Page View (Shared)
   Evercars-inspired clean layout styled to match Cardora's rounded-[14px]
   sections and rounded-lg buttons, live inventory vehicles in the
   scroll-animated showcase panel, and a click-to-open QueryParamIframe modal.
   Shared by /trade-in-my-car and city-specific /sell-my-car-{city} routes.
========================= */

"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Star, Tag, Truck, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
  Variants,
} from "framer-motion";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";

import { getConstants } from "@/constants";
import { useAppConfig } from "@/app/providers";
import QueryParamIframe from "@/components/common/QueryParamIframe";
import type { TradeInLocationPageConfig } from "@/lib/tradeInLocationPages";

import googleLogo from "@/assets/brand/google.png";
import uberLogo from "@/assets/brand/uber.png";
import heroShowroomImg from "@/assets/cars/quality-3.png";
import inspectionBayImg from "@/assets/cars/quality-2.png";
import couchOfferImg from "@/assets/cards/skipDeal.png";
import teamShowroomImg from "@/assets/icons/sale-services.jpg";
import lotHondaCrv from "@/assets/sell/cardora-lot/honda-crv.png";
import lotPickupTruck from "@/assets/sell/cardora-lot/pickup-truck.png";
import lotToyotaRav4 from "@/assets/sell/cardora-lot/toyota-rav4.png";
import lotHondaCivic from "@/assets/sell/cardora-lot/honda-civic.png";
import lotToyotaCamry from "@/assets/sell/cardora-lot/toyota-camry.png";
import showroomExteriorImg from "@/assets/sell/cardora-showroom-exterior.jpg";
import homePickupImg from "@/assets/sell/cardora-home-pickup.jpg";

/* ─── Inline Icons (compatible with lucide-react v1.21+) ─────────────────── */

function GoogleGIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function DollarCircleIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 7v10" />
      <path d="M14.8 9.2c-.5-.8-1.5-1.2-2.8-1.2-1.6 0-2.8.8-2.8 2s1 1.7 2.8 2c1.8.3 2.8.8 2.8 2s-1.2 2-2.8 2c-1.4 0-2.5-.5-3-1.4" />
    </svg>
  );
}

function MessageCircleIcon({ className }: { className?: string }) {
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
      <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
      <path d="M8 12h.01M12 12h.01M16 12h.01" />
    </svg>
  );
}

/* ─── Content ────────────────────────────────────────────────────────────── */

const DEFAULT_STEPS = [
  {
    title: "Get your offer",
    description: "Tell us about your car to begin.",
  },
  {
    title: "Choose a time",
    description: "Book a pickup or drop-off time.",
  },
  {
    title: "You get paid",
    description: "Choose cash or trade-in credit.",
  },
];

const STEP_ICONS = [Tag, Truck, DollarCircleIcon];

const PAID_STEPS = [
  {
    id: "docs",
    title: "Send your docs",
    description:
      "Send your requested docs so we can confirm ownership and payment details.",
    image: couchOfferImg,
    alt: "Sellers uploading their vehicle documents from home",
    objectPosition: "object-[50%_18%]",
  },
  {
    id: "check",
    title: "Quick car check",
    description:
      "We'll quickly inspect your car to confirm its condition and the information you provided.",
    image: inspectionBayImg,
    alt: "Cardora technician inspecting a vehicle",
    objectPosition: "object-[50%_25%]",
  },
  {
    id: "payment",
    title: "Fast payment",
    description:
      "Get paid in person or online, or use your trade-in credit towards Cardora purchase.",
    image: teamShowroomImg,
    alt: "Cardora team ready to assist with your payout",
    objectPosition: "object-[50%_15%]",
  },
];

const DROP_OFF_OPTIONS = [
  {
    title: "Home pickup",
    line1: "Get your offer",
    line2: "We'll pick up your car at home.",
    image: homePickupImg,
    alt: "Cardora specialist securing a vehicle on a cardora.ca home pickup flatbed truck",
  },
  {
    title: "Drop-off in Brampton",
    line1: "8050 Dixie Rd",
    line2: "Brampton, ON L6T 4W6",
    image: showroomExteriorImg,
    alt: "Cardora Pre-Owned Outlet showroom exterior in Brampton",
  },
];

const COMPARISON_ROWS = [
  {
    cardora: "Get offer in minutes",
    dealer: "Wait through an appraisal",
    privateParty: "Screen buyers and offers",
  },
  {
    cardora: "Firm offer, no haggling",
    dealer: "Negotiate your offer",
    privateParty: "Negotiate with buyers",
  },
  {
    cardora: "Same-day payment",
    dealer: "Payment can take longer",
    privateParty: "Handle payment and fraud risk",
  },
  {
    cardora: "Choose pickup or drop-off",
    dealer: "Work around dealer hours",
    privateParty: "Meet with strangers",
  },
];

const LOT_CARS: Array<{
  id: string;
  image: StaticImageData;
  alt: string;
  price: string;
  label: string;
  risePct: string;
  hideMobile: boolean;
}> = [
  {
    id: "honda-crv",
    image: lotHondaCrv,
    alt: "Dark gray Honda CR-V top-down view",
    price: "$34,200",
    label: "Trade-in",
    risePct: "-24%",
    hideMobile: false,
  },
  {
    id: "pickup-truck",
    image: lotPickupTruck,
    alt: "Dark green crew-cab pickup truck top-down view",
    price: "$46,900",
    label: "Cash",
    risePct: "-29%",
    hideMobile: false,
  },
  {
    id: "toyota-rav4",
    image: lotToyotaRav4,
    alt: "Silver Toyota RAV4 top-down view",
    price: "$31,800",
    label: "Cash",
    risePct: "-20%",
    hideMobile: false,
  },
  {
    id: "honda-civic",
    image: lotHondaCivic,
    alt: "Blue Honda Civic top-down view",
    price: "$26,500",
    label: "Trade-in",
    risePct: "-27%",
    hideMobile: true,
  },
  {
    id: "toyota-camry",
    image: lotToyotaCamry,
    alt: "Burgundy Toyota Camry top-down view",
    price: "$29,400",
    label: "Trade-in",
    risePct: "-23%",
    hideMobile: true,
  },
];

const DEFAULT_FAQS = [
  {
    q: "How does selling my car to Cardora work?",
    a: "Cardora makes selling your car fast and easy. Simply enter your vehicle details, get an instant online offer, schedule a quick inspection, and get paid on the spot. No obligations, no pushy salespeople.",
  },
  {
    q: "What documents do I need to sell my car?",
    a: "You'll need: Valid government ID, Vehicle Ownership, and all keys & fobs. If your car has a loan or lease, bring the payoff letter and we'll handle the rest.",
  },
  {
    q: "Do you buy cars that still have a loan or financing on them?",
    a: "Yes! Cardora will pay off your existing loan or lease directly with the bank. If your car is worth more than the payoff, you keep the difference. If it's worth less, we'll guide you on the best options.",
  },
  {
    q: "How long is my online offer valid for?",
    a: "Your Cardora offer is valid for 7 days. This gives you enough time to compare options or shop around without feeling rushed.",
  },
  {
    q: "How quickly do I get paid?",
    a: "You get paid the same day you bring your car in. Payment can be made via EMT, cheque, or direct deposit — whichever is easiest for you.",
  },
  {
    q: "Can I trade in my vehicle instead of selling it?",
    a: "Yes! You can trade in your current vehicle and use the value toward your next purchase. We handle all paperwork and give you the highest value possible to maximize your savings.",
  },
  {
    q: "Do I need to buy a car from Cardora to sell you mine?",
    a: "Not at all. We buy cars even if you're not purchasing one from us. Many customers simply want cash or want to get rid of an unused vehicle.",
  },
  {
    q: "How does Cardora determine my vehicle's value?",
    a: "We use real-time market data, vehicle history, condition reports, and recent sales in your area to give you an accurate and competitive offer. No guesswork — just transparent pricing.",
  },
  {
    q: "What if I owe more on my car than it's worth?",
    a: "This is very common. We can still buy your car. We'll calculate the shortfall and help you determine the best way to clear the loan. If trading in, you may be able to roll the balance into your next vehicle.",
  },
];

/* ─── Motion Variants ────────────────────────────────────────────────────── */

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
  },
};

/* ─── Helper UI ──────────────────────────────────────────────────────────── */

function GoogleRatingInline({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Image
        src={googleLogo}
        alt="Google"
        width={80}
        height={27}
        className="h-[24px] sm:h-[26px] w-auto object-contain"
      />
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className="w-[18px] h-[18px] fill-neutral-950 text-neutral-950"
          />
        ))}
      </span>
      <span className="text-[16px] font-semibold tabular-nums text-neutral-950">
        5.0
      </span>
    </span>
  );
}

function LotCarItem({
  car,
  scrollYProgress,
}: {
  car: (typeof LOT_CARS)[number];
  scrollYProgress: ReturnType<typeof useScroll>["scrollYProgress"];
}) {
  const carY = useTransform(scrollYProgress, [0.1, 0.85], ["20%", car.risePct]);

  return (
    <li
      className={`relative min-w-0 flex-1 ${
        car.hideMobile ? "hidden md:block" : ""
      }`}
    >
      {/* Tall 9:16 portrait slot matching Evercars overhead car spacing */}
      <div className="w-full pt-[185%]" aria-hidden="true" />

      {/* Green checkmark + Price + Label stack sitting UNDER the car (revealed on scroll) */}
      <div className="absolute inset-x-0 -bottom-8 sm:-bottom-0 sm:bottom-0 md:bottom-0 flex flex-col items-center gap-1 text-center z-0">
        <span className="inline-flex shrink-0 items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-primary text-white">
          <Check className="w-3.5 h-3.5 stroke-[3]" />
        </span>
        <p className="text-[13px] sm:text-[15px] md:text-[17px] font-semibold tabular-nums text-neutral-950 leading-tight mt-0.5">
          {car.price}
        </p>
        <p className="text-[11.5px] sm:text-[13px] md:text-[14px] font-normal text-neutral-500 leading-tight">
          {car.label}
        </p>
      </div>

      {/* Transparent top-down vehicle cutout sitting ON TOP and driving upward on scroll */}
      <motion.div
  style={{ y: carY }}
  className="absolute inset-0 z-10 pointer-events-none bg-transparent"
>
  <Image
    src={car.image}
    alt={car.alt}
    fill
    sizes="(max-width: 768px) 100vw, 20vw"
    className="object-contain object-center scale-150"
  />
</motion.div>
    </li>
  );
}

/**
 * Scroll-animated "We buy hundreds of cars every month" panel:
 * - Same Evercars expanding gray background animation (`scale` + `borderRadius`)
 * - 5 custom top-down Cardora vehicle cutouts (3 on mobile, 5 on md+)
 *   drifting upward to reveal the green checkmark, price, and label beneath
 */
function WeBuyShowcase({ onGetOffer }: { onGetOffer: () => void }) {
  const sectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end center"],
  });

  const panelScale = useTransform(scrollYProgress, [0, 0.45], [0.92, 1]);
  const panelRadius = useTransform(scrollYProgress, [0, 0.45], [36, 14]);

  return (
    <section
      ref={sectionRef}
      className="w-full py-8 sm:py-8 overflow-x-clip"
    >
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
        <div className="relative isolate w-full overflow-hidden rounded-[14px] p-5 md:p-10 flex flex-col gap-6">
          {/* Animated expanding gray background layer */}
          <motion.div
            aria-hidden="true"
            style={{ scale: panelScale, borderRadius: panelRadius }}
            className="absolute inset-0 z-0 bg-[#F4F4F5] will-change-transform origin-center"
          />

          {/* Centered Header Block */}
          <div className="relative z-20 flex flex-col items-center justify-start gap-4 text-center pt-4 md:pt-6 lg:pt-6">
            <h2 className="text-[32px] sm:text-[42px] lg:text-[50px] font-semibold tracking-[-0.03em] leading-[1.06] text-neutral-950 max-w-[34rem]">
              We buy hundreds of cars every month
            </h2>
            <p className="text-[19px] sm:text-[22px] font-semibold text-neutral-500">
              Let&apos;s make your car next
            </p>
            <button
              type="button"
              onClick={onGetOffer}
              className="mt-1 inline-flex items-center justify-center h-12 px-8 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-white text-[15px] font-semibold transition-colors cursor-pointer"
            >
              Get your offer
            </button>
          </div>

          {/* 5 Top-Down Cutout Cars Row (3 on mobile, 5 on md+) */}
          <div className="relative z-10 pt-8 md:pt-10 lg:pt-12 pb-12 md:pb-4">
            <ul className="flex list-none items-end m-0 p-0">
              {LOT_CARS.map((car) => (
                <LotCarItem
                  key={car.id}
                  car={car}
                  scrollYProgress={scrollYProgress}
                />
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Main Component ─────────────────────────────────────────────────────── */

export interface TradeInPageViewProps {
  locationData?: TradeInLocationPageConfig;
}

export default function TradeInPageView({
  locationData,
}: TradeInPageViewProps) {
  const appConfig = useAppConfig();
  const { SITE_CONFIG, ADDRESS } = getConstants(appConfig);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"vehicle" | "vin">("vehicle");
  const [activePaidStep, setActivePaidStep] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showStickyCta, setShowStickyCta] = useState(false);

  const TRADE_FORMS = {
    vehicle: { url: SITE_CONFIG.urls.tradeFormByVehicle },
    vin: { url: SITE_CONFIG.urls.tradeFormByVin },
  };

  const openOfferModal = (mode: "vehicle" | "vin" = "vehicle") => {
    setModalMode(mode);
    setModalOpen(true);
  };

  // Preserve dynamic iframe height messaging from zopsoftware
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== "https://cardora.zopsoftware.com") return;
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
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  // Lock body scroll & handle Escape key when iframe modal is open
  useEffect(() => {
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [modalOpen]);

  // Show floating CTA bar once scrolled past hero
  useEffect(() => {
    const handleScroll = () => {
      const heroEl = document.getElementById("trade-hero");
      if (!heroEl) return;
      const rect = heroEl.getBoundingClientRect();
      setShowStickyCta(rect.bottom < 80);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const heroTitle = locationData?.hero.h1 ?? null;
  const howItWorksHeading =
    locationData?.howItWorks.heading ?? "How it works";
  const steps = (locationData?.howItWorks.steps ?? DEFAULT_STEPS).slice(0, 3);
  const faqHeading =
    locationData?.faq.heading ?? "Frequently asked questions";
  const faqs = locationData?.faq.items ?? DEFAULT_FAQS;

  const half = Math.ceil(faqs.length / 2);
  const leftFaqs = faqs.slice(0, half).map((item, idx) => ({ ...item, idx }));
  const rightFaqs = faqs
    .slice(half)
    .map((item, idx) => ({ ...item, idx: idx + half }));

  const dropOffCards = DROP_OFF_OPTIONS.map((card, i) =>
    i === 1 && ADDRESS?.street
      ? {
          ...card,
          line1: ADDRESS.street,
          line2: `${ADDRESS.city}, ${ADDRESS.province} ${ADDRESS.postalCode}`,
        }
      : card
  );

  const activeStep = PAID_STEPS[activePaidStep] ?? PAID_STEPS[0];

  return (
    <div className="min-h-screen bg-white text-neutral-950 overflow-x-clip">
      {/* ─── 1. HERO SECTION ──────────────────────────────────────────────── */}
      <section
        id="trade-hero"
        className="w-full pt-10 md:pt-6 pb-4 lg:pt-32 lg:pb-6"
      >
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
          <div className="relative w-full overflow-hidden rounded-[20px] sm:rounded-[24px] bg-neutral-900 min-h-[420px] sm:min-h-[500px] lg:h-[580px] flex flex-col justify-end p-6 sm:p-10 lg:p-14">
            {/* Hero background video */}
            <video
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-label="Cardora specialist inspecting a vehicle in our modern showroom"
              className="absolute inset-0 h-full w-full object-cover object-center"
            >
              <source
                src="https://phaeton.b-cdn.net/cardora/cardora-sell-and-purchase-clean.mp4"
                type="video/mp4"
              />
            </video>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 max-w-2xl"
            >
              {heroTitle ? (
                <h1 className="text-[36px] sm:text-[48px] lg:text-[62px] font-bold tracking-[-0.03em] leading-[1.06] text-white drop-shadow-sm">
                  {heroTitle}
                </h1>
              ) : (
                <h1 className="text-[38px] sm:text-[50px] lg:text-[64px] font-bold tracking-[-0.03em] leading-[1.05] text-white drop-shadow-sm">
                  Sell or trade
                  <br />
                  your car to Cardora
                </h1>
              )}

              {/* Trust Badges Row */}
              <div className="mt-5 sm:mt-6 flex flex-wrap items-center gap-3 sm:gap-3.5">
                <div className="inline-flex items-center rounded-[12px] border border-[#00af66]/85 bg-black/55 px-4 py-2.5 backdrop-blur-md">
                  <div className="flex flex-col leading-tight">
                    <span className="text-[16px] sm:text-[19px] font-bold text-white tabular-nums">
                      70,000+
                    </span>
                    <span className="text-[11.5px] sm:text-[12.5px] font-medium text-white/85">
                      cars purchased*
                    </span>
                  </div>
                </div>

                <div className="inline-flex items-center gap-3 rounded-[12px] border border-[#00af66]/85 bg-black/55 px-4 py-2.5 backdrop-blur-md">
                  <GoogleGIcon className="h-7 w-7 sm:h-8 sm:w-8 shrink-0" />
                  <span className="h-8 w-px bg-white/30" aria-hidden="true" />
                  <div className="flex flex-col leading-tight">
                    <span className="inline-flex items-center gap-1.5 text-[16px] sm:text-[19px] font-bold text-white tabular-nums">
                      4.8
                      <Star className="h-4 w-4 sm:h-[18px] sm:w-[18px] fill-[#FACC15] text-[#FACC15]" />
                    </span>
                    <span className="text-[11.5px] sm:text-[12.5px] font-medium text-white/85">
                      Google Rating
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openOfferModal("vehicle")}
                className="mt-5 sm:mt-6 inline-flex items-center justify-center gap-2.5 h-12 sm:h-14 px-8 sm:px-9 rounded-[12px] bg-[#00af66] hover:bg-[#059b5c] text-white text-[16px] sm:text-[17px] font-semibold shadow-[0_16px_40px_-8px_rgba(0,0,0,0.45)] transition-all hover:scale-[1.02] cursor-pointer"
              >
                <span>Get Your Offer</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </motion.div>

            <p className="relative z-10 mt-4 sm:mt-0 sm:absolute sm:bottom-3.5 sm:right-6 lg:right-10 text-[10px] sm:text-[11px] leading-snug text-white/75 sm:text-right">
              *Vehicle purchase figures represent the combined acquisitions of Robinson Wholesale, the wholesale division of Robinson Motor Company
            </p>
          </div>
        </div>
      </section>

      {/* Google Rating Strip */}
      <div className="w-full flex items-center justify-center">
        <div className="inline-flex items-center gap-2.5 sm:gap-3">
          <GoogleGIcon className="h-[22px] w-[22px] sm:h-6 sm:w-6 shrink-0" />
          <span className="inline-flex items-center gap-1" aria-hidden="true">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className="h-[18px] w-[18px] sm:h-5 sm:w-5 fill-neutral-950 text-neutral-950"
              />
            ))}
          </span>
          <span className="text-[17px] sm:text-[18px] font-medium tabular-nums text-neutral-950">
            4.8
          </span>
        </div>
      </div>

      {/* ─── 2. HOW IT WORKS ──────────────────────────────────────────────── */}
      <section className="w-full py-10 sm:py-12 lg:py-14">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10 pt-5">
          <h2 className="text-[30px] sm:text-[38px] font-semibold tracking-[-0.025em] text-neutral-950">
            {howItWorksHeading}
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = STEP_ICONS[index % STEP_ICONS.length];
              return (
                <motion.article
                  key={step.title}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-40px" }}
                  variants={fadeInUp}
                  transition={{ delay: index * 0.05 }}
                  className="rounded-[14px] bg-[#F4F4F5] p-5 md:p-6 flex flex-row items-center gap-4 md:flex-col md:items-start md:min-h-[156px]"
                >
                  <div className="w-11 h-11 rounded-[12px] bg-neutral-950 text-white flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="w-full text-left md:mt-auto">
                    <h3 className="text-[18px] sm:text-[19px] font-semibold tracking-[-0.01em] text-neutral-950 leading-snug">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-[14.5px] sm:text-[15.5px] leading-relaxed text-neutral-600">
                      {step.description}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {/* Uber Credit Banner */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            variants={fadeInUp}
            className="mt-4 rounded-[14px] bg-[#F4F4F5] p-5 md:p-6 flex flex-col items-center gap-3 text-center md:flex-row md:gap-4 md:text-left"
          >
            <div className="w-11 h-11 rounded-[12px] bg-white overflow-hidden flex items-center justify-center shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.06)] p-1">
              <Image
                src={uberLogo}
                alt="Uber"
                width={40}
                height={40}
                className="w-full h-full object-contain scale-160"
              />
            </div>
            <p className="text-[15.5px] sm:text-[16px] font-medium text-neutral-950 max-w-[230px] sm:max-w-full">
              Get a $50 Uber credit to get home when you sell and drop off.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ─── 3. HOW YOU GET PAID ──────────────────────────────────────────── */}
      <section className="w-full py-10 sm:py-12 lg:py-14">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
          <h2 className="text-[30px] sm:text-[38px] font-semibold tracking-[-0.025em] text-neutral-950">
            How you get paid
          </h2>

          {/* Desktop: Evercars smooth morphing stacked cards over crossfading photo */}
          <div className="mt-5 hidden md:flex relative overflow-hidden rounded-[24px] bg-neutral-100 h-[340px] lg:h-[340px] flex-col justify-end">
            {/* Persistent stacked background photos for silky 800ms opacity crossfade */}
            {PAID_STEPS.map((step, idx) => {
              const isActive = idx === activePaidStep;
              return (
                <div
                  key={step.id}
                  aria-hidden={!isActive}
                  className={`absolute inset-0 transition-opacity duration-[800ms] ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none ${
                    isActive ? "opacity-100 z-[1]" : "opacity-0 z-0"
                  }`}
                >
                  <Image
                    src={step.image}
                    alt={step.alt}
                    fill
                    priority={idx === 0}
                    sizes="(max-width: 1380px) 100vw, 1380px"
                    className={`object-cover ${step.objectPosition}`}
                  />
                </div>
              );
            })}

            {/* Stacked bottom-left morphing cards */}
            <ol
              role="list"
              className="relative z-10 flex flex-col items-start gap-2 max-w-lg px-6 py-6 md:px-10 md:py-10 m-0 list-none"
            >
              {PAID_STEPS.map((step, idx) => {
                const isActive = idx === activePaidStep;
                return (
                  <li key={step.id} className="max-w-full">
                    <button
                      type="button"
                      aria-expanded={isActive}
                      aria-current={isActive ? "step" : undefined}
                      onClick={() => setActivePaidStep(idx)}
                      className={`group flex flex-col items-start text-left bg-white shadow-[0_18px_44px_-14px_rgba(0,0,0,0.18),0_6px_16px_-6px_rgba(0,0,0,0.12)] cursor-pointer transition-[padding,border-radius,background-color] duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00af66] focus-visible:ring-offset-2 ${
                        isActive
                          ? "p-6 rounded-[24px]"
                          : "pt-2 pr-5 pb-2 pl-2 rounded-[26px] hover:bg-neutral-50"
                      }`}
                    >
                      {/* Title row with smoothly collapsing checkmark badge */}
                      <span className="flex items-center">
                        <span
                          aria-hidden="true"
                          className={`flex items-center overflow-hidden shrink-0 h-9 transition-[width,opacity] duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none ${
                            isActive ? "w-0 opacity-0" : "w-12 opacity-100"
                          }`}
                        >
                          <span
                            className={`w-9 h-9 rounded-full bg-[#00af66] text-white flex items-center justify-center shrink-0 transition-opacity duration-[350ms] ease-[cubic-bezier(0,0,0.2,1)] motion-reduce:transition-none ${
                              isActive ? "opacity-0 delay-0" : "opacity-100 delay-200"
                            }`}
                          >
                            <Check className="w-4 h-4 stroke-[2.75]" />
                          </span>
                        </span>
                        <span
                          className={`flex items-center text-[16px] font-medium tracking-[-0.01em] leading-6 text-neutral-950 whitespace-nowrap transition-[min-height] duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none ${
                            isActive ? "min-h-0" : "min-h-9"
                          }`}
                        >
                          {step.title}
                        </span>
                      </span>

                      {/* CSS Grid smooth expand/collapse body */}
                      <span
                        className={`grid transition-[grid-template-rows,width,margin-top] duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none ${
                          isActive
                            ? "grid-rows-[1fr] w-[280px] sm:w-[300px] mt-1.5"
                            : "grid-rows-[0fr] w-0 mt-0"
                        }`}
                      >
                        <span className="overflow-hidden block">
                          <span
                            className={`block w-[280px] sm:w-[300px] text-[15.5px] font-normal leading-[1.48] tracking-[-0.01em] text-neutral-600 text-balance transition-opacity motion-reduce:transition-none ${
                              isActive
                                ? "opacity-100 duration-[400ms] delay-200 ease-[cubic-bezier(0.3,1.4,0.5,1)]"
                                : "opacity-0 duration-150 delay-0 ease-out"
                            }`}
                          >
                            {step.description}
                          </span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Mobile: Clean stacked photo cards */}
          <div className="mt-5 grid grid-cols-1 gap-4 md:hidden">
            {PAID_STEPS.map((step) => (
              <div
                key={step.id}
                className="relative overflow-hidden rounded-[20px] bg-neutral-100 aspect-[4/3.2] flex items-end p-4"
              >
                <Image
                  src={step.image}
                  alt={step.alt}
                  fill
                  sizes="100vw"
                  className={`object-cover ${step.objectPosition}`}
                />
                <div className="relative z-10 w-full rounded-[20px] bg-white p-5 shadow-[0_18px_44px_-14px_rgba(0,0,0,0.18),0_6px_16px_-6px_rgba(0,0,0,0.12)]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-[#00af66] text-white flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4 stroke-[2.75]" />
                    </span>
                    <h3 className="text-[16px] font-medium tracking-[-0.01em] text-neutral-950">
                      {step.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-neutral-600">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 4. CHOOSE PICKUP OR DROP-OFF ─────────────────────────────────── */}
      <section className="w-full py-10 sm:py-12 lg:py-14">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
          <h2 className="text-[30px] sm:text-[38px] font-semibold tracking-[-0.025em] text-neutral-950">
            Choose pickup or drop-off
          </h2>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {dropOffCards.map((card) => (
              <div className="group block">
                <div className="relative w-full pt-[58%] overflow-hidden rounded-[14px] bg-[#F4F4F5]">
                  <Image
                    src={card.image}
                    alt={card.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="object-cover object-bottom transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <h3 className="mt-3 text-[19px] font-semibold tracking-[-0.01em] text-neutral-950 group-hover:text-primary transition-colors">
                  {card.title}
                </h3>
                <p className="mt-0.5 text-[15.5px] text-neutral-500 leading-snug">
                  {card.line1}
                  <br />
                  {card.line2}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 5. WHY SELL TO CARDORA ───────────────────────────────────────── */}
      <section className="w-full py-10 sm:py-12 lg:py-14">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
          <h2 className="text-[30px] sm:text-[38px] font-semibold tracking-[-0.025em] text-neutral-950 max-w-[75%] md:max-w-none">
            Why sell your car to Cardora?
          </h2>

          {/* Mobile: Horizontal scrollable 3-card carousel matching Evercars */}
          <div
            className="mt-5 -mx-4 px-4 overflow-x-auto scrollbar-hide py-1 md:hidden"
            tabIndex={0}
            role="group"
            aria-label="Why sell your car to Cardora?"
          >
            <div className="flex w-max flex-row gap-3">
              {/* Card 1: Cardora */}
              <div className="w-[300px] sm:w-[320px] shrink-0 rounded-[14px] bg-[#F4F4F5] p-5">
                <dl className="flex flex-col gap-3 whitespace-nowrap">
                  <dt className="text-[14px] font-semibold text-neutral-950">
                    Cardora
                  </dt>
                  {COMPARISON_ROWS.map((row) => (
                    <dd
                      key={row.cardora}
                      className="flex items-center gap-2.5 text-[15.5px] text-neutral-950"
                    >
                      <span className="inline-flex shrink-0 items-center justify-center w-6 h-6 rounded-full bg-primary text-white">
                        <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                      </span>
                      <span>{row.cardora}</span>
                    </dd>
                  ))}
                </dl>
              </div>

              {/* Card 2: Traditional dealer */}
              <div className="w-[300px] sm:w-[320px] shrink-0 rounded-[14px] bg-[#F4F4F5] p-5">
                <dl className="flex flex-col gap-3 whitespace-nowrap">
                  <dt className="text-[14px] font-normal text-neutral-500">
                    Traditional dealer
                  </dt>
                  {COMPARISON_ROWS.map((row) => (
                    <dd
                      key={row.dealer}
                      className="flex items-center gap-2.5 text-[15.5px] text-neutral-600"
                    >
                      <span className="inline-flex shrink-0 items-center justify-center w-6 h-6 rounded-full bg-neutral-200 text-neutral-500">
                        <X className="w-3.5 h-3.5 stroke-[2.5]" />
                      </span>
                      <span>{row.dealer}</span>
                    </dd>
                  ))}
                </dl>
              </div>

              {/* Card 3: Private party */}
              <div className="w-[300px] sm:w-[320px] shrink-0 rounded-[14px] bg-[#F4F4F5] p-5">
                <dl className="flex flex-col gap-3 whitespace-nowrap">
                  <dt className="text-[14px] font-normal text-neutral-500">
                    Private party
                  </dt>
                  {COMPARISON_ROWS.map((row) => (
                    <dd
                      key={row.privateParty}
                      className="flex items-center gap-2.5 text-[15.5px] text-neutral-600"
                    >
                      <span className="inline-flex shrink-0 items-center justify-center w-6 h-6 rounded-full bg-neutral-200 text-neutral-500">
                        <X className="w-3.5 h-3.5 stroke-[2.5]" />
                      </span>
                      <span>{row.privateParty}</span>
                    </dd>
                  ))}
                </dl>
              </div>
            </div>
          </div>

          {/* Desktop: 3-column comparison rows */}
          <div className="hidden md:block">
            <div className="mt-6 grid grid-cols-3 gap-4 px-6 pb-2.5 text-[15px] font-medium">
              <div className="font-semibold text-neutral-950">Cardora</div>
              <div className="text-neutral-500">Traditional dealer</div>
              <div className="text-neutral-500">Private party</div>
            </div>

            <div className="space-y-3">
              {COMPARISON_ROWS.map((row) => (
                <div
                  key={row.cardora}
                  className="rounded-[14px] bg-[#F4F4F5] p-5 md:p-6 grid grid-cols-3 gap-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4 stroke-[2.75]" />
                    </span>
                    <span className="text-[16.5px] font-medium text-neutral-950">
                      {row.cardora}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-neutral-200 text-neutral-500 flex items-center justify-center shrink-0">
                      <X className="w-4 h-4 stroke-[2.5]" />
                    </span>
                    <span className="text-[16px] text-neutral-500">
                      {row.dealer}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-neutral-200 text-neutral-500 flex items-center justify-center shrink-0">
                      <X className="w-4 h-4 stroke-[2.5]" />
                    </span>
                    <span className="text-[16px] text-neutral-500">
                      {row.privateParty}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* ─── 6. WE BUY HUNDREDS OF CARS EVERY MONTH (LIVE INVENTORY) ──────── */}
      <WeBuyShowcase onGetOffer={() => openOfferModal("vehicle")} />

      {/* ─── LOCAL EDITORIAL SECTION (LOCATION PAGES ONLY) ────────────────── */}
      {locationData?.localSection.blocks &&
        locationData.localSection.blocks.length > 0 && (
          <section className="w-full py-8 sm:py-10">
            <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
              <div className="rounded-[14px] bg-[#F4F4F5] p-6 sm:p-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10">
                  {locationData.localSection.blocks.map((block) => (
                    <div key={block.heading}>
                      <h2 className="text-[23px] sm:text-[27px] font-semibold tracking-[-0.02em] text-neutral-950 leading-snug mb-2.5">
                        {block.heading}
                      </h2>
                      <p className="text-[16px] text-neutral-600 leading-relaxed">
                        {block.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

      {/* ─── 7. FREQUENTLY ASKED QUESTIONS (no separators, no arrows) ─────── */}
      <section className="w-full py-10 sm:py-12 lg:py-14">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:pt-5 lg:px-10">
          <h2 className="text-[30px] sm:text-[38px] font-semibold tracking-[-0.025em] text-neutral-950">
            {faqHeading}
          </h2>

          <div className="mt-5 rounded-[14px] bg-[#F4F4F5] p-5 sm:p-8 lg:p-9">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 lg:gap-x-14 gap-y-2">
              {[leftFaqs, rightFaqs].map((column, colIdx) => (
                <div key={colIdx} className="space-y-1">
                  {column.map((faq) => {
                    const isOpen = openFaq === faq.idx;
                    return (
                      <div key={faq.q}>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={`trade-in-faq-answer-${faq.idx}`}
                          onClick={() => setOpenFaq(isOpen ? null : faq.idx)}
                          className="w-full py-3 flex items-center text-left cursor-pointer group"
                        >
                          <span className="text-[16.5px] sm:text-[18px] font-medium text-neutral-950 group-hover:text-primary transition-colors leading-snug">
                            {faq.q}
                          </span>
                        </button>

                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              key="content"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.22, ease: "easeOut" }}
                              id={`trade-in-faq-answer-${faq.idx}`}
                              className="overflow-hidden"
                            >
                              <p className="pb-3.5 text-[15.5px] sm:text-[16px] leading-relaxed text-neutral-600">
                                {faq.a}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 sm:mt-8 mb-10 sm:mb-12 relative overflow-hidden rounded-[14px] bg-[#F4F4F5] p-6 sm:px-7 sm:py-5 flex flex-col items-center text-center sm:flex-row sm:items-center sm:justify-between sm:text-left gap-4 sm:gap-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -right-16 w-[380px] h-[260px] rounded-full bg-[radial-gradient(circle,rgba(0,175,102,0.28)_0%,rgba(0,175,102,0.08)_50%,transparent_75%)]"
            />
            <div className="relative z-10 flex flex-col items-center sm:flex-row sm:items-center gap-3 sm:gap-4 min-w-0">
              <div className="w-11 h-11 rounded-[12px] bg-neutral-950 text-white flex items-center justify-center shrink-0">
                <MessageCircleIcon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-[17px] sm:text-[18px] font-semibold text-neutral-950 leading-snug">
                  Still have a question?
                </h3>
                <p className="mt-0.5 text-[14.5px] sm:text-[15px] text-neutral-600 leading-snug">
                  One of our Cardora experts will get back to you.
                </p>
              </div>
            </div>
            <Link
              href="/contact-us"
              className="relative z-10 sm:w-auto sm:whitespace-nowrap inline-flex items-center justify-center shrink-0 h-11 px-6 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-white text-[14.5px] font-semibold transition-colors"
            >
              Ask a question
            </Link>
          </div>
        </div>
      </section>       
      {/* ─── COMPACT CLICK-TO-OPEN IFRAME MODAL (NO SCROLLBAR ON DESKTOP) ─── */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cardora-offer-modal-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setModalOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-[540px] max-sm:max-h-[95vh] max-sm:overflow-y-auto overflow-hidden rounded-[14px] bg-white shadow-2xl border border-neutral-200/80"
            >
              <div className="flex items-center justify-between px-6 py-3.5 border-b border-neutral-100">
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <h2
                    id="cardora-offer-modal-title"
                    className="text-[19px] font-semibold tracking-[-0.015em] text-neutral-950"
                  >
                    Get your Cardora offer
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close offer form"
                  className="w-8 h-8 rounded-lg bg-[#F4F4F5] hover:bg-[#E4E4E7] flex items-center justify-center text-neutral-700 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-6 pt-3 pb-3">
                <div
                  className="flex mb-3 border-b border-neutral-200"
                  role="tablist"
                  aria-label="Lookup method"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={modalMode === "vehicle"}
                    onClick={() => setModalMode("vehicle")}
                    className={`flex-1 pb-2.5 text-[15px] font-semibold transition-colors relative cursor-pointer ${
                      modalMode === "vehicle"
                        ? "text-neutral-950"
                        : "text-neutral-500 hover:text-neutral-800"
                    }`}
                  >
                    By Vehicle
                    {modalMode === "vehicle" && (
                      <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-primary" />
                    )}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={modalMode === "vin"}
                    onClick={() => setModalMode("vin")}
                    className={`flex-1 pb-2.5 text-[15px] font-semibold transition-colors relative cursor-pointer ${
                      modalMode === "vin"
                        ? "text-neutral-950"
                        : "text-neutral-500 hover:text-neutral-800"
                    }`}
                  >
                    VIN
                    {modalMode === "vin" && (
                      <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-primary" />
                    )}
                  </button>
                </div>

                <QueryParamIframe
                  key={modalMode}
                  id={
                    modalMode === "vehicle"
                      ? "trade_form_with_autodropdown"
                      : "trade_form_with_vin"
                  }
                  src={TRADE_FORMS[modalMode].url}
                  title={
                    modalMode === "vehicle"
                      ? "Trade Form By Vehicle"
                      : "Trade Form By VIN"
                  }
                  width="100%"
                  scrolling="no"
                  className="w-full border-0 block transition-[height] duration-300 ease-out"
                  style={{
                    height: modalMode === "vehicle" ? "445px" : "325px",
                    minHeight: modalMode === "vehicle" ? "445px" : "325px",
                  }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
