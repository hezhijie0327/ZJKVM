import { useSyncExternalStore } from "react";

/** Portrait viewports (phones, tablets, tall desktop/preview panes): a 16:9
 *  fitted card would leave the stage as a small band in a tall blank desk,
 *  so the frame stretches to the available height instead. */
const QUERY = "(orientation: portrait)";

function subscribe(callback: () => void): () => void {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function snapshot(): boolean {
  return window.matchMedia(QUERY).matches;
}

export function usePortraitViewport(): boolean {
  return useSyncExternalStore(subscribe, snapshot, () => false);
}
