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
      className="inline-block w-full md:w-auto hover:opacity-90 shadow-md transition-opacity text-white text-lg font-semibold px-9 py-3.5 rounded-xl no-underline transition-all duration-200 text-center whitespace-nowrap bg-brand-btn-gradient cursor-pointer"
    >
      Sell or trade in
    </QueryParamLink>
  );
}
