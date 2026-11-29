import { useSyncExternalStore } from "react";

const STORAGE_KEY = "katto-animations-enabled";

function readInitialAnimations(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "0") return false;
    if (saved === "1") return true;
  } catch {
    // ignore storage restrictions
  }
  return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

let animationsEnabled = readInitialAnimations();
const listeners = new Set<() => void>();

function syncRootClass() {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("no-animations", !animationsEnabled);
}

syncRootClass();

function notify() {
  syncRootClass();
  listeners.forEach((l) => l());
}

export function isAnimationsEnabled(): boolean {
  return animationsEnabled;
}

export function setAnimationsEnabled(next: boolean) {
  animationsEnabled = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, animationsEnabled ? "1" : "0");
  } catch {
    // ignore storage errors
  }
  notify();
}

export function toggleAnimations() {
  setAnimationsEnabled(!animationsEnabled);
}

export function useAnimations() {
  const enabled = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => animationsEnabled,
    () => true
  );
  return { enabled, setAnimationsEnabled, toggleAnimations };
}
