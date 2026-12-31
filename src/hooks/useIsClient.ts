import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** False while the server renders and the page starts up, then true. For things only a browser can do. */
export const useIsClient = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
