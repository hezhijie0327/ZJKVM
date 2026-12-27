import { ShortcutLayer, Toaster } from "@hezhijie0327/zjdesign";
import {
  createThemeController,
  type DragPos,
  localStorageThemeStorage,
  nextThemeStyle,
  useExitPresence,
  watchSystemTheme,
} from "@hezhijie0327/zjdesign/hooks";
import { VirtualKeyboard } from "@hezhijie0327/zjdesign/keyboard";
import { AppShell } from "@hezhijie0327/zjdesign/layout";
import { FloatingTouchpad, type TouchpadEvent } from "@hezhijie0327/zjdesign/touchpad";
import { useAtomValue, useSetAtom } from "jotai";
import { useEffect, useState } from "react";
import { MouseInput, PhysicalKeyboard } from "@/components/input";
import { CapabilityBanner, Navigation } from "@/components/shell";
import { Stage } from "@/components/stage";
import { requireLink } from "@/lib/device/device";
import { MOUSE_MARKER, MouseReportRelative } from "@/lib/device/mouse";
import { useI18n } from "@/lib/i18n";
import * as storage from "@/lib/storage";
import { useLandscapeCompact } from "@/lib/useLandscapeCompact";
import {
  activePanelAtom,
  targetMacAtom,
  virtualKeyboardOpenAtom,
  virtualTouchpadOpenAtom,
  wheelDirectionAtom,
  wheelIntervalAtom,
} from "@/state/atoms";
import { checkCamera, checkMic, sendMouseReport, watchVideoHotplug } from "@/state/connection";
import { usePersistedSettings } from "@/state/persist";

/** One report-builder instance for the touchpad: the held-button bits must
 *  survive between the gesture events of a click. */
const touchpadMouse = new MouseReportRelative();

const clamp127 = (v: number) => Math.max(-127, Math.min(127, Math.round(v)));

/** Touchpad gestures → the relative mouse report channel. */
function handleTouchpadEvent(event: TouchpadEvent) {
  if (event.type === "move") {
    void sendMouseReport(MOUSE_MARKER.relative, touchpadMouse.buildReport(clamp127(event.dx), clamp127(event.dy)));
    return;
  }
  if (event.type === "button") {
    if (event.down) touchpadMouse.buttonDown(event.button);
    else touchpadMouse.buttonUp(event.button);
    // a stationary click is not movement — no jiggler nudge
    void sendMouseReport(MOUSE_MARKER.relative, touchpadMouse.buildReport(0, 0, 0), false);
    return;
  }
  void sendMouseReport(MOUSE_MARKER.relative, touchpadMouse.buildReport(0, 0, event.deltaY));
}

/** A drag emits up to 120 positions per second; the persisted value only
 *  needs the last one. */
const persistTimers: Record<string, number> = {};
function persistSoon(key: string, write: () => void): void {
  window.clearTimeout(persistTimers[key]);
  persistTimers[key] = window.setTimeout(write, 250);
}

