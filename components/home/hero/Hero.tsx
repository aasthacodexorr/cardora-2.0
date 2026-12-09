"use client";

import Image from "next/image";
import heroKiaSuv from "@/assets/cars/hero-kia-suv.png";
import HeroHeadline from "./HeroHeadline";
import HeroSearchPanel from "./HeroSearchPanel";
import HeroWelcomeBack from "./HeroWelcomeBack";
import { useVisitorTracking } from "@/lib/visitorTracking";

const Hero = () => {
  useVisitorTracking();

  return (
    <section className="relative w-full overflow-x-clip bg-[#c4eafa] lg:mt-18">
      <div className="mx-auto max-w-[1280px] px-4 pt-10 pb-12 sm:px-6 sm:pt-12 sm:pb-14 md:px-10 lg:px-6 lg:pt-16 lg:pb-18 2xl:px-6">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          {/* Left column: Headline + Search Bar + Filter Chips */}
          <div className="relative z-30 w-full lg:w-[48%] xl:w-[46%] shrink-0">
            <div className="w-full hero-headline-default">
              <HeroHeadline />
            </div>
            <div className="w-full hero-headline-returning">
              <HeroWelcomeBack />
            </div>

            <div className="relative z-30 mt-6 sm:mt-7">
              <HeroSearchPanel />
            </div>
          </div>

          {/* Right column: Hero SUV */}
          <div className="relative w-full lg:w-[52%] xl:w-[54%] flex items-center justify-center lg:justify-end">
            <div className="relative w-full max-w-[680px] lg:max-w-none">
              <Image
                src={heroKiaSuv}
                alt="White SUV"
                priority
                sizes="(max-width: 1024px) 100vw, 54vw"
                className="pointer-events-none relative z-10 h-auto w-full select-none object-contain drop-shadow-[0_18px_28px_rgba(15,23,42,0.16)]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
