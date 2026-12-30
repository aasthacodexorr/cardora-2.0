"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  getFinanceLocationByPathname,
  HIDE_CHROME_COOKIE,
  isHeaderFooterHiddenPath,
  isThankYouPath,
} from "@/lib/financeLocationPages";

export function MainContent({
  children,
  fromFinanceLocation = false,
}: {
  children: React.ReactNode;
  fromFinanceLocation?: boolean;
}) {
  const pathname = usePathname();
  const [clientFromFinance, setClientFromFinance] = useState(fromFinanceLocation);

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
    setClientFromFinance(false);
  }, [pathname]);

  const hideChrome = isHeaderFooterHiddenPath(pathname, clientFromFinance);
  const topMargin = pathname === "/certified" || hideChrome ? "" : "mt-32";

  return (
    <div className={`flex-1 flex flex-col min-h-screen ${topMargin} lg:mt-0`}>
      {children}
    </div>
  );
}
