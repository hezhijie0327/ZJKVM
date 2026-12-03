import type { PointerEvent as ReactPointerEvent } from "react";
import { useEffect, useRef } from "react";

export interface DragDelta {
  x: number;
  y: number;
}

export interface DragSize {
  width: number;
  height: number;
}

interface DragPositionOptions {
  /** The sized element feeds the caller's clamping — the handle is often
   *  smaller than the window it moves. Re-read on every move. */
  getSize: () => DragSize;
  /** Fired when the drag actually starts (pointer captured). */
  onStart?: () => void;
  /** Tentative pointer delta + current element size; the caller clamps
   *  against its own origin and viewport policy. */
  onMove: (delta: DragDelta, size: DragSize) => void;
  /** Fired on pointerup — persist the final position here. */
  onEnd?: () => void;
  /** Return true to skip this pointerdown (wrong button, presses on nested
   *  buttons, disabled modes). */
  shouldIgnore?: (event: ReactPointerEvent<HTMLElement>) => boolean;
}

/** Shared pointer-drag for floating chrome (toolbar pill, virtual keyboard
 *  window): tracks the pointer delta from pointerdown, reports it with the
 *  live element size so the caller clamps, and owns the window listener
 *  lifecycle — a mid-drag unmount must not leave the listeners hanging
 *  until the next pointerup. */
export function useDragPosition({ getSize, onStart, onMove, onEnd, shouldIgnore }: DragPositionOptions) {
  const cleanupRef = useRef<(() => void) | null>(null);
  const optionsRef = useRef({ getSize, onStart, onMove, onEnd, shouldIgnore });
  optionsRef.current = { getSize, onStart, onMove, onEnd, shouldIgnore };

  useEffect(() => () => cleanupRef.current?.(), []);

  return (event: ReactPointerEvent<HTMLElement>) => {
    const options = optionsRef.current;
    if (options.shouldIgnore?.(event)) return;
    event.preventDefault();
    options.onStart?.();
    const startX = event.clientX;
    const startY = event.clientY;

    const onPointerMove = (move: PointerEvent) => {
      options.onMove({ x: move.clientX - startX, y: move.clientY - startY }, options.getSize());
    };
    const onPointerUp = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      cleanupRef.current = null;
      options.onEnd?.();
    };
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    cleanupRef.current = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  };
}
