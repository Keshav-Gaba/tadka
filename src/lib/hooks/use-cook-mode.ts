"use client";

import { useSyncExternalStore } from "react";

/**
 * "New to this" shows full checkpoints and opens fixes by default; "I cook often" shows short ones.
 * Asked once, changeable any time, stored on this device (product-spec section 2).
 */
export type CookMode = "new" | "often";
const KEY = "tadka:mode";
const listeners = new Set<() => void>();

function read(): CookMode | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "new" || v === "often" ? v : null;
  } catch {
    return null;
  }
}

export function setCookMode(mode: CookMode) {
  try {
    localStorage.setItem(KEY, mode);
  } catch {
    /* private mode: keep it in memory for this page */
  }
  memory = mode;
  listeners.forEach((l) => l());
}

let memory: CookMode | null = null;

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** Returns the chosen mode, or null if the cook hasn't picked yet (server render: null). */
export function useCookModeChoice(): CookMode | null {
  return useSyncExternalStore(subscribe, () => read() ?? memory, () => null);
}

/** The effective mode: unpicked means "new" (more help is the safe default). */
export function useCookMode(): CookMode {
  return useCookModeChoice() ?? "new";
}
