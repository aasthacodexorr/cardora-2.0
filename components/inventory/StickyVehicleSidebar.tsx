"use client";

import { useEffect, useRef, type ReactNode } from "react";

export default function StickyVehicleSidebar({
  children,
}: {
  children: ReactNode;
}) {
  const sidebarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sidebar = sidebarRef.current;
    if (!sidebar) return;

    const updateStickyPosition = () => {
      const height = sidebar.getBoundingClientRect().height;
      if (height === 0) return;

      sidebar.style.top = `${window.innerHeight - height - 16}px`;
    };

    const resizeObserver = new ResizeObserver(updateStickyPosition);
    resizeObserver.observe(sidebar);
    window.addEventListener("resize", updateStickyPosition);
    updateStickyPosition();

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateStickyPosition);
    };
  }, []);

  return (
    <div
      ref={sidebarRef}
      className="sticky h-fit space-y-5 self-start"
      style={{ top: 16 }}
    >
      {children}
    </div>
  );
}
