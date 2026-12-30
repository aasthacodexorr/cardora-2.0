/* =========================
   Finance Location Page View (Shared)
   Dedicated ad-landing-page view for city-specific /financing-{city} routes.
   Matches the content of /financing (embedded financing application form)
   with a simple logo-only Header and no Footer or site-wide navigation links.
========================= */

"use client";

import { useEffect, useRef, useState } from "react";

import QueryParamIframe from "@/components/common/QueryParamIframe";
import { getConstants } from "@/constants";
import { useAppConfig } from "@/app/providers";
import {
  HIDE_CHROME_COOKIE,
  type FinanceLocationPageConfig,
} from "@/lib/financeLocationPages";

const MIN_HEIGHT = 840;
const FALLBACK_HEIGHT = 900;

interface FinanceLocationPageViewProps {
  locationData: FinanceLocationPageConfig;
}

export default function FinanceLocationPageView({
  locationData: _locationData,
}: FinanceLocationPageViewProps) {
  const appConfig = useAppConfig();
  const { SITE_CONFIG } = getConstants(appConfig);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number>(FALLBACK_HEIGHT);

  // Mark session as coming from a /financing-{city} landing page so that
  // redirecting to /thank-you keeps the header and footer hidden.
  useEffect(() => {
    document.cookie = `${HIDE_CHROME_COOKIE}=1; path=/; SameSite=Lax`;
  }, []);

  // Listen for height updates from the embedded financing form
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const data = event.data;
      if (
        data &&
        typeof data === "object" &&
        data.type === "css" &&
        data.element_id === "financing_form" &&
        typeof data.value === "number"
      ) {
        setHeight(Math.max(MIN_HEIGHT, Math.ceil(data.value) + 24));
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return (
    <div className="min-h-screen">
      <section className="py-6 md:py-10 pb-16">
        <div className="mx-auto max-w-[1100px] px-4 md:px-6">
          <div className="overflow-hidden">
            <QueryParamIframe
              ref={iframeRef}
              id="financing_form"
              src={`${SITE_CONFIG.urls.financeRenderApiUrl}?`}
              name="iframe_a"
              title="Cardora financing application"
              scrolling="no"
              className="w-full block transition-[height] duration-300 ease-out border-0"
              style={{
                minHeight: MIN_HEIGHT,
                height: `${height}px`,
              }}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
