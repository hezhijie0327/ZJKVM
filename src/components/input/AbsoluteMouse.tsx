/** Absolute pointer mode: maps pointer position through the video geometry
 *  (letterbox + rotation + zoom corrected) onto the target; touch gestures
 *  (tap / drag / long-press-right / two-finger scroll) ride on it. */

import { useAtomValue } from "jotai";
import { useEffect, useRef } from "react";
import { clientToVideo, computeVideoRect } from "@/components/stage";
import { MOUSE_MARKER, MouseAbsoluteReport } from "@/lib/device/mouse";
import { rotationAtom, scaleModeAtom, videoRefAtom, wheelDirectionAtom, wheelIntervalAtom } from "@/state/atoms";
import { sendMouseReport } from "@/state/connection";
import { createInitialTouchState, createTouchHandlers, type MouseButton, type MouseTouchEvent } from "./touchpad";

const TOUCH_POINTER_QUERY = "(any-pointer: coarse)";

export function AbsoluteMouse() {
  const rotation = useAtomValue(rotationAtom);
  const scale = useAtomValue(scaleModeAtom);
  const wheelDirection = useAtomValue(wheelDirectionAtom);
  const wheelInterval = useAtomValue(wheelIntervalAtom);
  const video = useAtomValue(videoRefAtom);

  const mouseRef = useRef(new MouseAbsoluteReport());
  const lastPosRef = useRef({ x: 0.5, y: 0.5 });
  const lastScrollTimeRef = useRef(0);
  const touchStateRef = useRef(createInitialTouchState());

  // biome-ignore lint/correctness/useExhaustiveDependencies: handlers are stable per-render closures
  useEffect(() => {
    const screen = video;
    if (!screen) return;

    screen.addEventListener("mousedown", handleMouseDown);
    screen.addEventListener("mouseup", handleMouseUp);
    screen.addEventListener("mousemove", handleMouseMove);
    screen.addEventListener("wheel", handleWheel, { passive: false });
    screen.addEventListener("click", disableEvent);
    screen.addEventListener("contextmenu", disableEvent);

    // Touch injection works at EVERY width — a 650px width floor used to leave
    // portrait phones without touch handlers so finger drags panned the page
    // instead of the remote cursor. Keep the gate matchMedia-reactive so hybrid
    // devices and rotation/split-view changes re-evaluate cleanly.
    const touchMq = window.matchMedia(TOUCH_POINTER_QUERY);
    let touchHandlers: ReturnType<typeof createTouchHandlers> | null = null;
    const evalTouchHandlers = () => {
      const wanted = touchMq.matches || navigator.maxTouchPoints > 0 || "ontouchstart" in window;
      if (wanted && !touchHandlers) {
        touchHandlers = createTouchHandlers(touchStateRef.current, {
          wheelDirection,
          wheelInterval,
          getCoordinate: (event) => coordinateOf(event.clientX, event.clientY),
          handleMouseEvent: (event) => void handleMouseEvent(event),
          disableEvent,
        });
        screen.addEventListener("touchstart", touchHandlers.handleTouchStart, { passive: false });
        screen.addEventListener("touchmove", touchHandlers.handleTouchMove, { passive: false });
        screen.addEventListener("touchend", touchHandlers.handleTouchEnd);
        screen.addEventListener("touchcancel", touchHandlers.handleTouchCancel);
      } else if (!wanted && touchHandlers) {
        screen.removeEventListener("touchstart", touchHandlers.handleTouchStart);
        screen.removeEventListener("touchmove", touchHandlers.handleTouchMove);
        screen.removeEventListener("touchend", touchHandlers.handleTouchEnd);
        screen.removeEventListener("touchcancel", touchHandlers.handleTouchCancel);
        touchHandlers.cleanup();
        touchHandlers = null;
      }
    };
    evalTouchHandlers();
    touchMq.addEventListener("change", evalTouchHandlers);

    function coordinateOf(clientX: number, clientY: number): { x: number; y: number } | null {
      const domRect = screen!.getBoundingClientRect();
      const rect = computeVideoRect(screen!, screen!, rotation, scale);
      return clientToVideo(clientX, clientY, domRect, rect, rotation);
    }

    /** Mouse coordinates from the LOCAL offset pair (immune to CSS zoom and
     *  rotation — offsetX/Y are layout-space). */
    function localCoordinateOf(event: MouseEvent): { x: number; y: number } | null {
      const el = screen!;
      const rect = computeVideoRect(el, el, rotation, scale);
      const origin = { left: 0, top: 0 } as DOMRect;
      return clientToVideo(event.offsetX, event.offsetY, origin, rect, rotation);
    }

    function handleMouseDown(event: MouseEvent): void {
      disableEvent(event);
      void handleMouseEvent({ type: "mousedown", button: event.button as MouseButton });
    }

    function handleMouseUp(event: MouseEvent): void {
      disableEvent(event);
      void handleMouseEvent({ type: "mouseup", button: event.button as MouseButton });
    }

    let lastMoveAt = 0;
    function handleMouseMove(event: MouseEvent): void {
      disableEvent(event);
      // coalesce to the serial write cadence: only the latest position matters
      const now = performance.now();
      if (now - lastMoveAt < 8) return;
      lastMoveAt = now;
      const point = localCoordinateOf(event) ?? coordinateOf(event.clientX, event.clientY);
      if (!point) return;
      void handleMouseEvent({ type: "move", x: point.x, y: point.y });
    }

    function handleWheel(event: WheelEvent): void {
      disableEvent(event);
      if (Math.floor(event.deltaY) === 0) return;

      const now = Date.now();
      if (now - lastScrollTimeRef.current < wheelInterval) return;

      const deltaY = (event.deltaY > 0 ? 1 : -1) * wheelDirection;
      void handleMouseEvent({ type: "wheel", deltaY });
      lastScrollTimeRef.current = now;
    }

    // a held button must never outlive the gesture context: blur, tab hide
    // and unmount all release it before the report chain dies
    const releaseHeld = () => {
      void sendMouseReport(MOUSE_MARKER.absolute, mouseRef.current.reset());
    };
    window.addEventListener("blur", releaseHeld);
    document.addEventListener("visibilitychange", releaseHeld);

    return () => {
      window.removeEventListener("blur", releaseHeld);
      document.removeEventListener("visibilitychange", releaseHeld);
      releaseHeld();
      screen.removeEventListener("mousedown", handleMouseDown);
      screen.removeEventListener("mouseup", handleMouseUp);
      screen.removeEventListener("mousemove", handleMouseMove);
      screen.removeEventListener("wheel", handleWheel);
      screen.removeEventListener("click", disableEvent);
      screen.removeEventListener("contextmenu", disableEvent);
      touchMq.removeEventListener("change", evalTouchHandlers);
      if (touchHandlers) {
        screen.removeEventListener("touchstart", touchHandlers.handleTouchStart);
        screen.removeEventListener("touchmove", touchHandlers.handleTouchMove);
        screen.removeEventListener("touchend", touchHandlers.handleTouchEnd);
        screen.removeEventListener("touchcancel", touchHandlers.handleTouchCancel);
        touchHandlers.cleanup();
      }
    };
  }, [rotation, scale, wheelDirection, wheelInterval, video]);

  async function handleMouseEvent(event: MouseTouchEvent): Promise<void> {
    const mouse = mouseRef.current;
    let report: number[];

    switch (event.type) {
      case "mousedown":
        mouse.buttonDown(event.button);
        report = mouse.buildButtonReport(lastPosRef.current.x, lastPosRef.current.y);
        break;
      case "mouseup":
        mouse.buttonUp(event.button);
        report = mouse.buildButtonReport(lastPosRef.current.x, lastPosRef.current.y);
        break;
      case "wheel":
        report = mouse.buildReport(lastPosRef.current.x, lastPosRef.current.y, event.deltaY);
        break;
      case "move":
        report = mouse.buildReport(event.x, event.y);
        lastPosRef.current = { x: event.x, y: event.y };
        break;
      default:
        report = mouse.buildReport(lastPosRef.current.x, lastPosRef.current.y);
        break;
    }

    await sendMouseReport(MOUSE_MARKER.absolute, report);
  }

  function disableEvent(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
  }

  return null;
}
