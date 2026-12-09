import { useSyncExternalStore } from "react";

const breakpoint = "(min-width: 768px)";

function subscribe(callback) {
  const query = window.matchMedia(breakpoint);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

export default function useCustomerWideLayout() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(breakpoint).matches, () => false);
}
