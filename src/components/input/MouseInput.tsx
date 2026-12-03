/** Mouse input entry: picks absolute / relative mode and gates on link state.
 *  Absolute mode maps pointer position through the video geometry (letterbox +
 *  rotation + zoom corrected); relative mode uses Pointer Lock with a speed
 *  boost; touch gestures (tap / drag / long-press-right / two-finger scroll)
 *  ride on absolute mode. */

import { useAtomValue } from "jotai";
import { demoModeAtom, mouseModeAtom, serialStateAtom } from "@/state/atoms";
import { AbsoluteMouse } from "./AbsoluteMouse";
import { RelativeMouse } from "./RelativeMouse";

export function MouseInput() {
  const mode = useAtomValue(mouseModeAtom);
  const serialConnected = useAtomValue(serialStateAtom) === "connected";
  const demoConnected = useAtomValue(demoModeAtom);
  const connected = serialConnected || demoConnected;

  if (!connected) return null;
  return mode === "relative" ? <RelativeMouse /> : <AbsoluteMouse />;
}
