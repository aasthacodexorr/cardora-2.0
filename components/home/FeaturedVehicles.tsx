/* =========================
   FeaturedVehicles Component (Home)
   Horizontally scrollable carousel of featured vehicles.
   - Responsive: shows 1 / 2 / 3 slides based on viewport like reviews
   - Shows navigation arrows based on viewport and vehicle count
   - Native touch/swipe scrollable
========================= */

"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getFeaturedVehicles } from "@/lib/featuredVehicles";
import { useAppConfig } from "@/app/providers";
import { HitCard, type HitCardHit } from "@/components/inventory";

export default function FeaturedVehicles() {
  const appConfig = useAppConfig();
  const [vehicles, setVehicles] = useState<HitCardHit[]>([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [slidesToShow, setSlidesToShow] = useState(3);

  const showNavigation =
    slidesToShow < 3 ? vehicles.length > 1 : vehicles.length > 5;

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 767) setSlidesToShow(1);
      else if (window.innerWidth < 1024) setSlidesToShow(2);
      else setSlidesToShow(3);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    getFeaturedVehicles(appConfig)
      .then((data) => {
        if (data.length === 0) {
          setVehicles([]);
          return;
        }

        const displayVehicles: HitCardHit[] = data.map((vehicle) => {
          const imageUrl =
            vehicle.image_urls ||
            vehicle.static_images?.find((img) => img.active === "1")?.image_url ||
            vehicle.static_images?.[0]?.image_url ||
            "";

          return {
            ...vehicle,
            id: vehicle.id,
            inventory_id: vehicle.id,
            price: vehicle.price ?? vehicle.selling_price ?? 0,
            image_urls: imageUrl,
          };
        });

        setVehicles(displayVehicles);
      })
      .finally(() => setLoading(false));
  }, []);

  const getScrollAmount = () => {
    if (!scrollRef.current) return 0;
    const firstChild = scrollRef.current.querySelector("[data-slide]") as HTMLElement | null;
    return firstChild ? firstChild.offsetWidth : scrollRef.current.clientWidth / slidesToShow;
  };

  const scroll = (dir: "left" | "right") => {
    const container = scrollRef.current;
    if (!container) return;

    const scrollAmount = getScrollAmount();
    if (!scrollAmount) return;

    container.scrollBy({
      left: dir === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const container = scrollRef.current;
    if (!container || vehicles.length === 0) return;

    container.scrollLeft = 0;
  }, [vehicles.length, slidesToShow]);

  if (loading || vehicles.length === 0) return null;

  return (
    <section className="w-full bg-background mt-12 mb-0 lg:mt-[35px] lg:mb-[2px] overflow-hidden font-carmax">
      <div className="max-w-[1280px] mx-auto px-1.5 md:px-3 py-0 lg:py-1 relative">
        <h2 className="font-sans text-left text-[28px] lg:text-[44px] px-4 font-bold text-foreground tracking-tight  text-start mb-2 lg:mb-2">
          Shop featured vehicles
        </h2>

        <div className="relative mt-3 lg:mt-0 px-4 md:px-0">
          {showNavigation && (
            <button
              onClick={() => scroll("left")}
              aria-label="Scroll left"
              className="flex absolute left-0 md:-left-3 top-1/2 cursor-pointer -translate-y-1/2 z-10 h-9 w-9 md:h-10 md:w-10 rounded-full bg-card border border-border shadow-md items-center justify-center hover:bg-muted transition-colors"
            >
              <ChevronLeft className="h-5 w-5 text-foreground" />
            </button>
          )}

          <div
            ref={scrollRef}
            className="flex overflow-x-auto pb-4 pt-1 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden overscroll-x-contain"
          >
            <div
              className="flex w-full py-2"
            >
              {vehicles.map((v, index) => {
                return (
                  <div
                    key={`${v.inventory_id}-${index}`}
                    data-slide
                    className="w-full shrink-0 snap-start px-0 md:w-1/2 md:px-3 lg:w-1/4"
                  >
                    <HitCard hit={v} showRecentlyViewedBadge={false} />
                  </div>
                );
              })}
            </div>
          </div>

          {showNavigation && (
            <button
              onClick={() => scroll("right")}
              aria-label="Scroll right"
              className="flex absolute right-0 md:-right-3 top-1/2 cursor-pointer -translate-y-1/2 z-10 h-9 w-9 md:h-10 md:w-10 rounded-full bg-card border border-border shadow-md items-center justify-center hover:bg-muted transition-colors"
            >
              <ChevronRight className="h-5 w-5 text-foreground" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
