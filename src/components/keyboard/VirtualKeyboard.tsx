/** Virtual keyboard: hand-rolled floating window (the original shipped a
 *  400 KB keyboard lib). Desktop: a draggable paper card (position
 *  persisted); mobile: a bottom sheet. The keycap rendering lives in
 *  Keycap, the modifier latch semantics in useModifierLatch. */

import { useIsMobile } from "@hezhijie0327/zjdesign/hooks";
import { Tape } from "@hezhijie0327/zjdesign/paper";
import { cn, EYEBROW, ICON_BTN, SHEET } from "@hezhijie0327/zjdesign/styles";
import { X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Keycap, type KeycapBoard } from "@/components/keyboard/Keycap";
import type { VKey } from "@/components/keyboard/keyLayouts";
import {
  ARROWS,
  CONTROL_KEYS,
  K,
  MOBILE_BASE,
  MOBILE_FN,
  MOBILE_NUM,
  type MobileLayer,
  NUMPAD,
  ROWS,
} from "@/components/keyboard/keyLayouts";
import { useModifierLatch } from "@/components/keyboard/useModifierLatch";
import { GripDots } from "@/components/shared";
import { useDragPosition } from "@/hooks";
import { getOperatingSystem } from "@/lib/browser";
import { requireLink } from "@/lib/device/device";
import { useI18n } from "@/lib/i18n";
import * as storage from "@/lib/storage";

interface Pos {
  x: number;
  y: number;
}

const clampPos = (pos: Pos, width: number, height: number): Pos => ({
  x: Math.max(8, Math.min(window.innerWidth - width - 8, pos.x)),
  y: Math.max(8, Math.min(window.innerHeight - height - 8, pos.y)),
});

