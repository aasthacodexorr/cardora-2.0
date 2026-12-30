import Image from "next/image";
import showroomImg from "@/assets/sell/cardora-showroom-exterior.jpg";
import deliveryImg from "@/assets/sell/cardora-home-pickup.jpg";

interface PickupOrDeliveryProps {
  city?: string;
  province?: string;
  dealershipName?: string;
}

export default function PickupOrDelivery({
  city = "Toronto",
  province = "ON",
  dealershipName = "Cardora",
}: PickupOrDeliveryProps) {
  const locationLabel = [city, province].filter(Boolean).join(", ");

  return (
    <section
      aria-labelledby="vdp-pickup-delivery-heading"
      className="w-full font-sans"
    >
      <div className="flex flex-col gap-6">
        <h2
          id="vdp-pickup-delivery-heading"
          className="text-[20px] font-semibold tracking-[-0.015em] text-[#111111] leading-tight"
        >
          Pickup or delivery
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Free Store Pickup */}
          <div className="flex flex-col gap-3">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] bg-[#F5F5F6]">
              <Image
                src={showroomImg}
                alt={`Free store pickup at ${dealershipName}`}
                fill
                sizes="(max-width: 640px) 100vw, 440px"
                className="object-cover"
              />
            </div>
            <div>
              <h3 className="text-[15px] font-semibold text-[#111111] leading-snug">
                Free store pickup
              </h3>
              <p className="mt-0.5 text-[13px] font-normal text-[#6B7280] leading-snug">
                {locationLabel || `${dealershipName} Showroom`}
              </p>
            </div>
          </div>

          {/* Delivered to You */}
          <div className="flex flex-col gap-3">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] bg-[#F5F5F6]">
              <Image
                src={deliveryImg}
                alt={`Home delivery from ${dealershipName}`}
                fill
                sizes="(max-width: 640px) 100vw, 440px"
                className="object-cover"
              />
            </div>
            <div>
              <h3 className="text-[15px] font-semibold text-[#111111] leading-snug">
                Delivered to you*
              </h3>
              <p className="mt-0.5 text-[13px] font-normal text-[#6B7280] leading-snug">
                Doorstep delivery available across {province || "Ontario"}
              </p>
              <p className="mt-2 flex items-start gap-1 text-[12px] font-normal text-[#6B7280] leading-relaxed">
                <span aria-hidden="true" className="shrink-0">*</span>
                <span>
                  Delivery fee varies by distance and location. Confirm availability with a {dealershipName} specialist.
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
