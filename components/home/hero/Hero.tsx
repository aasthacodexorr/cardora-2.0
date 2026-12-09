"use client";

import Image from "next/image";
import heroCars from "@/assets/cars/hero-cars.png";
import heroLogoBg from "@/assets/cars/hero-logo-bg.png";
import HeroHeadline from "./HeroHeadline";
import HeroSearchPanel from "./HeroSearchPanel";
import HeroWelcomeBack from "./HeroWelcomeBack";
import { useVisitorTracking } from "@/lib/visitorTracking";

const Hero = () => {
  useVisitorTracking();

  return (
    <section className="relative w-full overflow-x-clip bg-gradient-to-b from-[#eaf2fb] via-[#eef5fc] to-[#f4f8fd] lg:mt-18">
      <div className="mx-auto max-w-[1440px] px-4 pt-8 pb-10 sm:px-6 sm:pt-10 sm:pb-12 md:px-10 lg:px-12 lg:pt-12 lg:pb-14 2xl:px-22">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-2">
          <div className="relative z-10 w-full lg:w-[40%] shrink-0">
            <div className="w-full hero-headline-default">
              <HeroHeadline />
            </div>
            <div className="w-full hero-headline-returning">
              <HeroWelcomeBack />
            </div>
          </div>

          <div className="relative w-full lg:w-[63%]  flex items-end justify-center lg:justify-end">
            <div className="relative w-full">
              <Image
                src={heroLogoBg}
                alt=""
                aria-hidden="true"
                priority
                sizes="(max-width: 1024px) 45vw, 28vw"
                className="pointer-events-none absolute top-0 left-[52%] z-0 h-auto w-[40%] max-w-[340px] -translate-x-1/2 select-none opacity-40"
              />
              <Image
                src={heroCars}
                alt="GMC pickup truck, white Honda Civic sedan, and silver Tesla"
                priority
                sizes="(max-width: 1024px) 100vw, 63vw"
                className="pointer-events-none scale-110 relative z-10 h-auto w-full select-none object-contain drop-shadow-[0_14px_20px_rgba(15,23,42,0.08)]"
              />
            </div>
          </div>
        </div>

        <div className="relative z-30 mt-6 sm:mt-8 lg:mt-3">
          <HeroSearchPanel />
        </div>
      </div>
    </section>
  );
};

export default Hero;
