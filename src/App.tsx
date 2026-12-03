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
import { aboutOpenAtom, virtualKeyboardOpenAtom } from "@/state/atoms";
import { checkCamera, checkMic, watchVideoHotplug } from "@/state/connection";
import { usePersistedSettings } from "@/state/persist";

export function App() {
  const { t } = useI18n();
  const aboutOpen = useAtomValue(aboutOpenAtom);
  const setAboutOpen = useSetAtom(aboutOpenAtom);

  const virtualKeyboardOpen = useAtomValue(virtualKeyboardOpenAtom);
  const setVirtualKeyboardOpen = useSetAtom(virtualKeyboardOpenAtom);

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
        footer={
          <p className="text-center text-xs text-ink-3">
            © {new Date().getFullYear()} {siteConfig.copyright}
          </p>
        }
        footerCompact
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
