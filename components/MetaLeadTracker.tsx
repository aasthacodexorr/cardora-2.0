"use client";

import { useEffect, useRef } from "react";
import { canTrack, trackMetaEvent } from "@/src/config/tracking";

export default function MetaLeadTracker() {
  const hasTrackedLead = useRef(false);

  useEffect(() => {
    if (!canTrack() || hasTrackedLead.current) {
      return;
    }

    return trackMetaEvent("Lead", undefined, () => {
      hasTrackedLead.current = true;
    });
  }, []);

  return null;
}
