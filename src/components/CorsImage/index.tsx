"use client";

import { useState } from "react";

type Stage = "cors" | "proxy" | "plain" | "failed";

// Images are drawn into a canvas when a report is exported, which the browser only allows for images loaded with CORS.
// Order: direct with CORS, then through our own same-origin route (for hosts that send no CORS headers), then as a plain
// image so it at least stays visible on screen. Only our storage host is proxied.
export const CorsImage = ({ src, alt, className }: { src: string; alt: string; className?: string }) => {
  const [stage, setStage] = useState<Stage>("cors");

  if (stage === "failed") return null;

  const proxiable = /^https:\/\/[^/]+\.digitaloceanspaces\.com\//i.test(src);
  const next = (from: Stage): Stage => (from === "cors" ? (proxiable ? "proxy" : "plain") : from === "proxy" ? "plain" : "failed");

  return (
    // eslint-disable-next-line @next/next/no-img-element -- must be a plain <img> so html2canvas can capture it
    <img
      key={stage}
      src={stage === "proxy" ? `/api/image-proxy?url=${encodeURIComponent(src)}` : src}
      alt={alt}
      crossOrigin={stage === "cors" ? "anonymous" : undefined}
      onError={() => setStage(next(stage))}
      className={className}
    />
  );
};
