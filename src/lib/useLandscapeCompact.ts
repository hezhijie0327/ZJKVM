import { useSyncExternalStore } from "react";

/** Short landscape phones (coarse pointer, height ≤500px, landscape): stack
 *  page header/footer + frame chrome would eat ~2/3 of viewport height, so the
 *  console switches to an edge-to-edge picture-first stage with a floating
 *  auto-hiding pill. Reactive via matchMedia so rotation restores layout. */
const QUERY = "(pointer: coarse) and (max-height: 500px) and (orientation: landscape)";

function subscribe(callback: () => void): () => void {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function snapshot(): boolean {
  return window.matchMedia(QUERY).matches;
}

export function useLandscapeCompact(): boolean {
  return useSyncExternalStore(subscribe, snapshot, () => false);
}
