import { Badge, Button, Modal } from "@hezhijie0327/zjdesign";
import { cn, EYEBROW, META, MONO_CHIP } from "@hezhijie0327/zjdesign/styles";
import { useAtomValue } from "jotai";
import { MonitorPlay } from "lucide-react";
import { supportsSerial } from "@/lib/browser";
import { useI18n } from "@/lib/i18n";
import { demoModeAtom, firmwareAtom, serialStateAtom } from "@/state/atoms";
import { startDemo, stopDemoMode } from "@/state/connection";

/** About dialog: product introduction, live capability report, demo entry. */
export function AboutModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const firmware = useAtomValue(firmwareAtom);
  const serialState = useAtomValue(serialStateAtom);
  const demo = useAtomValue(demoModeAtom);

  const toggleDemo = () => {
    if (demo) {
      stopDemoMode();
    } else {
      // startDemo already announces itself (demo.banner toast) — no second
      // toast on top of it.
      startDemo();
      // Demo is the show — hand the stage over immediately.
      onClose();
    }
  };

  return (
    <Modal open={open} onClose={onClose} label={t("about.title")} closeLabel={t("common.close")} showClose>
      <div className="relative border-b border-line/70 px-6 pt-5 pe-14 pb-4">
        <p className={EYEBROW}>ZJKVM 1.0</p>
        <h2 className="mt-1.5 font-serif text-2xl font-semibold tracking-editorial text-ink">{t("about.title")}</h2>
      </div>

      <div className="space-y-4 px-6 py-5 text-sm leading-relaxed text-ink-2">
        <p>{t("about.blurb")}</p>

        <ul className="space-y-1.5">
          {[t("about.feature1"), t("about.feature2"), t("about.feature3"), t("about.feature4")].map((f) => (
            <li key={f} className="flex items-start gap-2">
              <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-accent-strong" />
              <span>{f}</span>
            </li>
          ))}
        </ul>

        {/* Live capability report: status reads on Badge soft tones, protocol
            constants stay on MONO_CHIP. */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Badge tone={supportsSerial() ? "ok" : "warning"} variant="soft">
            Web Serial
          </Badge>
          <Badge tone={serialState === "connected" ? "ok" : "neutral"} variant="soft">
            HID
          </Badge>
          {firmware && <Badge variant="soft">{t("status.fw", { v: firmware })}</Badge>}
          <span className={MONO_CHIP}>CH9329 57600 8N1</span>
        </div>

        {/* Demo entry */}
        <div className="border-t border-line/70 pt-4">
          <Button variant={demo ? "outline" : "primary"} onClick={toggleDemo} className="w-full justify-center">
            <MonitorPlay aria-hidden="true" className="size-4" />
            {demo ? t("about.demoStop") : t("about.demoButton")}
          </Button>
          <p className={cn(META, "mt-2")}>{t("about.demoNote")}</p>
        </div>
      </div>
    </Modal>
  );
}
