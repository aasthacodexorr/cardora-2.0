"use client";

import { useEffect, useRef } from "react";
import { canTrack, trackMetaEvent } from "@/src/config/tracking";

export default function MetaVehicleViewContent({
  vehicleId,
  stockNo,
}: {
  vehicleId: string;
  stockNo: string | number | null | undefined;
}) {
  const lastTrackedVehicleId = useRef<string | null>(null);

  useEffect(() => {
    if (!canTrack() || lastTrackedVehicleId.current === vehicleId) {
      return;
    }

    const contentId =
      stockNo == null || String(stockNo).trim() === ""
        ? vehicleId
        : String(stockNo);

    return trackMetaEvent(
      "ViewContent",
      {
        content_ids: [contentId],
        content_type: "product",
      },
      () => {
        lastTrackedVehicleId.current = vehicleId;
      }
    );
  }, [stockNo, vehicleId]);

  return null;
}
