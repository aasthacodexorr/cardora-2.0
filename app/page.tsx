/* =========================
   Home Page
   Root page of the Cardora website.
   Composes all homepage sections in order:
   Hero → RecentlyViewedVehicles → CategoryPills →
   PreQualify → NextRide → FeaturedVehicles →
   Reviews → CardoraDifference → GetInTouch → Footer
========================= */

"use client";

// Layout components
import { Header, Footer } from "@/components/layout";

// Home-specific sections
import {
  Hero,
  CategoryPills,
  PreQualify,
  NextRide,
  FeaturedVehicles,
  Reviews,
  DealershipDifference,
  RecentlyViewedVehicles,
} from "@/components/home";

// Shared/reusable sections
import { GetInTouch } from "@/components/common";
import WhyCardora from "@/components/home/WhyCardora";
import FinancePromiseStrip from "@/components/inventory/FinancePromiseStrip";
import FinanceHomeStrip from "@/components/home/FinanceStrip";

/*  Page Component */
const HomePage = () => {
  return (
    <main className="min-h-screen bg-background overflow-hidden">
      {/* Hero section has a blue background */}
      <div className="bg-hero-bg ">
        <Hero />
      </div>

      {/* Homepage sections */}
      <div className="relative z-10 flow-root bg-background">
        {/* <WhyCardora /> */}
        <RecentlyViewedVehicles />
        <CategoryPills />
        <FinanceHomeStrip  />
        <PreQualify />
        <NextRide />
        <FeaturedVehicles />
        <Reviews />
        <DealershipDifference />
      </div>
    </main>
  );
};

export default HomePage;
