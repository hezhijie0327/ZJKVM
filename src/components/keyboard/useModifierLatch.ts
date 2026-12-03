import { useEffect, useRef, useState } from "react";
import type { MobileLayer, VKey } from "@/components/keyboard/keyLayouts";
import { KeyboardReport } from "@/lib/device/keyboardReport";
import { isModifier } from "@/lib/device/keymap";

interface LatchLayerControl {
  isMobile: boolean;
  layer: MobileLayer;
  /** Drop a mobile alt layer back to letters (after a completed tap). */
  toBase: () => void;
}

/** The virtual keyboard's modifier latch state machine: tapping a modifier
 *  latches it down; the next normal key sends modifier+key and releases
 *  everything; tapping the same modifier again presses-and-releases it
 *  alone. A latched modifier never hangs forever — 5 s after the last latch
 *  with no completion, everything releases. Unmount and window blur release
 *  whatever is still held (the same guard the physical forwarder has). */
export function useModifierLatch(send: (report: number[]) => Promise<void>, layerCtl: LatchLayerControl) {
  const { isMobile, layer, toBase } = layerCtl;
  const reportRef = useRef(new KeyboardReport());
  const latchedRef = useRef(new Set<string>());
  const [pressed, setPressed] = useState<Set<string>>(new Set());
  /* Reactive mirror of latchedRef — drives the keycap shift flip. */
  const [latched, setLatched] = useState<Set<string>>(new Set());
  /* Caps lock as the virtual keyboard sees it: a Caps tap sends a full
     press+release (caps is a toggle on the target), and the optimistic
     local mirror flips the letter keycaps until the next tap. */
  const [capsOn, setCapsOn] = useState(false);

  const visualPress = (code: string) => {
    setPressed((prev) => new Set(prev).add(code));
  };
  const visualRelease = (code: string) => {
    setPressed((prev) => {
      const next = new Set(prev);
      next.delete(code);
      return next;
    });
  };
  const syncLatched = () => setLatched(new Set(latchedRef.current));

  /* A latched modifier never hangs forever: if nothing completes the combo
     within 5 s of the last latch, release it and drop the keycap highlight
     (the "stuck long-press" feeling). */
  const releaseTimerRef = useRef<number | null>(null);
  const disarmReleaseTimer = () => {
    if (releaseTimerRef.current !== null) {
      window.clearTimeout(releaseTimerRef.current);
      releaseTimerRef.current = null;
    }
  };
  const armReleaseTimer = () => {
    disarmReleaseTimer();
    if (latchedRef.current.size === 0) return;
    releaseTimerRef.current = window.setTimeout(() => {
      releaseTimerRef.current = null;
      void (async () => {
        for (const mod of latchedRef.current) {
          await send(reportRef.current.keyUp(mod));
          visualRelease(mod);
        }
        latchedRef.current.clear();
        syncLatched();
      })();
    }, 5000);
  };

  /** Full reset of everything held. `visuals` also clears the on-screen
   *  highlights (window blur); `caps` clears the caps mirror (unmount). */
  const releaseAll = (what: { visuals?: boolean; caps?: boolean }) => {
    const report = reportRef.current.reset();
    latchedRef.current.clear();
    if (what.visuals) {
      setLatched(new Set());
      setPressed(new Set());
    }
    if (what.caps) setCapsOn(false);
    disarmReleaseTimer();
    void send(report);
  };

  /** pointerdown on a key */
  const keyPress = async (key: VKey) => {
    visualPress(key.code);
    if (isModifier(key.code)) {
      if (latchedRef.current.has(key.code)) {
        // second tap = a clean single press + release
        latchedRef.current.delete(key.code);
        await send(reportRef.current.keyUp(key.code));
        visualRelease(key.code);
      } else {
        latchedRef.current.add(key.code);
        await send(reportRef.current.keyDown(key.code));
      }
      syncLatched();
      armReleaseTimer();
      return;
    }
    await send(reportRef.current.keyDown(key.code));
    // phone-style: Fn/Num layers fall back to letters after one tap. Tap =
    // press AND release right here — switching the layer unmounts this key,
    // so the pointerup would land nowhere and the key would stick down on
    // the target machine.
    if (isMobile && layer !== "base") {
      await send(reportRef.current.keyUp(key.code));
      visualRelease(key.code);
      toBase();
    }
  };

  /** pointerup on a key */
  const keyRelease = async (key: VKey) => {
    if (isModifier(key.code)) {
      return; // stays latched until re-tap or a normal key completes
    }
    visualRelease(key.code);
    await send(reportRef.current.keyUp(key.code));
    if (key.code === "CapsLock") setCapsOn((v) => !v);

    // release any latched modifiers now that the combo completed
    for (const mod of latchedRef.current) {
      latchedRef.current.delete(mod);
      await send(reportRef.current.keyUp(mod));
      visualRelease(mod);
    }
    syncLatched();
    disarmReleaseTimer();
  };

  /* releasing the keyboard entirely when it closes */
  // biome-ignore lint/correctness/useExhaustiveDependencies: releaseAll closes over refs and stable setters; only `send` re-runs it
  useEffect(() => {
    return () => releaseAll({ caps: true });
  }, [send]);

  /* Window blur with keys still down (Alt-Tab, mission control) must release
     them on the target — the same guard the physical forwarder has. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: releaseAll closes over refs and stable setters; only `send` re-runs it
  useEffect(() => {
    const onBlur = () => releaseAll({ visuals: true });
    window.addEventListener("blur", onBlur);
    return () => window.removeEventListener("blur", onBlur);
  }, [send]);

  return { pressed, latched, capsOn, keyPress, keyRelease };
}
