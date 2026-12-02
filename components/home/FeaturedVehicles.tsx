/* =========================
   FeaturedVehicles Component (Home)
   Auto-scrolling carousel of featured vehicles.
   - Responsive: shows 1 / 2 / 3 slides based on viewport like reviews
   - Only shows navigation arrows if there are more than 3 vehicles
   - Seamless infinite loop when more than 3 vehicles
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
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [slidesToShow, setSlidesToShow] = useState(3);

  const hasMoreThanThree = vehicles.length > 3;
  // Only duplicate if we have more than 3 vehicles to support infinite carousel looping
  const displayVehicles =  [...vehicles]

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
          let imageUrl =
            vehicle.static_images?.find((img) => img.active === "1")?.image_url ||
            vehicle.static_images?.[0]?.image_url ||
            "";

          if (imageUrl?.startsWith("/")) {
            imageUrl = `${appConfig.site.cdn_api}${imageUrl}`;
          }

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

  const checkBoundary = () => {
    if (!hasMoreThanThree) return;
    const container = scrollRef.current;
    if (!container) return;
    const scrollAmount = getScrollAmount();
    const singleSetWidth = scrollAmount * vehicles.length;
    if (!singleSetWidth) return;

    if (container.scrollLeft >= singleSetWidth * 2 - 5) {
      container.style.scrollBehavior = "auto";
      container.scrollLeft -= singleSetWidth;
      void container.offsetWidth;
      container.style.scrollBehavior = "smooth";
    } else if (container.scrollLeft <= singleSetWidth - scrollAmount) {
      container.style.scrollBehavior = "auto";
      container.scrollLeft += singleSetWidth;
      void container.offsetWidth;
      container.style.scrollBehavior = "smooth";
    }
  };

  const scroll = (dir: "left" | "right") => {
    const container = scrollRef.current;
    if (!container) return;

    const scrollAmount = getScrollAmount();
    if (!scrollAmount) return;

    if (hasMoreThanThree) {
      const singleSetWidth = scrollAmount * vehicles.length;

      // Pre-check boundary before scrolling to wrap around seamlessly
      if (dir === "right" && container.scrollLeft >= singleSetWidth * 2 - scrollAmount) {
        container.style.scrollBehavior = "auto";
        container.scrollLeft -= singleSetWidth;
        void container.offsetWidth;
      } else if (dir === "left" && container.scrollLeft <= singleSetWidth) {
        container.style.scrollBehavior = "auto";
        container.scrollLeft += singleSetWidth;
        void container.offsetWidth;
      }
    }

    container.style.scrollBehavior = "smooth";
    container.scrollBy({
      left: dir === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });

    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    scrollTimeoutRef.current = setTimeout(() => {
      checkBoundary();
    }, 400);
  };

  useEffect(() => {
    const container = scrollRef.current;
    if (!container || vehicles.length === 0) return;

    if (hasMoreThanThree) {
      const scrollAmount = getScrollAmount();
      const singleSetWidth = scrollAmount * vehicles.length;

      if (container.scrollLeft === 0) {
        container.scrollLeft = singleSetWidth;
      }

      const handleScroll = () => {
        if (scrollTimeoutRef.current) {
          clearTimeout(scrollTimeoutRef.current);
        }
        scrollTimeoutRef.current = setTimeout(() => {
          checkBoundary();
        }, 150);
      };

      container.addEventListener("scroll", handleScroll, { passive: true });
      container.addEventListener("scrollend", checkBoundary);

      return () => {
        if (scrollTimeoutRef.current) {
          clearTimeout(scrollTimeoutRef.current);
        }
        container.removeEventListener("scroll", handleScroll);
        container.removeEventListener("scrollend", checkBoundary);
      };
    } else {
      container.scrollLeft = 0;
    }
  }, [vehicles.length, slidesToShow, hasMoreThanThree]);

  if (loading || vehicles.length === 0) return null;

  return (
    <section className="w-full bg-background mt-12 mb-0 lg:mt-[35px] lg:mb-[2px] overflow-hidden font-carmax">
      <div className="max-w-[1280px] mx-auto px-1.5 md:px-3 py-0 lg:py-1 relative">
        <h2 className="text-[22px] lg:text-[44px] px-4 font-bold text-foreground tracking-tight lg:text-center text-start mb-2 lg:mb-2">
          Shop featured vehicles
        </h2>

        <div className="relative mt-3 lg:mt-0 px-4 md:px-0">
          {hasMoreThanThree && (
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
              className={`flex w-full py-2 ${
                !hasMoreThanThree && vehicles.length === 1 ? "justify-center" : ""
              }`}
            >
              {displayVehicles.map((v, index) => {
                return (
                  <div
                    key={`${v.inventory_id}-${index}`}
                    data-slide
                    className={`${
                      vehicles.length > 1 ? "w-1/2" : "w-full"
                    } shrink-0 snap-start px-0 md:w-1/2 md:px-3 lg:w-1/3`}
                  >
                    <HitCard hit={v} showRecentlyViewedBadge={false} />
                  </div>
                );
              })}
            </div>
          </div>

          {hasMoreThanThree && (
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
