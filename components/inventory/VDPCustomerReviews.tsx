"use client";

import { useState } from "react";
import { Pause, Play, Star } from "lucide-react";

type CustomerReview = {
  initial: string;
  name: string;
  text: string;
};

const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    initial: "A",
    name: "Avinash R.",
    text: "Derik was informative, patient, and made the entire purchase smooth from start to finish. Highly recommend Cardora!",
  },
  {
    initial: "N",
    name: "Nicola H.",
    text: "Bought my Toyota RAV4 from Cardora. Amazing experience — understanding, supportive, and zero pressure throughout.",
  },
  {
    initial: "C",
    name: "Chantié M.",
    text: "10/10 would come back to purchase a vehicle. Super easy to talk to, warm and welcoming environment.",
  },
  {
    initial: "S",
    name: "Sebastian P.",
    text: "Professional, honest, and very helpful throughout the entire process. Smooth and stress-free car buying.",
  },
  {
    initial: "C",
    name: "Ciera",
    text: "If you need everything done with professionalism, ask for Andy. The whole team is amazing!",
  },
  {
    initial: "K",
    name: "Kudus R.",
    text: "Nice doing business with Cardora. Very smooth deal from start to finish. Thank you once again!",
  },
];

export default function VDPCustomerReviews() {
  const [isPaused, setIsPaused] = useState(false);

  const marqueeItems = [...CUSTOMER_REVIEWS, ...CUSTOMER_REVIEWS];

  return (
    <section
      aria-labelledby="vdp-reviews-heading"
      className="w-full overflow-hidden font-sans"
    >
      <div className="mx-auto max-w-[1440px] xl:max-w-[1600px] px-4 md:px-8 lg:px-10 2xl:px-0 mb-6 flex items-center justify-between gap-4">
        <h2
          id="vdp-reviews-heading"
          className="text-[20px] font-semibold tracking-[-0.015em] text-[#111111] leading-tight"
        >
          Hundreds of happy customers
        </h2>

        <button
          type="button"
          onClick={() => setIsPaused((prev) => !prev)}
          aria-label={isPaused ? "Play customer reviews" : "Pause customer reviews"}
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#F3F4F6] text-[#111111] transition-colors hover:bg-[#E5E7EB]"
        >
          {isPaused ? (
            <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
          ) : (
            <Pause className="h-3.5 w-3.5 fill-current" />
          )}
        </button>
      </div>

      {/* Edge-to-edge Marquee */}
      <div className="relative w-full overflow-hidden">
        <div
          className="flex w-max gap-4 animate-sell-reviews-marquee pl-4 md:pl-8 lg:pl-10"
          style={{
            animationPlayState: isPaused ? "paused" : "running",
          }}
        >
          {marqueeItems.map((review, index) => (
            <article
              key={`${review.name}-${index}`}
              className="flex w-[320px] sm:w-[370px] shrink-0 items-start gap-4 rounded-[18px] bg-[#F5F5F6] p-5"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-[#111111] text-[18px] font-semibold text-white">
                {review.initial}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[14px] font-semibold text-[#111111] truncate">
                    {review.name}
                  </h3>
                  <div className="flex items-center gap-0.5 shrink-0" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-3 w-3 fill-[#111111] text-[#111111]"
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-1.5 text-[13px] font-normal text-[#4B5563] leading-relaxed line-clamp-3">
                  {review.text}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
