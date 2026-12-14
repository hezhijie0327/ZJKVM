import { ShortcutLayer, Toaster } from "@hezhijie0327/zjdesign";
import {
  createThemeController,
  type DragPos,
  localStorageThemeStorage,
  nextThemeStyle,
  watchSystemTheme,
} from "@hezhijie0327/zjdesign/hooks";
import { VirtualKeyboard } from "@hezhijie0327/zjdesign/keyboard";
import { AppShell } from "@hezhijie0327/zjdesign/layout";
import { FloatingTouchpad, type TouchpadEvent } from "@hezhijie0327/zjdesign/touchpad";
import { useAtomValue, useSetAtom } from "jotai";
import { useEffect, useState } from "react";
import { MouseInput, PhysicalKeyboard } from "@/components/input";
import { AboutModal, CapabilityBanner, Navigation } from "@/components/shell";
import { Stage } from "@/components/stage";
import { requireLink } from "@/lib/device/device";
import { MOUSE_MARKER, MouseReportRelative } from "@/lib/device/mouse";
import { useI18n } from "@/lib/i18n";
import * as storage from "@/lib/storage";
import { aboutOpenAtom, targetMacAtom, virtualKeyboardOpenAtom, virtualTouchpadOpenAtom } from "@/state/atoms";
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
  const aboutOpen = useAtomValue(aboutOpenAtom);
  const setAboutOpen = useSetAtom(aboutOpenAtom);

  const virtualKeyboardOpen = useAtomValue(virtualKeyboardOpenAtom);
  const setVirtualKeyboardOpen = useSetAtom(virtualKeyboardOpenAtom);
  const virtualTouchpadOpen = useAtomValue(virtualTouchpadOpenAtom);
  const setVirtualTouchpadOpen = useSetAtom(virtualTouchpadOpenAtom);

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

  /* Video never connects on its own — every getUserMedia is behind a click.
     The saved device id is a prefill for the device panel, not an autoplay
     permission; the cold-start effect opens that panel instead. */

  return (
    <>
      <AppShell
        className="kvm-stage relative min-h-0 overflow-hidden"
        header={
          <>
            <Navigation />
            <CapabilityBanner />
          </>
        }
        mainId="stage"
        skipLabel={t("nav.skipVideo")}
      >
        <Stage />
      </AppShell>

      <PhysicalKeyboard />
      <MouseInput />
      {virtualKeyboardOpen && (
        // relative z-30: the fade wrapper is a stacking context (opacity
        // animation), which demotes the fixed float inside — state the layer
        // here so the stage's z-20 overlays can't pierce the sheet
        <div className="animate-fade-in relative z-30">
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
            onClose={() => setVirtualKeyboardOpen(false)}
          />
        </div>
      )}
      {virtualTouchpadOpen && (
        <div className="animate-fade-in relative z-30">
          <FloatingTouchpad
            onMouse={handleTouchpadEvent}
            position={touchpadPos}
            onPositionChange={(pos) => {
              setTouchpadPos(pos);
              persistSoon("tp", () => storage.setTouchpadPos(pos));
            }}
            labels={{ title: t("tp.title"), close: t("common.close") }}
            onClose={() => setVirtualTouchpadOpen(false)}
          />
        </div>
      )}

      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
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
