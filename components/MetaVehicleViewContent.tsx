"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export default function MetaVehicleViewContent({
  vehicleId,
  stockNo,
}: {
  vehicleId: string;
  stockNo: string | number | null | undefined;
}) {
  const lastTrackedVehicleId = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;
    let attempts = 0;

    function sendWhenReady() {
      if (cancelled || lastTrackedVehicleId.current === vehicleId) return;

      if (typeof window.fbq === "function") {
        const contentId = stockNo == null || String(stockNo).trim() === ""
          ? vehicleId
          : String(stockNo);
        window.fbq("track", "ViewContent", {
          content_ids: [contentId],
          content_type: "product",
        });
        lastTrackedVehicleId.current = vehicleId;
        return;
      }

      if (++attempts < 20) {
        timer = window.setTimeout(sendWhenReady, 250);
      }
    }

    sendWhenReady();

    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [stockNo, vehicleId]);

  return null;
}