export function App() {
  const { t } = useI18n();

  const activePanel = useAtomValue(activePanelAtom);
  const virtualKeyboardOpen = useAtomValue(virtualKeyboardOpenAtom);
  const setVirtualKeyboardOpen = useSetAtom(virtualKeyboardOpenAtom);
  const virtualTouchpadOpen = useAtomValue(virtualTouchpadOpenAtom);
  const setVirtualTouchpadOpen = useSetAtom(virtualTouchpadOpenAtom);
  const wheelDirection = useAtomValue(wheelDirectionAtom);
  const wheelInterval = useAtomValue(wheelIntervalAtom);
  const keyboardPresence = useExitPresence(virtualKeyboardOpen);
  const touchpadPresence = useExitPresence(virtualTouchpadOpen);
  const [fullscreen, setFullscreen] = useState(false);
  const compactLandscape = useLandscapeCompact();
  const bleedShell = fullscreen || compactLandscape;

  /* Floating-window positions: storage-backed, handed to the package
     components as controlled props (persistence stays app-side). */
  const targetMac = useAtomValue(targetMacAtom);
  const [keyboardPos, setKeyboardPos] = useState<DragPos | null>(() => storage.getKeyboardPos());
  const [touchpadPos, setTouchpadPos] = useState<DragPos | null>(() => storage.getTouchpadPos());

  usePersistedSettings();

  /* Boot: theme watching, device lists + hotplug, permission probes */
  useEffect(() => {
    const unwatchTheme = watchSystemTheme();
    const unwatch = watchVideoHotplug();
    void checkMic();
    void checkCamera();
    return () => {
      unwatchTheme();
      unwatch();
    };
  }, []);

  useEffect(() => {
    const sync = () => setFullscreen(Boolean(document.fullscreenElement));
    sync();
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  /* Panels/sheets and the z-90 keyboard/touchpad floats are mutually exclusive.
     MobileSheet's scrim sits at z-60 BELOW the z-90 floats while its z-90 sheet
     paints over them, so an open float otherwise pokes undimmed through the
     modal scrim or hides behind the sheet with its switch still ON. Closing
     only flips the open atoms: saved positions stay untouched, useExitPresence
     makes them inert immediately and animates glass-out, and VirtualKeyboard
     unmount releases any latched modifiers. */
  useEffect(() => {
    if (activePanel !== null) {
      setVirtualKeyboardOpen(false);
      setVirtualTouchpadOpen(false);
    }
  }, [activePanel, setVirtualKeyboardOpen, setVirtualTouchpadOpen]);

  /* Video never connects on its own — every getUserMedia is behind a click.
     Fullscreen is requested on document.documentElement (see Toolbar) so
     every body-portaled overlay (Popover / MobileSheet / Modal / keyboard)
     stays inside the fullscreen subtree and reachable under keyboard.lock. */

  return (
    <>
      <AppShell
        fullBleed={bleedShell}
        className="relative min-h-0 flex-1 overflow-hidden bg-bg"
        header={
          bleedShell ? (
            false
          ) : (
            <>
              <Navigation />
              <CapabilityBanner />
            </>
          )
        }
        mainId="stage"
        skipLabel={t("nav.skipVideo")}
      >
        <Stage fullscreen={fullscreen} compactLandscape={compactLandscape} />
      </AppShell>

      <PhysicalKeyboard />
      <MouseInput />
      {keyboardPresence.render && (
        // Package floats carry their own z-90 tier — no wrapper stacking
        // context here (a positioned z-* wrapper would trap z-90 below bars).
        <VirtualKeyboard
          onReport={(report) => {
            try {
              void requireLink()
                .sendKeyboardData(report)
                .catch(() => {});
            } catch {
              // no link: the keyboard stays open, the tap is simply lost
            }
          }}
          position={keyboardPos}
          onPositionChange={(pos) => {
            setKeyboardPos(pos);
            persistSoon("vk", () => storage.setKeyboardPos(pos));
          }}
          isMac={targetMac}
          labels={{ title: t("vk.title"), close: t("common.close") }}
          closing={keyboardPresence.closing}
          onClose={() => setVirtualKeyboardOpen(false)}
        />
      )}
      {touchpadPresence.render && (
        <FloatingTouchpad
          onMouse={handleTouchpadEvent}
          position={touchpadPos}
          onPositionChange={(pos) => {
            setTouchpadPos(pos);
            persistSoon("tp", () => storage.setTouchpadPos(pos));
          }}
          wheelDirection={wheelDirection}
          // wheelIntervalAtom's 0 sentinel is slider speed 100 (300 - speed * 3);
          // map it to the touchpad's 50 ms default throttle rather than 0 ms
          // (unthrottled) so fresh-install wheel pacing stays unchanged.
          wheelInterval={wheelInterval > 0 ? wheelInterval : 50}
          labels={{ title: t("tp.title"), close: t("common.close") }}
          closing={touchpadPresence.closing}
          onClose={() => setVirtualTouchpadOpen(false)}
        />
      )}

      {/* Family keyboard layer: T cycles the theme (the nav ThemeToggle's
          storage contract), ? opens the built-in shortcut help sheet. */}
      <ShortcutLayer
        entries={[
          {
            key: "t",
            label: t("shortcuts.theme"),
            onFire: () => {
              const controller = createThemeController(localStorageThemeStorage());
              controller.setThemeStyle(nextThemeStyle(controller.readThemeStyle()));
            },
          },
        ]}
      />
      <Toaster />
    </>
  );
}
