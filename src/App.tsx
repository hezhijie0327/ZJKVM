import { Toaster } from "@hezhijie0327/zjdesign";
import { watchSystemTheme } from "@hezhijie0327/zjdesign/hooks";
import { AppShell } from "@hezhijie0327/zjdesign/layout";
import { useAtomValue, useSetAtom } from "jotai";
import { useEffect } from "react";
import { MouseInput, PhysicalKeyboard } from "@/components/input";
import { VirtualKeyboard } from "@/components/keyboard";
import { AboutModal, CapabilityBanner, Navigation } from "@/components/shell";
import { Stage } from "@/components/stage";
import { siteConfig } from "@/config/site";
import { useI18n } from "@/lib/i18n";
import { mouseJiggler } from "@/lib/mouseJiggler";
import * as storage from "@/lib/storage";
import {
  aboutOpenAtom,
  customResolutionsAtom,
  jigglerAtom,
  mouseModeAtom,
  mouseStyleAtom,
  resolutionAtom,
  rotationAtom,
  scaleModeAtom,
  toolbarCollapsedAtom,
  toolbarPosAtom,
  videoDeviceIdAtom,
  virtualKeyboardOpenAtom,
  wheelDirectionAtom,
  wheelIntervalAtom,
} from "@/state/atoms";
import { checkCamera, checkMic, watchVideoHotplug } from "@/state/connection";

export function App() {
  const { t } = useI18n();
  const aboutOpen = useAtomValue(aboutOpenAtom);
  const setAboutOpen = useSetAtom(aboutOpenAtom);

  const virtualKeyboardOpen = useAtomValue(virtualKeyboardOpenAtom);
  const setVirtualKeyboardOpen = useSetAtom(virtualKeyboardOpenAtom);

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

  /* Jiggler mode follows the atom (also on boot) and persists with the
     other preferences — the panel's atom setter shadows storage.setJiggler,
     so the write must happen here. */
  const jiggler = useAtomValue(jigglerAtom);
  useEffect(() => {
    mouseJiggler.setMode(jiggler);
    storage.setJiggler(jiggler);
  }, [jiggler]);

  /* Preference persistence — one write per changed slice */
  const videoDeviceId = useAtomValue(videoDeviceIdAtom);
  const resolution = useAtomValue(resolutionAtom);
  const customResolutions = useAtomValue(customResolutionsAtom);
  const scaleMode = useAtomValue(scaleModeAtom);
  const rotation = useAtomValue(rotationAtom);
  const mouseStyle = useAtomValue(mouseStyleAtom);
  const mouseMode = useAtomValue(mouseModeAtom);
  const wheelDirection = useAtomValue(wheelDirectionAtom);
  const wheelInterval = useAtomValue(wheelIntervalAtom);
  const toolbarCollapsed = useAtomValue(toolbarCollapsedAtom);
  const toolbarPos = useAtomValue(toolbarPosAtom);

  useEffect(() => storage.setVideoDeviceId(videoDeviceId), [videoDeviceId]);
  useEffect(() => storage.setVideoResolution(resolution), [resolution]);
  useEffect(() => storage.setCustomResolutions(customResolutions), [customResolutions]);
  useEffect(() => storage.setScaleMode(scaleMode), [scaleMode]);
  useEffect(() => storage.setVideoRotation(rotation), [rotation]);
  useEffect(() => storage.setMouseStyle(mouseStyle), [mouseStyle]);
  useEffect(() => storage.setMouseMode(mouseMode), [mouseMode]);
  useEffect(() => storage.setWheelDirection(wheelDirection), [wheelDirection]);
  useEffect(() => storage.setWheelInterval(wheelInterval), [wheelInterval]);
  useEffect(() => storage.setToolbarCollapsed(toolbarCollapsed), [toolbarCollapsed]);
  useEffect(() => storage.setToolbarPos(toolbarPos), [toolbarPos]);

  /* Video never connects on its own — every getUserMedia is behind a click.
     The saved device id is a prefill for the device panel, not an autoplay
     permission; the cold-start effect opens that panel instead. */

  return (
    <>
      <AppShell
        className="kvm-stage relative min-h-0 overflow-hidden"
        footer={
          <p className="text-center text-xs text-ink-3">
            © {new Date().getFullYear()} {siteConfig.copyright}
          </p>
        }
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
      {virtualKeyboardOpen && <VirtualKeyboard onClose={() => setVirtualKeyboardOpen(false)} />}

      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
      <Toaster />
    </>
  );
}
