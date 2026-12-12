/** Relative mouse: Pointer Lock on the video stage, movement deltas forwarded
 *  with the ×2 slow-motion boost (sub-10px host moves double so slow precise
 *  work stays usable). Fixed vs the original: the "click to lock" hint lives
 *  in a proper state, not a render-time side effect. */

import { toast as pushToast } from "@hezhijie0327/zjdesign";
import { useAtomValue } from "jotai";
import { useEffect, useRef } from "react";
import { MOUSE_MARKER, MouseReportRelative } from "@/lib/device/mouse";
import { useI18n } from "@/lib/i18n";
import { videoRefAtom, wheelDirectionAtom, wheelIntervalAtom } from "@/state/atoms";
import { sendMouseReport } from "@/state/connection";

export function RelativeMouse() {
  const { t } = useI18n();
  const screen = useAtomValue(videoRefAtom);
  const wheelDirection = useAtomValue(wheelDirectionAtom);
  const wheelInterval = useAtomValue(wheelIntervalAtom);
  const mouseRef = useRef(new MouseReportRelative());
  const hintShownRef = useRef(false);

  useEffect(() => {
    if (!screen) return;

    const handleClick = (event: MouseEvent) => {
      event.preventDefault();
      void screen.requestPointerLock();
      if (!hintShownRef.current) {
        hintShownRef.current = true;
        pushToast(t("mouse.relativeHint"));
      }
    };

    const handleMove = async (event: MouseEvent) => {
      if (document.pointerLockElement !== screen) return;
      event.preventDefault();

      const boost = Math.abs(event.movementX) < 10 && Math.abs(event.movementY) < 10 ? 2 : 1;
      const deltaX = event.movementX * boost;
      const deltaY = event.movementY * boost;
      const report = mouseRef.current.buildReport(deltaX, deltaY);
      await sendMouseReport(MOUSE_MARKER.relative, report);
    };

    const disable = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };

    // While locked, physical clicks (incl. side buttons 3/4) forward as
    // relative button reports — before this, locked mode could move the
    // cursor but never click anything.
    const handleButtonDown = async (event: MouseEvent) => {
      if (document.pointerLockElement !== screen) return;
      event.preventDefault();
      mouseRef.current.buttonDown(event.button);
      const report = mouseRef.current.buildReport(0, 0, 0);
      await sendMouseReport(MOUSE_MARKER.relative, report);
    };

    // wheel: one report per interval, direction honoring the panel setting
    let lastWheel = 0;
    const handleWheel = async (event: WheelEvent) => {
      if (document.pointerLockElement !== screen) return;
      event.preventDefault();
      if (Math.floor(event.deltaY) === 0) return;
      const now = Date.now();
      if (now - lastWheel < wheelInterval) return;
      lastWheel = now;
      const deltaY = (event.deltaY > 0 ? 1 : -1) * wheelDirection;
      await sendMouseReport(MOUSE_MARKER.relative, mouseRef.current.buildReport(0, 0, deltaY));
    };

    const handleButtonUp = async (event: MouseEvent) => {
      if (document.pointerLockElement !== screen) return;
      event.preventDefault();
      mouseRef.current.buttonUp(event.button);
      const report = mouseRef.current.buildReport(0, 0, 0);
      // a stationary click is not movement — no jiggler nudge
      await sendMouseReport(MOUSE_MARKER.relative, report, false);
    };

    screen.addEventListener("click", handleClick);
    screen.addEventListener("mousedown", handleButtonDown);
    screen.addEventListener("mouseup", handleButtonUp);
    screen.addEventListener("mousemove", handleMove);
    screen.addEventListener("wheel", handleWheel, { passive: false });
    screen.addEventListener("contextmenu", disable);

    // release any held button when the lock drops or the page hides
    const releaseHeld = () => {
      void sendMouseReport(MOUSE_MARKER.relative, mouseRef.current.reset(), false);
    };
    window.addEventListener("blur", releaseHeld);
    document.addEventListener("pointerlockchange", releaseHeld);
    document.addEventListener("visibilitychange", releaseHeld);

    return () => {
      window.removeEventListener("blur", releaseHeld);
      document.removeEventListener("pointerlockchange", releaseHeld);
      document.removeEventListener("visibilitychange", releaseHeld);
      releaseHeld();
      screen.removeEventListener("click", handleClick);
      screen.removeEventListener("mousedown", handleButtonDown);
      screen.removeEventListener("mouseup", handleButtonUp);
      screen.removeEventListener("mousemove", handleMove);
      screen.removeEventListener("wheel", handleWheel);
      screen.removeEventListener("contextmenu", disable);
      if (document.pointerLockElement === screen) {
        document.exitPointerLock();
      }
    };
  }, [t, screen, wheelDirection, wheelInterval]);

  return null;
}
