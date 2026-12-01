"use client";

import { useEffect, useState } from "react";
import { formatRelativeTime } from "@/lib/utils";

interface RelativeTimeProps {
  isoDate: string;
  className?: string;
}

/**
 * Renders a relative timestamp after mount so prerendering never depends on
 * the current time, then refreshes it once a minute.
 */
export function RelativeTime({ isoDate, className }: RelativeTimeProps) {
  const [label, setLabel] = useState("");

  useEffect(() => {
    function update() {
      setLabel(formatRelativeTime(isoDate));
    }

    update();
    const interval = window.setInterval(update, 60000);

    return () => window.clearInterval(interval);
  }, [isoDate]);

  return (
    <time dateTime={isoDate} className={className} suppressHydrationWarning>
      {label}
    </time>
  );
}
