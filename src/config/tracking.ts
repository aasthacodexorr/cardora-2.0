/**
 * Centralized tracking configuration and domain allowlist guard.
 *
 * Tracking is disabled by default unless NEXT_PUBLIC_ENABLE_TRACKING === "true"
 * AND the current hostname matches an allowed LIVE production domain.
 */

export const isTrackingEnabled =
  process.env.NEXT_PUBLIC_ENABLE_TRACKING === "true";

export const TRACKING_IDS = {
  gtmId: "GTM-KWBXWHG5",
  gaMeasurementId: "G-VCP4JG16RP",
  metaPixelId: "832054423027972",
} as const;

const DEFAULT_LIVE_DOMAINS = [
  "cardora.ca",
  "www.cardora.ca",
  "https://www.cardora.ca"
] as const;

export const LIVE_DOMAINS: readonly string[] = process.env.NEXT_PUBLIC_LIVE_DOMAINS
  ? process.env.NEXT_PUBLIC_LIVE_DOMAINS.split(",")
      .map((domain) => domain.trim().toLowerCase())
      .filter(Boolean)  
  : DEFAULT_LIVE_DOMAINS;

/**
 * Validates whether the provided hostname is in the LIVE production allowlist.
 * Strips any port suffix and performs an exact case-insensitive match.
 */
export function isLiveDomain(hostname?: string | null): boolean {
  if (!hostname) return false;
  const normalized = hostname.split(":")[0].trim().toLowerCase();
  return LIVE_DOMAINS.includes(normalized);
}

/**
 * Client-side guard: returns true only when tracking is enabled via env var
 * AND the browser is running on a verified LIVE production domain.
 */
export function canTrack(): boolean {
  if (!isTrackingEnabled) return false;
  if (typeof window === "undefined") return false;
  return isLiveDomain(window.location.hostname);
}

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    dataLayer?: Object[];
  }
}

/**
 * Safely fires a Meta Pixel event when tracking is enabled and on a LIVE domain.
 * Polls briefly if fbq has not finished initializing yet.
 * Returns a cleanup function to cancel pending retries on component unmount.
 */
export function trackMetaEvent(
  eventName: string,
  params?: Record<string, unknown>,
  onTracked?: () => void
): () => void {

  // Reject missing or invalid event names
  if (
    typeof eventName !== "string" ||
    !eventName.trim() ||
    eventName === "__missing_event"
  ) {
    console.warn("Meta Pixel: Invalid event name:", eventName);
    return () => {};
  }

  if (!canTrack()) {
    return () => {};
  }

  let cancelled = false;
  let timer: number | undefined;
  let attempts = 0;

  function sendWhenReady() {
    if (cancelled || !canTrack()) return;

    if (typeof window.fbq === "function") {
      if (params !== undefined) {
        window.fbq("track", eventName, params);
      } else {
        window.fbq("track", eventName);
      }
      onTracked?.();
      return;
    }

    if (++attempts < 20) {
      timer = window.setTimeout(sendWhenReady, 250);
    }
  }

  sendWhenReady();

  return () => {
    cancelled = true;
    if (timer !== undefined) {
      window.clearTimeout(timer);
    }
  };
}
