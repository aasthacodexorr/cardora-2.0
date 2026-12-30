"use client";

import { usePathname } from "next/navigation";
import { isHeaderFooterHiddenPath } from "@/lib/financeLocationPages";

export function MainContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const topMargin =
    pathname === "/certified" || isHeaderFooterHiddenPath(pathname)
      ? ""
      : "mt-32";

  return (
    <div className={`flex-1 flex flex-col min-h-screen ${topMargin} lg:mt-0`}>
      {children}
    </div>
  );
}
