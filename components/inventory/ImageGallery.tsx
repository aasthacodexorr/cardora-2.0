/* =========================
   ImageGallery Component (Inventory / VDP)
   Full-featured image gallery for the Vehicle Detail Page.
========================= */

"use client";

import { useState, useRef } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Camera } from "lucide-react";
import Image from "next/image";
import { motion, AnimatePresence, type PanInfo } from "framer-motion";
import { RecentlyViewedTag } from "./RecentlyViewedTag";
import { useRecentlyViewed } from "@/lib/recentlyViewed";
import { useAppConfig } from "@/app/providers";
import { getConstants } from "@/constants";

import LightGallery from "lightgallery/react";
import type { LightGallery as LightGalleryInstance } from "lightgallery/lightgallery";

// Core and standard plugin CSS
import "lightgallery/css/lightgallery.css";
import "lightgallery/css/lg-zoom.css";
import "lightgallery/css/lg-thumbnail.css";
import "lightgallery/css/lg-fullscreen.css";
import "lightgallery/css/lg-autoplay.css";
import "lightgallery/css/lg-share.css";
import "lightgallery/css/lg-rotate.css"; 

// Core and plugin modules
import lgThumbnail from "lightgallery/plugins/thumbnail";
import lgZoom from "lightgallery/plugins/zoom";
import lgHash from "lightgallery/plugins/hash";
import lgFullscreen from "lightgallery/plugins/fullscreen";
import lgAutoplay from "lightgallery/plugins/autoplay";
import lgShare from "lightgallery/plugins/share";

type ImageGalleryProps = {
  images: string[];
  title: string;
  inventoryId: string | number;
  isSold?: boolean;
  centered?: boolean;
};

