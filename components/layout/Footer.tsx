/* =========================
   Footer Component (Layout)
   Renders the site-wide footer with:
   - Link columns (Popular Makes, Car Types, About Us, Follow Us)
   - Contact / address block
   - Copyright bar with privacy/terms links
========================= */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";
import Image from "next/image";
import zlogo from "@/assets/brand/zlogo.png";
import { useAppConfig } from "@/app/providers";
import { usePathname } from "next/navigation";
import { fallbackValue, defaultAppConfig } from "@/lib/appConfig";

import {
  POPULAR_MAKES,
  POPULAR_CAR_TYPES,
  getMakeUrl,
  getInventoryUrlByRefinement,
  isVehicleDetailSlug,
} from "@/lib/inventoryUrls";
import { getConstants } from "@/constants";
import { GetInTouch } from "../common";
import {
  getFinanceLocationByPathname,
  HIDE_CHROME_COOKIE,
  isHeaderFooterHiddenPath,
  isThankYouPath,
} from "@/lib/financeLocationPages";


/* Component */
const Footer = ({
  fromFinanceLocation = false,
}: {
  fromFinanceLocation?: boolean;
}) => {
  const appConfig = useAppConfig();
  const defaultD = defaultAppConfig.dealership;
  const d = appConfig.dealership;
  const { SITE_CONFIG } = getConstants(appConfig);

  // Apply fallback logic for all dealership fields
  const safeD = {
    dealership_name: fallbackValue(d.dealership_name, defaultD.dealership_name),
    dealership_logo: fallbackValue(d.dealership_logo, defaultD.dealership_logo),
    full_address_1: fallbackValue(d.full_address_1, defaultD.full_address_1),
    city_1: fallbackValue(d.city_1, defaultD.city_1),
    province_1: fallbackValue(d.province_1, defaultD.province_1),
    postal_code_1: fallbackValue(d.postal_code_1, defaultD.postal_code_1),
    country_1: fallbackValue(d.country_1, defaultD.country_1),
    address_1_bar: fallbackValue(d.address_1_bar, defaultD.address_1_bar),
    address_2_bar: fallbackValue(d.address_2_bar, defaultD.address_2_bar),
    address_map_url_1: fallbackValue(d.address_map_url_1, defaultD.address_map_url_1),
    social_media_facebook: fallbackValue(d.social_media_facebook, defaultD.social_media_facebook),
    social_media_instagram: fallbackValue(d.social_media_instagram, defaultD.social_media_instagram),
    social_media_tiktok: fallbackValue(d.social_media_tiktok, defaultD.social_media_tiktok),
    social_media_youtube: fallbackValue(d.social_media_youtube, defaultD.social_media_youtube),
  };
  
  const columns = [
    {
      title: "Popular Makes",
      links: POPULAR_MAKES.map(({ label, make }) => ({
        label,
        href: getMakeUrl(make, appConfig),
        external: false,
      })),
    },
    {
      title: "Popular Car Types",
      links: POPULAR_CAR_TYPES.map(({ label, bodyType }) => ({
        label,
        href: getInventoryUrlByRefinement("body_type", bodyType, appConfig),
        external: false,
      })),
    },
    {
      title: "About Us",
      links: [
        { label: "Home", href: "/", external: false },
        { label: "Find Your Car", href: "/inventory", external: false },
        { label: "Sell or Trade In", href: "/trade-in-my-car", external: false },
        { label: "Car Finance", href: "/financing", external: false },
        { label: "Payment Calculator", href: "/payment-calculator", external: false },
        { label: "Skip the Dealership", href: "/skip-the-dealership", external: false },
        { label: "Certified", href: "/certified", external: false },
        { label: "About Us", href: "/about-us", external: false },
        { label: "Contact Us", href: "/contact-us", external: false },
      ],
    },
    {
      title: "Browse by Location",
      links: [
        { label: "Used Cars in Toronto", href: "/inventory/used-cars-toronto", external: false },
        { label: "Used Cars in Brampton", href: "/inventory/used-cars-brampton", external: false },
        { label: "Used Cars in Mississauga", href: "/inventory/used-cars-mississauga", external: false },
        { label: "Used Cars in Kitchener", href: "/inventory/used-cars-kitchener", external: false },
        { label: "Used Cars in Barrie", href: "/inventory/used-cars-barrie", external: false },
        { label: "Used Cars in Hamilton", href: "/inventory/used-cars-hamilton", external: false },
      ],
    },
    {
      title: "Sell My Car",
      links: [
        { label: "Sell My Car in Toronto", href: "/sell-my-car-toronto", external: false },
        { label: "Sell My Car in Brampton", href: "/sell-my-car-brampton", external: false },
        { label: "Sell My Car in Mississauga", href: "/sell-my-car-mississauga", external: false },
        { label: "Sell My Car in Kitchener", href: "/sell-my-car-kitchener", external: false },
        { label: "Sell My Car in Barrie", href: "/sell-my-car-barrie", external: false },
        { label: "Sell My Car in Hamilton", href: "/sell-my-car-hamilton", external: false },
      ],
    },
    {
      title: "Follow Us",
      links: [
        { label: "Facebook", href: safeD.social_media_facebook, external: true },
        { label: "Instagram", href: safeD.social_media_instagram, external: true },
        { label: "TikTok", href: safeD.social_media_tiktok, external: true },
        { label: "YouTube", href: safeD.social_media_youtube, external: true },
      ],
    },
  ];
  
  // FIX: Prioritize the share link (address_1_bar) over the embed url for redirection
  const mapsUrl = safeD.address_1_bar || safeD.address_2_bar || safeD.address_map_url_1;
  const pathname = usePathname();
  const [clientFromFinance, setClientFromFinance] = useState(fromFinanceLocation);
  const isVehicleDetailsPage = isVehicleDetailSlug(
    pathname.startsWith("/inventory/")
      ? pathname.slice("/inventory/".length).split("/")
      : []
  );

  useEffect(() => {
    if (getFinanceLocationByPathname(pathname)) {
      setClientFromFinance(true);
      return;
    }
    if (isThankYouPath(pathname)) {
      const hasCookie = document.cookie
        .split(";")
        .some((c) => c.trim() === `${HIDE_CHROME_COOKIE}=1`);
      setClientFromFinance(hasCookie);
      return;
    }
    setClientFromFinance(false);
  }, [pathname]);

  if (isHeaderFooterHiddenPath(pathname, clientFromFinance)) {
    return null;
  }

  return (
    <>
    <GetInTouch/>
    <footer className={`w-full border-t-0 -mt-5 bg-neutral-charcoal`}>
      <div className="mx-auto max-w-[1600px] px-5 lg:px-10 pb-5">

        {/* Link columns grid */}
        <div className="space-y-10">
          {/* Column 1: Popular Makes, Popular Car Types, Browse by Location, Sell My Car */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 xl:gap-8">
            {[columns[0], columns[1], columns[3], columns[4]].map((col) => (
              <div key={col.title}>
                <h3 className="text-[18px] font-bold tracking-[1px] uppercase mb-5 text-white">
                  {col.title}
                </h3>
                <ul className="space-y-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[16px] uppercase text-white transition-colors"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="text-[16px] uppercase text-white transition-colors"
                          onClick={(e) => {
                            if (
                              pathname.startsWith("/inventory") &&
                              link.href.startsWith("/inventory")
                            ) {
                              e.preventDefault();
                              window.location.href = link.href;
                            } else if (pathname === link.href || pathname === `${link.href}/`) {
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }
                          }}
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Column 2: About Us, Follow Us, Contact Us */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 xl:gap-8">
            {[columns[2], columns[5]].map((col) => (
              <div
                key={col.title}
                className={
                  col.title === "Follow Us"
                    ? "lg:col-start-2 lg:col-span-2 lg:-translate-x-[10%] lg:text-center"
                    : ""
                }
              >
                <h3 className="text-[18px] font-bold tracking-[1px] uppercase mb-5 text-white">
                  {col.title}
                </h3>
                <ul
                  className={
                    col.title === "Follow Us"
                      ? "w-fit mx-0 space-y-3 text-start lg:mx-auto"
                      : "space-y-3"
                  }
                >
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[16px] uppercase text-white transition-colors text-start"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="text-[16px] uppercase text-white transition-colors text-start"
                          onClick={(e) => {
                            if (
                              pathname.startsWith("/inventory") &&
                              link.href.startsWith("/inventory")
                            ) {
                              e.preventDefault();
                              window.location.href = link.href;
                            } else if (pathname === link.href || pathname === `${link.href}/`) {
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }
                          }}
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="lg:col-start-4">
              <h3 className="text-[18px] font-bold tracking-[1px] uppercase mb-5 text-white">
                Contact Us
              </h3>
              <div className="flex items-start gap-3">
                <MapPin className="h-7 w-7 text-white/85 shrink-0 mt-0.5" />
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white block"
                >
                  <address className="not-italic text-[18px] leading-relaxed cursor-pointer">
                    {safeD.full_address_1.trim()},
                    <br />
                    {safeD.city_1}, {safeD.province_1}
                    <br />
                    {safeD.postal_code_1}
                  </address>
                </a>
              </div>
            </div>
          </div>
        </div>

      </div>
      <div className="mt-12">
        <hr className="border-dark-border" />
      </div>

      {/* Copyright bar */}
      <div
        className={`pt-6 px-8 lg:px-10 flex flex-col md:flex-row gap-4 justify-between max-[767px]:justify-center max-[767px]:items-center ${
          isVehicleDetailsPage ? "pb-24 lg:pb-5" : "pb-5"
        }`}
      >
        <div className="text-[13px] text-white uppercase text-center md:text-start">
          © {new Date().getFullYear()} {safeD.dealership_name}. <br />
          <span className="flex items-center gap-2">
            All rights reserved. Powered by
            <a
              href="https://www.zopdealer.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Image 
                src={zlogo} 
                alt="Zop Dealer" 
                width={20} 
                height={20}
                style={{
                  width: "auto",
                  height: "auto",
                  maxWidth: "100%",
                }}
              />
            </a>
          </span>
        </div>
        <p className="text-[12.5px] text-white uppercase">
          <Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
          {" | "}
          <Link href="/terms-conditions" className="hover:text-white">Terms & Conditions</Link>
          {" | "}
          <Link target="_blank" href={`/sitemap`} className="hover:text-white">Site Map</Link>
        </p>
      </div>
    </footer>
    </>
    
  );
};

export default Footer;