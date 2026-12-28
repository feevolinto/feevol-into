"use client";

import { useSearchParams } from "next/navigation";
import { useEffectEvent, useLayoutEffect } from "react";

import { type TabId, readTab } from "@/components/landing/ask/tabs";

/**
 * Reports the tab in the address, on load and whenever the address changes. useSearchParams needs a
 * Suspense boundary on a static page, which is why this is a component of its own.
 */
export function UrlTab({ onChange }: { onChange: (tab: TabId) => void }) {
  const params = useSearchParams();
  // The address itself, because params can lag behind quick switches.
  const report = useEffectEvent(() => onChange(readTab(window.location.search)));
  useLayoutEffect(() => report(), [params]);
  return null;
}