export const ImageGallery = ({ images, title, inventoryId, isSold = false, centered }: ImageGalleryProps) => {
  const appConfig = useAppConfig();
  const { SITE_CONFIG, DEFAULT_PLACEHOLDER_IMAGE } = getConstants(appConfig);
  const fallbackPlaceholder =
    DEFAULT_PLACEHOLDER_IMAGE ||
    `${SITE_CONFIG?.urls?.assetBaseUrl}/image/default-placeholder.jpg`;

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(0); // -1 for left, 1 for right
  const [failedIndices, setFailedIndices] = useState<Set<number>>(new Set());
  const { wasViewedBeforeCurrentVisit } = useRecentlyViewed();

  const handleImageError = (index: number) => {
    setFailedIndices((prev) => {
      const next = new Set(prev);
      next.add(index);
      return next;
    });

    // If 0-th image fails and there are more images, show 1st index instead
    if (index === 0 && images.length > 1 && activeIndex === 0) {
      goTo(1);
    }
  };

  const lightboxRef = useRef<LightGalleryInstance | null>(null);
  const mainImageRef = useRef<HTMLDivElement | null>(null);

  // Guards against the click-to-open-lightbox handler firing right after a
  // swipe/drag gesture on the main image (mobile "scroll to change image").
  const isDraggingRef = useRef(false);
  const justDraggedRef = useRef(false);

  const goTo = (index: number) => {
    if (images.length === 0) return;

    if (index < 0) {
      setDirection(-1);
      setActiveIndex(images.length - 1);
    } else if (index >= images.length) {
      setDirection(1);
      setActiveIndex(0); // This triggers the loop back to top
    } else {
      setDirection(index > activeIndex ? 1 : -1);
      setActiveIndex(index);
    }
  };

  // Handles the mobile "swipe main image to change it" gesture.
  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    isDraggingRef.current = false;

    const SWIPE_DISTANCE_THRESHOLD = 60; // px
    const SWIPE_VELOCITY_THRESHOLD = 400; // px/s

    const { offset, velocity } = info;

    const isSwipe =
      Math.abs(offset.x) > SWIPE_DISTANCE_THRESHOLD ||
      Math.abs(velocity.x) > SWIPE_VELOCITY_THRESHOLD;

    if (isSwipe) {
      justDraggedRef.current = true;
      // Clear the flag shortly after so a *future* tap still opens the lightbox.
      window.setTimeout(() => {
        justDraggedRef.current = false;
      }, 150);

      if (offset.x < 0) {
        goTo(activeIndex + 1);
      } else {
        goTo(activeIndex - 1);
      }
    }
  };

  if (!images || images.length === 0) return null;

  const dynamicEl = images.map((img) => ({
    src: img,
    thumb: img,
    alt: title,
  }));

  // Highly-optimized transition configurations for silky smooth movement
  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? "100%" : "-100%",
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? "-100%" : "100%",
      opacity: 0,
    }),
  };

  // Preview 3 thumbnails underneath main stage (Evercars layout)
  const previewIndices =
    images.length > 1
      ? [1, 2, 3].filter((i) => i < images.length)
      : [];

  return (
    <div className={`flex flex-col gap-3 w-full max-w-full ${centered ? "mx-auto" : ""}`}>
      <LightGallery
        onInit={(detail) => {
          lightboxRef.current = detail.instance;
        }}
        dynamic={true}
        dynamicEl={dynamicEl}
        plugins={[lgThumbnail, lgZoom, lgHash, lgFullscreen, lgAutoplay, lgShare]}
        hash={true}
        galleryId="1"
        speed={400}
        download={false}
        share={true}
        autoplay={true}
        fullScreen={true}
        zoom={true}
        toggleThumb={false}
        actualSize={false}
        slideShowAutoplay={false}
        elementClassNames="hidden"
        additionalShareOptions={[
          {
            selector: ".lg-share-whatsapp",
            dropdownHTML: `
      <li class="lg-share-item lg-share-whatsapp-item">
        <a class="lg-share-whatsapp" target="_blank" rel="noopener noreferrer">
          <span class="lg-share-whatsapp-icon">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.149-.669-1.611-.916-2.206-.242-.579-.487-.5-.669-.51-.173-.008-.372-.01-.57-.01-.198 0-.52.075-.792.372-.273.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982 1-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.437-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.002 5.45-4.437 9.884-9.887 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.304-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.478-8.413"/>
            </svg>
          </span>
          <span>WhatsApp</span>
        </a>
      </li>
    `,
            generateLink: () => {
              const url = encodeURIComponent(window.location.href);
              const text = encodeURIComponent(`Check out this ${title}`);

              return `https://api.whatsapp.com/send?text=${text}%20${url}`;
            }
          },
        ]}
      />

      {/* Main Hero Stage (16:9 Evercars style) */}
      <div
        ref={mainImageRef}
        onClick={() => {
          if (justDraggedRef.current) return;
          lightboxRef.current?.openGallery(activeIndex);
        }}
        className="group relative w-full min-w-0 max-w-full overflow-hidden rounded-[20px] bg-[#F5F5F6] cursor-zoom-in aspect-[16/10] sm:aspect-[16/9] touch-pan-y"
      >
        {wasViewedBeforeCurrentVisit(inventoryId) && (
          <RecentlyViewedTag variant="overlay" />
        )}

        {isSold && (
          <div className="absolute top-3.5 left-3.5 z-20 bg-red-600 text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-md uppercase tracking-wide">
            Sold
          </div>
        )}

        {/* Floating Fullscreen Button (Top-Right, Evercars style) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            lightboxRef.current?.openGallery(activeIndex);
          }}
          aria-label="Open full screen gallery"
          className="absolute top-3.5 right-3.5 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[#111111] shadow-[0_2px_10px_rgba(0,0,0,0.12)] backdrop-blur-sm transition-transform hover:scale-105 hover:bg-white"
        >
          <Maximize2 className="h-4 w-4" strokeWidth={2} />
        </button>

        {/* Subtle Photo Counter on Mobile */}
        {images.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              lightboxRef.current?.openGallery(activeIndex);
            }}
            className="sm:hidden absolute bottom-3 right-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[12px] font-medium text-[#111111] shadow-[0_2px_10px_rgba(0,0,0,0.12)] backdrop-blur-sm"
          >
            <Camera className="h-3.5 w-3.5" strokeWidth={2} />
            <span>
              {activeIndex + 1} / {images.length}
            </span>
          </button>
        )}

        {/* Main Image with smooth slide + swipe */}
        <div className="absolute inset-0 w-full h-full overflow-hidden">
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={activeIndex}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 260, damping: 28 },
                opacity: { duration: 0.22, ease: "easeInOut" },
              }}
              className="absolute inset-0 w-full h-full"
              drag={images.length > 1 ? "x" : false}
              dragElastic={0.7}
              dragConstraints={{ left: 0, right: 0 }}
              dragMomentum={false}
              onDragStart={() => {
                isDraggingRef.current = true;
              }}
              onDragEnd={handleDragEnd}
            >
              <Image
                src={
                  failedIndices.has(activeIndex)
                    ? fallbackPlaceholder
                    : images[activeIndex] || fallbackPlaceholder
                }
                alt={`${title} - Image ${activeIndex + 1}`}
                fill
                priority
                draggable={false}
                onError={() => handleImageError(activeIndex)}
                className={`object-cover object-[center_30%]  ${isSold ? "grayscale opacity-90" : ""}`}
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Minimal Prev/Next Controls */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goTo(activeIndex - 1);
              }}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#111111] shadow-[0_2px_10px_rgba(0,0,0,0.12)] opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-all hover:bg-white hover:scale-105"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={2.2} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goTo(activeIndex + 1);
              }}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#111111] shadow-[0_2px_10px_rgba(0,0,0,0.12)] opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-all hover:bg-white hover:scale-105"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={2.2} />
            </button>
          </>
        )}
      </div>

      {/* Desktop 3-Column Thumbnail Strip Underneath (Evercars style) */}
      {previewIndices.length > 0 && (
        <div className="hidden sm:grid grid-cols-3 gap-3 w-full">
          {previewIndices.map((imgIdx, pos) => {
            const isLast = pos === previewIndices.length - 1;
            const isActive = imgIdx === activeIndex;
            return (
              <div
                key={imgIdx}
                className="relative aspect-[3/2] w-full overflow-hidden rounded-[12px] bg-[#F5F5F6]"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (isLast && images.length > 4) {
                      lightboxRef.current?.openGallery(imgIdx);
                    } else {
                      goTo(imgIdx);
                    }
                  }}
                  className={`block w-full h-full cursor-pointer overflow-hidden rounded-[12px] transition-all ${
                    isActive ? "ring-2 ring-[#111111] ring-offset-1" : "hover:opacity-95"
                  }`}
                >
                  <Image
                    src={
                      failedIndices.has(imgIdx)
                        ? fallbackPlaceholder
                        : images[imgIdx] || fallbackPlaceholder
                    }
                    alt={`${title} - Preview ${imgIdx + 1}`}
                    fill
                    sizes="(max-width: 1024px) 33vw, 280px"
                    onError={() => handleImageError(imgIdx)}
                    className="object-cover"
                  />
                </button>

                {isLast && images.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      lightboxRef.current?.openGallery(0);
                    }}
                    className="absolute bottom-3 right-3 z-10 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 text-[13px] font-medium text-[#111111] shadow-[0_2px_10px_rgba(0,0,0,0.14)] transition-transform hover:scale-[1.03]"
                  >
                    <Camera className="h-4 w-4" strokeWidth={1.8} />
                    <span>{images.length} photos</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Mobile Scrollable Thumbnail Strip (3 full thumbnails in view, border never clipped) */}
      {images.length > 1 && (
        <div className="sm:hidden flex gap-2 overflow-x-auto snap-x snap-mandatory py-0.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {images.slice(0, 12).map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => goTo(idx)}
              className={`relative flex-shrink-0 w-[calc((100%-16px)/3)] aspect-[3/2] rounded-[10px] overflow-hidden snap-start transition-all border-2 ${
                idx === activeIndex
                  ? "border-[#111111] opacity-100"
                  : "border-transparent opacity-80 hover:opacity-100"
              }`}
            >
              <Image
                src={
                  failedIndices.has(idx)
                    ? fallbackPlaceholder
                    : img || fallbackPlaceholder
                }
                alt={`Thumbnail ${idx + 1}`}
                fill
                sizes="33vw"
                onError={() => handleImageError(idx)}
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
