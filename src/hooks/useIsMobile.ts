import { useSyncExternalStore } from "react";
import { MOBILE_VIEWPORT } from "@/lib/utils";

const QUERY = `(max-width: ${MOBILE_VIEWPORT}px)`;

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/**
 * True on phone-sized screens. The server can't know the screen size, so the first render always says "not mobile"
 * and corrects itself right after; answering differently on that first render is what caused React error 418 on phones.
 */
export const useIsMobile = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
