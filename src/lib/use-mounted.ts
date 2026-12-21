"use client";

import { useSyncExternalStore } from "react";

/**
 * True only on the client — SSR and the first client render both return
 * false, so hydration stays consistent, then it flips to true. Use to gate
 * rendering of browser-local (localStorage) state.
 */
export function useMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
