"use client";

/**
 * TradeInLink
 *
 * Client component that renders the "Sell or trade in" button on the VDP.
 * Uses QueryParamLink to carry all current page query parameters (including
 * inventory_id and any others like source, utm_*, etc.) to the trade-in page,
 * so navigation preserves the full query context.
 */

import QueryParamLink from "@/components/common/QueryParamLink";

interface TradeInLinkProps {
  vehicleId: string | number;
  variant?: "default" | "pill";
}

export default function TradeInLink({
  vehicleId,
  variant = "default",
}: TradeInLinkProps) {
  return (
    <QueryParamLink
      href={`/trade-in-my-car?inventory_id=${vehicleId}`}
      className={
        variant === "pill"
          ? "inline-flex h-11 w-fit items-center justify-center rounded-lg bg-neutral-950 hover:bg-neutral-800 px-5 text-[14px] font-semibold text-white no-underline transition-colors whitespace-nowrap cursor-pointer"
          : "inline-flex h-11 w-full md:w-auto items-center justify-center hover:opacity-90 shadow-md transition-opacity text-white text-[14px] font-semibold px-7 rounded-xl no-underline duration-200 text-center whitespace-nowrap bg-brand-btn-gradient cursor-pointer"
      }
    >
      Sell or trade in
    </QueryParamLink>
  );
}
