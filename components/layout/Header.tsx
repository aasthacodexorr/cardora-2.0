/* =========================
   Header Component (Layout)
   Renders the site-wide navigation header.
   - Desktop: logo, nav links, call-us button
   - Mobile: logo, social icons, action bar (call/directions/menu),
     and a slide-down nav drawer
   Closes mobile menu on route change and locks body scroll
   while the drawer is open.
========================= */

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, Menu, Phone, X } from "lucide-react";
import Image from "next/image";

import facebook from "@/assets/social/fb.png";
import instagram from "@/assets/social/insta-1.png";
import famicons from "@/assets/icons/famicons_call.svg";

import Logo from "@/components/common/Logo";
import { getConstants, NAV_ITEMS } from "@/constants";
import { useAppConfig } from "@/app/providers";
import { useWishlist } from "@/context/WishlistContext";
import { useDrawer } from "@/context/DrawerContext";
import {
  getFinanceLocationByPathname,
  HIDE_CHROME_COOKIE,
  isHeaderFooterHiddenPath,
  isThankYouPath,
} from "@/lib/financeLocationPages";


/*  Component */
const Header = ({
  fromFinanceLocation = false,
}: {
  fromFinanceLocation?: boolean;
}) => {
  const appConfig = useAppConfig();
  const { ADDRESS, SITE_CONFIG, PHONE_NUMBER, PHONE_HREF } = getConstants(appConfig);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const _pathname = usePathname();
  const pathname: string = _pathname ?? "";
  const [clientFromFinance, setClientFromFinance] = useState(fromFinanceLocation);
  const { wishlist, isHydrated } = useWishlist();
  const { openWishlistDrawer } = useDrawer();
  const wishlistCount = isHydrated ? wishlist?.length : 0;

  // Sync cookie flag on route changes; clear it when leaving the
  // /financing-{city} -> /thank-you flow so future visits show Header/Footer.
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
    document.cookie = `${HIDE_CHROME_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
    setClientFromFinance(false);
  }, [pathname]);

  // Close mobile menu whenever the route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // Prevent body scroll while mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileMenuOpen]);

  if (isHeaderFooterHiddenPath(pathname, clientFromFinance)) {
    return (
      <header className="w-full bg-white shadow-[0_2px_10px_rgba(0,0,0,0.05)] overflow-hidden">
        <div className="mx-auto flex max-w-[1800px] items-center justify-center py-[14px] lg:py-[18px] px-6 md:px-12 2xl:px-40">
          <Link
            href="/"
            aria-label="Cardora home"
            className="inline-block [&_img]:h-auto [&_img]:w-full [&_img]:max-w-[145px] lg:[&_img]:max-w-[165px] scale-140 origin-center lg:origin-left"
          >
            <Logo />
          </Link>
        </div>
      </header>
    );
  }

  return (
    <>
      {/*  Desktop Header */}
      <header className={`hidden lg:block fixed top-0 z-50 w-full shadow-[0_2px_10px_rgba(0,0,0,0.05)] bg-white`}>
        <div className="mx-auto flex max-w-[1800px] items-center justify-between py-[18px] px-12 2xl:px-40 ">

          {/* Logo */}
          <div className="flex-[0.2] [&_img]:w-full [&_img]:object-[initial] [&_img]:h-auto [&_img]:max-w-[165px] scale-140">
            <Link href="/" aria-label="Cardora home">
              <Logo />
            </Link>
          </div>

          {/* Primary Navigation */}
          <nav className="flex-[0.6] flex justify-center items-center gap-0">
            {NAV_ITEMS.map((item, index) => {
              const itemTo = item.to as string;
              const isActive =
                pathname === itemTo || pathname?.startsWith(itemTo + "/");
              const isLast = index === NAV_ITEMS.length - 1;
              return (
                <a
                  key={item.label}
                  href={item.to}
                  className={`relative text-[16px] font-bold transition-colors whitespace-nowrap capitalize tracking-[0px] mt-2 py-[6px] px-5 leading-normal font-[Lato,sans-serif] ${!isLast
                    ? `after:content-[''] after:absolute after:right-0 after:top-1/2 after:-translate-y-1/2 after:h-[22px] after:w-[2px] after:bg-[rgba(181,180,180,0.35)]`
                    : ""
                    } ${isActive
                      ? "text-brand-green"
                      : "text-black hover:text-brand-green"
                    }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Call-Us Button */}
          <div className="flex justify-end pr-5 items-center gap-4">
            <button
              onClick={openWishlistDrawer}
              className={`text-[18px] cursor-pointer flex items-center gap-[5px] text-black hover:opacity-80 transition-opacity relative`}
              aria-label="Wishlist"
            >
              <svg className="w-[26px] h-[26px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <span>Favourites</span>
              {isHydrated && (
                <span className="text-black text-[18px]  flex items-center justify-center">
                  ({wishlistCount})
                </span>
              )}
            </button>
            <a
              href={PHONE_HREF}
              className={`text-[20px] font-semibold flex items-center gap-[5px] text-brand-green`}
            >
              <Image src={famicons} alt="Phone" className="w-[22px] h-[22px]" />
              {PHONE_NUMBER}
            </a>
          </div>
        </div>
      </header>

      {/*  Mobile Header */}
      <div className="lg:hidden h-[86px" aria-hidden="true" />

      <header className="lg:hidden fixed top-0 left-0 w-full shadow-none z-50 bg-neutral-offWhite">
        {pathname === "/certified" ? (
          <>
            {/* Cardora Quality - Compact mobile header */}
            <div className="flex items-center justify-between pl-[12px] pr-[20px] py-[18px]">
              {/* Logo */}
              <Link
                href="/"
                aria-label="Cardora home"
                className="[&_img]:max-w-[125px] [&_img]:h-auto shrink-0 scale-140"
              >
                <Logo />
              </Link>


              

              {/* Social + Wishlist + Menu */}
              <div className="flex items-center gap-2 min-[397px]:gap-3">
                {/* Phone */}
                <a
                  href={PHONE_HREF}
                  aria-label={`Call ${PHONE_NUMBER}`}
                  className="flex items-center justify-center"
                >
                  <Phone className="h-[20px] w-[20px] text-brand" />
                </a>

                {/* Locations */}
                <a
                  href={ADDRESS.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="View location"
                  className="flex items-center justify-center"
                >
                  <MapPin className="h-[20px] w-[20px] text-brand" />
                </a>
          
                {/* Facebook */}
                <a
                  href={
                    SITE_CONFIG.social?.facebook ??
                    "https://facebook.com"
                  }
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="flex items-center justify-center"
                >
                  <Image
                    src={facebook}
                    alt="Facebook"
                    width={23}
                    height={23}
                    style={{
                      width: "auto",
                      height: "auto",
                      maxWidth: "100%",
                    }}
                  />
                </a>

                {/* Instagram */}
                <a
                  href={
                    SITE_CONFIG.social?.instagram ??
                    "https://instagram.com"
                  }
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="flex items-center justify-center"
                >
                  <Image
                    src={instagram}
                    alt="Instagram"
                    width={23}
                    height={23}
                    style={{
                      width: "auto",
                      height: "auto",
                      maxWidth: "100%",
                    }}
                  />
                </a>

                {/* Wishlist */}
                <button
                  onClick={openWishlistDrawer}
                  className="flex items-center justify-center relative"
                  aria-label="Wishlist"
                >
                  <svg
                    className="w-[24px] h-[24px]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="black"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.7}
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    />
                  </svg>
                </button>

                {/* Menu */}
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="flex items-center justify-center"
                  aria-label={
                    isMobileMenuOpen ? "Close menu" : "Open menu"
                  }
                >
                  {isMobileMenuOpen ? (
                    <X className="h-[24px] w-[24px] text-black fill-black" />
                  ) : (
                    <Menu className="h-[24px] w-[24px] text-black fill-black" />
                  )}
                </button>
              </div>
            </div>

            {/* Slide-down nav drawer */}
            <div
              className={`absolute top-full left-0 w-full bg-white overflow-hidden transition-all duration-300 z-50 ${isMobileMenuOpen
                  ? "max-h-[100vh] opacity-100 shadow-[0_15px_30px_rgba(0,0,0,0.12)] border-b border-gray-100"
                  : "max-h-0 opacity-0 pointer-events-none shadow-none"
                }`}
            >
              <nav className="flex flex-col px-6 pt-4 pb-6">
                {NAV_ITEMS.map((item) => {
                  const itemTo = item.to as string;
                  const isActive =
                    pathname === itemTo ||
                    pathname?.startsWith(itemTo + "/");

                  return (
                    <Link
                      key={item.label}
                      href={item.to}
                      className={`py-4 border-b border-gray-100 text-[17px] capitalize flex items-center justify-between transition-colors ${isActive
                          ? "text-brand-green font-medium"
                          : "text-gray-900"
                        }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </>
        ) : (
          <>
            {/* Existing mobile header */}
            <div className="flex items-center justify-between pl-[12px] pr-[29px] py-[14px]">
              {/* Logo */}
              <Link
                href="/"
                aria-label="Cardora home"
                className="[&_img]:max-w-[145px] [&_img]:h-auto scale-140"
              >
                <Logo />
              </Link>

              {/* Social icons */}
              <div className="flex items-center gap-5">
                <a
                  href={
                    SITE_CONFIG.social?.facebook ??
                    "https://facebook.com"
                  }
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                >
                  <Image
                    src={facebook}
                    alt="Facebook"
                    width={23}
                    height={23}
                    style={{
                      width: "auto",
                      height: "auto",
                      maxWidth: "100%",
                    }}
                  />
                </a>

                <a
                  href={
                    SITE_CONFIG.social?.instagram ??
                    "https://instagram.com"
                  }
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                >
                  <Image
                    src={instagram}
                    alt="Instagram"
                    width={23}
                    height={23}
                    style={{
                      width: "auto",
                      height: "auto",
                      maxWidth: "100%",
                    }}
                  />
                </a>
              </div>
            </div>

            {/* Green action bar */}
            <div className="text-white flex items-center justify-between py-3 relative border-t border-b border-neutral-mediumGray">
              <div className="flex items-center gap-5 px-3 top-0">
                {/* Call */}
                <a
                  href={PHONE_HREF}
                  className="flex flex-col items-center justify-center gap-1 group text-white rounded-[5px] w-[181px] max-[537px]:w-[150px] max-[480px]:w-[100px] max-[397px]:w-[90px] py-[13px] px-[10px] bg-brand-green"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 512 512"
                    className="h-4 w-4 fill-white text-white"
                  >
                    <path d="M160.2 25C152.3 6.1 131.7-3.9 112.1 1.4l-5.5 1.5c-64.6 17.6-119.8 80.2-103.7 156.4 37.1 175 174.8 312.7 349.8 349.8 76.3 16.2 138.8-39.1 156.4-103.7l1.5-5.5c5.4-19.7-4.7-40.3-23.5-48.1l-97.3-40.5c-16.5-6.9-35.6-2.1-47 11.8l-38.6 47.2C233.9 335.4 177.3 277 144.8 205.3L189 169.3c13.9-11.3 18.6-30.4 11.8-47L160.2 25z" />
                  </svg>
                </a>

                {/* Directions */}
                <a
                  href="/contact-us"
                  rel="noreferrer"
                  className="flex flex-col items-center justify-center gap-1 group text-white bg-brand-green rounded-[5px] w-[181px] max-[537px]:w-[150px] max-[480px]:w-[100px] max-[397px]:w-[90px] py-[13px] px-[10px]"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 384 512"
                    className="h-4 w-4 fill-white text-white"
                  >
                    <path d="M0 188.6C0 84.4 86 0 192 0S384 84.4 384 188.6c0 119.3-120.2 262.3-170.4 316.8-11.8 12.8-31.5 12.8-43.3 0C120.2 450.9 0 307.9 0 188.6zM192 256a64 64 0 1 0 0-128 64 64 0 1 0 0 128z" />
                  </svg>
                </a>
              </div>

              {/* Wishlist + Menu */}
              <div className="flex items-center w-full justify-end gap-3 mr-3">
                {/* Wishlist */}
                <button
                  onClick={openWishlistDrawer}
                  className="flex flex-col items-center justify-center gap-1 relative"
                  aria-label="Wishlist"
                >
                  <svg
                    className="w-[24px] h-[24px]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="black"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.7}
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    />
                  </svg>
                </button>

                {/* Menu */}
                <button
                  onClick={() =>
                    setIsMobileMenuOpen(!isMobileMenuOpen)
                  }
                  className="flex flex-col items-center justify-center gap-1 mx-[7%] max-[537px]:mx-[6%] max-[397px]:mx-[4%]"
                  aria-label={
                    isMobileMenuOpen
                      ? "Close menu"
                      : "Open menu"
                  }
                >
                  {isMobileMenuOpen ? (
                    <X className="h-[24px] w-[24px] text-black fill-black" />
                  ) : (
                    <Menu className="h-[24px] w-[24px] text-black fill-black" />
                  )}
                </button>
              </div>
            </div>

            {/* Slide-down nav drawer */}
            <div
              className={`absolute top-full left-0 w-full bg-white overflow-hidden transition-all duration-300 z-50 ${isMobileMenuOpen
                  ? "max-h-[100vh] opacity-100 shadow-[0_15px_30px_rgba(0,0,0,0.12)] border-b border-gray-100"
                  : "max-h-0 opacity-0 pointer-events-none shadow-none"
                }`}
            >
              <nav className="flex flex-col px-6 pt-4 pb-6">
                {NAV_ITEMS.map((item) => {
                  const itemTo = item.to as string;
                  const isActive =
                    pathname === itemTo ||
                    pathname?.startsWith(itemTo + "/");

                  return (
                    <Link
                      key={item.label}
                      href={item.to}
                      className={`py-4 border-b border-gray-100 text-[17px] capitalize flex items-center justify-between transition-colors ${isActive
                          ? "text-brand-green font-medium"
                          : "text-gray-900"
                        }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </>
        )}
      </header>
    </>
  );
};

export default Header;
