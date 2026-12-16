"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { GoogleAnalytics } from "@next/third-parties/google";
import {
  canTrack,
  isTrackingEnabled,
  TRACKING_IDS,
} from "@/src/config/tracking";

/**
 * Centralized third-party tracking scripts (GTM, GA4, Meta Pixel).
 *
 * Scripts are only mounted into the DOM after verifying both:
 * 1. NEXT_PUBLIC_ENABLE_TRACKING === "true"
 * 2. window.location.hostname is in the LIVE_DOMAINS allowlist
 */
export function TrackingScripts() {
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (canTrack()) {
      setShouldLoad(true);
    }
  }, []);

  if (!isTrackingEnabled || !shouldLoad) {
    return null;
  }

  return (
    <>
      {/* Google Tag Manager / dataLayer initialization */}
      <Script
        id="gtag-data-layer-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`,
        }}
      />
      <Script
        id="gtm-script"
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtm.js?id=${TRACKING_IDS.gtmId}`}
      />

      {/* Meta Pixel */}
      <Script
        id="meta-pixel"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${TRACKING_IDS.metaPixelId}');
fbq('track', 'PageView');`,
        }}
      />
      <Script
        id="meta-pixel-lead"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `fbq('track', 'Lead');`,
        }}
      />

      {/* Google Analytics (GA4) */}
      <GoogleAnalytics gaId={TRACKING_IDS.gaMeasurementId} />
    </>
  );
}
