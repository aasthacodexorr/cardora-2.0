"use client";

import HeroHeadline from "./HeroHeadline";
import HeroSearchPanel from "./HeroSearchPanel";
import HeroWelcomeBack from "./HeroWelcomeBack";
import { useVisitorTracking } from "@/lib/visitorTracking";

const Hero = () => {
  useVisitorTracking();

  return (
    <section className="w-full bg-hero-bg px-3.5 md:px-8 lg:mt-18">
      <div className="mx-auto flex max-w-[1600px] flex-col items-center gap-8 py-[48px] md:gap-12 md:py-[72px] lg:flex-row lg:items-center lg:justify-center lg:py-[130px]">
        <div className="w-full min-w-0 flex-1">
          <div className="w-full hero-headline-default">
            <HeroHeadline />
          </div>
          <div className="w-full hero-headline-returning">
            <HeroWelcomeBack />
          </div>
        </div>
        <div className="w-full min-w-0 flex-1">
          <HeroSearchPanel />
        </div>
      </div>
    </section>
  );
};

export default Hero;
