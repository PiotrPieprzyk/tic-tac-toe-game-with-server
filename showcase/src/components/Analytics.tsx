"use client";

import { useEffect } from "react";
import { initAnalytics, track } from "@/site/analytics";

/**
 * Starts analytics and tracks clicks by delegation, so the (server) sections only need data
 * attributes: data-cta="linkedin" on a call to action, data-lens="security" on a lens link.
 */
export function Analytics() {
  useEffect(() => {
    initAnalytics();
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.("[data-cta],[data-lens]");
      if (!el) return;
      const cta = el.getAttribute("data-cta");
      if (cta) track("cta_click", { cta });
      const lens = el.getAttribute("data-lens");
      if (lens) track("lens_click", { lens });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}