export function VirtualKeyboard({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const isMobile = useIsMobile();
  const isMac = getOperatingSystem() === "macOS";

  /* Floating window position (desktop). null = not measured yet — the layout
     effect places a fresh window bottom-center and clamps saved ones. */
  const panelRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<Pos | null>(() => storage.getKeyboardPos());
  const posRef = useRef<Pos | null>(pos);
  posRef.current = pos;
  const [layer, setLayer] = useState<MobileLayer>("base");

  const send = useCallback(async (report: number[]) => {
    try {
      await requireLink().sendKeyboardData(report);
    } catch {
      // link dropped
    }
  }, []);

  const { pressed, latched, capsOn, keyPress, keyRelease } = useModifierLatch(send, {
    isMobile,
    layer,
    toBase: () => setLayer("base"),
  });

  useLayoutEffect(() => {
    if (isMobile || !panelRef.current) return;
    const el = panelRef.current;
    const saved = posRef.current;
    const fresh = {
      x: Math.round((window.innerWidth - el.offsetWidth) / 2),
      y: Math.max(8, window.innerHeight - el.offsetHeight - 48),
    };
    setPos(clampPos(saved ?? fresh, el.offsetWidth, el.offsetHeight));
  }, [isMobile]);

  /* Desktop: keep the floating window inside a reshaped viewport (rotate,
     snapped tiling, devtools) so the drag handle never strands off-screen. */
  useEffect(() => {
    if (isMobile) return;
    const onResize = () => {
      const el = panelRef.current;
      if (!el || !posRef.current) return;
      setPos(clampPos(posRef.current, el.offsetWidth, el.offsetHeight));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [isMobile]);

  const onHeaderPointerDown = useDragPosition({
    getSize: () => {
      const el = panelRef.current;
      return { width: el?.offsetWidth ?? 0, height: el?.offsetHeight ?? 0 };
    },
    shouldIgnore: (event) =>
      isMobile ||
      !posRef.current ||
      event.button !== 0 ||
      (event.target instanceof HTMLElement && event.target.closest("button") !== null),
    onMove: (delta, { width, height }) => {
      const origin = posRef.current;
      if (origin) setPos(clampPos({ x: origin.x + delta.x, y: origin.y + delta.y }, width, height));
    },
    onEnd: () => {
      if (posRef.current) {
        storage.setKeyboardPos(posRef.current);
      }
    },
  });

  /* Esc closes the floating window (noVNC parity). The event still travels
     on to the physical-forward path, so Esc reaches the target machine too —
     KVM semantics, not a swallowed key. */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  /* Shift latch flips the keycaps (visual only — the report already carries
     the modifier, the target machine applies the case). Caps lock flips the
     same way and stays flipped until Caps is tapped again. */
  const shiftActive = latched.has("ShiftLeft") || latched.has("ShiftRight");
  const upperActive = shiftActive || capsOn;

  const board: KeycapBoard = {
    isMac,
    isMobile,
    pressed,
    capsOn,
    upperActive,
    onPress: keyPress,
    onRelease: keyRelease,
  };
  const renderKey = (rawKey: VKey, extraClass?: string, fullHeight?: boolean, skipWidth?: boolean, grow?: boolean) => (
    <Keycap
      k={rawKey}
      board={board}
      extraClass={extraClass}
      fullHeight={fullHeight}
      skipWidth={skipWidth}
      grow={grow}
    />
  );

  return (
    <div
      ref={panelRef}
      className={cn(
        // below the toolbar tree (z-40, popover z-90 inside it) so an open
        // panel always stays readable; the panel auto-closes on toggle
        "z-30 select-none",
        isMobile ? cn(SHEET, "backdrop-blur-md") : "border-line bg-surface shadow-pop fixed rounded-2xl border",
      )}
      style={isMobile ? undefined : { left: pos?.x ?? -9999, top: pos?.y ?? -9999, opacity: pos ? 1 : 0 }}
      role="group"
      aria-label={t("vk.title")}
    >
      <Tape className="-top-2 left-10 w-24 -rotate-3 bg-accent-soft/80" />

      {/* Header doubles as the drag handle (desktop) */}
      <div
        className={cn(
          "flex items-center justify-between px-4 pt-2",
          !isMobile && "cursor-grab touch-none active:cursor-grabbing",
        )}
        onPointerDown={onHeaderPointerDown}
      >
        <p className={cn(EYEBROW, "flex items-center gap-2")}>
          {!isMobile && (
            <span aria-hidden="true" className="inline-block text-ink-3">
              <GripDots />
            </span>
          )}
          {t("vk.title")}
        </p>
        <button
          type="button"
          aria-label={t("common.close")}
          title={t("common.close")}
          onClick={onClose}
          className={cn(ICON_BTN, "size-8")}
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>

      {/* Mobile: iOS-style layers that always fit the screen — no horizontal
          scrolling. Layer switches live in the bottom row (123/ABC + Fn, like
          the iOS keyboard), modifiers stay next to the wide Space for chord
          latching, and ⏎ is the accent action key. Alt layers fall back to
          the letter layer after a tap. */}
      {isMobile ? (
        <div className="px-2 pb-3 pt-1">
          <div className="flex flex-col gap-1.5">
            {(layer === "base" ? MOBILE_BASE : layer === "fn" ? MOBILE_FN : MOBILE_NUM).map((row) => (
              <div key={row[0]?.code ?? row.length} className="flex gap-1">
                {row.map((k) => renderKey(k, "min-w-0 flex-1 h-10", false, true))}
              </div>
            ))}
            <div className="flex gap-1">
              <button
                type="button"
                aria-pressed={layer !== "base"}
                className={cn(
                  "kvm-key kvm-key--special min-w-0 flex-1 h-10 select-none touch-none",
                  layer !== "base" && "kvm-key--action",
                )}
                onClick={() => setLayer(layer === "base" ? "num" : "base")}
              >
                {layer === "base" ? "123" : "ABC"}
              </button>
              <button
                type="button"
                aria-pressed={layer === "fn"}
                className={cn(
                  "kvm-key kvm-key--special min-w-0 flex-1 h-10 select-none touch-none",
                  layer === "fn" && "kvm-key--action",
                )}
                onClick={() => setLayer(layer === "fn" ? "base" : "fn")}
              >
                Fn
              </button>
              {renderKey(K("ControlLeft", "Ctrl"), "min-w-0 flex-1 h-10", false, true)}
              {renderKey(K("MetaLeft", "Win"), "min-w-0 flex-1 h-10", false, true)}
              {renderKey(K("AltLeft", "Alt"), "min-w-0 flex-1 h-10", false, true)}
              {renderKey(K("Space", ""), "min-w-0 flex-[2.5] h-10", false, true)}
              {renderKey(K("Enter", "⏎"), "min-w-0 flex-[1.4] h-10 kvm-key--action", false, true)}
            </div>
          </div>
        </div>
      ) : (
        /* Desktop: centered keyboard group — main block + control/arrows +
            numpad clusters. Main-block rows are one fixed width; keys flex
            proportionally to their width units so all six rows end flush. */
        <div className="overflow-x-auto px-4 pb-4 pt-1">
          <div className="mx-auto flex w-fit max-w-full items-start gap-4">
            <div className="flex flex-col gap-1.5">
              {ROWS.map((row) => (
                <div key={row[0]?.code ?? row.length} className="flex w-[34.875rem] gap-1.5">
                  {row.map((k) => renderKey(k, undefined, false, false, true))}
                </div>
              ))}
            </div>

            {/* Control cluster + arrows (wide screens). self-stretch lets
                justify-between drop the arrows to the bottom row — ↑ sits on
                the Shift row and ←↓→ on the Ctrl row, like MX Keys. */}
            <div className="hidden shrink-0 flex-col justify-between gap-1.5 self-stretch md:flex">
              <div className="grid grid-cols-3 gap-1.5">{CONTROL_KEYS.map((k) => renderKey(k))}</div>
              <div className="grid grid-cols-3 gap-1.5">
                <span />
                {renderKey(ARROWS[0]!)}
                <span />
                {renderKey(ARROWS[1]!)}
                {renderKey(ARROWS[2]!)}
                {renderKey(ARROWS[3]!)}
              </div>
            </div>

            {/* Numpad (wide screens): starts one row down (number row) so its
                bottom lands on the Ctrl row, matching the main block. */}
            <div className="hidden shrink-0 gap-1.5 md:mt-[2.625rem] md:grid md:grid-cols-4">
              {renderKey(NUMPAD[0]![0]!)}
              {renderKey(NUMPAD[0]![1]!)}
              {renderKey(NUMPAD[0]![2]!)}
              {renderKey(NUMPAD[0]![3]!)}
              {renderKey(NUMPAD[1]![0]!)}
              {renderKey(NUMPAD[1]![1]!)}
              {renderKey(NUMPAD[1]![2]!)}
              {renderKey(NUMPAD[1]![3]!, "row-span-2", true)}
              {renderKey(NUMPAD[2]![0]!)}
              {renderKey(NUMPAD[2]![1]!)}
              {renderKey(NUMPAD[2]![2]!)}
              {renderKey(NUMPAD[3]![0]!)}
              {renderKey(NUMPAD[3]![1]!)}
              {renderKey(NUMPAD[3]![2]!)}
              {renderKey(K("NumpadEnter", "⏎"), "row-span-2", true)}
              {renderKey(NUMPAD[4]![0]!, "col-span-2")}
              {renderKey(NUMPAD[4]![1]!)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
