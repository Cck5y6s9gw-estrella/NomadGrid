"use client";

import { useEffect, useState } from "react";
import { GoogleAnalytics } from "@next/third-parties/google";

// Loads Google Analytics except for visits the proxy flagged as coming from
// China (roavio_ga_off cookie), where almost all traffic is bots.
export default function GoogleAnalyticsGate({ gaId }: { gaId: string }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const off = document.cookie
      .split("; ")
      .some((c) => c === "roavio_ga_off=1");
    setEnabled(!off);
  }, []);

  if (!enabled) return null;
  return <GoogleAnalytics gaId={gaId} />;
}
