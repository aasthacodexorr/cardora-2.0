"use client";

import Image from "next/image";
import heroRav4 from "@/assets/cars/hero-rav4-2027.jpg";
import HeroHeadline from "./HeroHeadline";
import HeroSearchPanel from "./HeroSearchPanel";
import HeroWelcomeBack from "./HeroWelcomeBack";
import { useVisitorTracking } from "@/lib/visitorTracking";

const Hero = () => {
  useVisitorTracking();

  return (
    <section className="relative w-full overflow-x-clip bg-[#BFE2F5] lg:mt-18">
      <div className="mx-auto max-w-[1440px] px-4 pt-10 pb-10 sm:px-6 sm:pt-12 sm:pb-12 md:px-10 lg:px-12 lg:pt-14 lg:pb-14 2xl:px-22">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <div className="relative z-20 w-full lg:w-[46%] shrink-0">
            <div className="w-full hero-headline-default">
              <HeroHeadline />
            </div>
            <div className="w-full hero-headline-returning">
              <HeroWelcomeBack />
            </div>
            <div className="relative z-30 mt-5 sm:mt-6">
              <HeroSearchPanel />
            </div>
          </div>

          <div className="relative z-10 flex w-full items-center justify-center lg:w-[54%] lg:justify-end">
            <div className="relative w-full">
              <Image
                src={heroRav4}
                alt="2027 Toyota RAV4 SUV in Pearl White"
                priority
                sizes="(max-width: 1024px) 100vw, 54vw"
                className="pointer-events-none scale-140 relative z-10 h-auto w-full select-none object-contain [mask-image:radial-gradient(ellipse_at_center,black_72%,transparent_100%)]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
