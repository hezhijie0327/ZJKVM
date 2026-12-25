import { cn, MENU_ROW } from "@hezhijie0327/zjdesign/styles";
import { useAtomValue, useSetAtom } from "jotai";
import { Camera, MonitorPlay, PictureInPicture2 } from "lucide-react";
import { supportsPictureInPicture } from "@/lib/browser";
import { useI18n } from "@/lib/i18n";
import { activePanelAtom, demoModeAtom } from "@/state/atoms";
import { startDemo, stopDemoMode } from "@/state/connection";

interface ToolsPanelProps {
  onSnapshot: () => void;
  onTogglePip: () => void;
}

/** Mobile bottom-dock "Tools" sheet content: one-time screen/capture actions
 *  and the demo switch, on the package's MENU_ROW menu-item geometry. */
export function ToolsPanel({ onSnapshot, onTogglePip }: ToolsPanelProps) {
  const { t } = useI18n();
  const demo = useAtomValue(demoModeAtom);
  const setActivePanel = useSetAtom(activePanelAtom);

  return (
    <div className="space-y-1 p-2">
      <button
        type="button"
        className={cn(MENU_ROW, "min-h-10 py-2.5")}
        onClick={() => {
          onSnapshot();
          setActivePanel(null);
        }}
      >
        <Camera aria-hidden="true" className="size-4 text-ink-3" />
        {t("tb.screenshot")}
      </button>
      {supportsPictureInPicture() && (
        <button
          type="button"
          className={cn(MENU_ROW, "min-h-10 py-2.5")}
          onClick={() => {
            onTogglePip();
            setActivePanel(null);
          }}
        >
          <PictureInPicture2 aria-hidden="true" className="size-4 text-ink-3" />
          {t("tb.pip")}
        </button>
      )}
      <button
        type="button"
        className={cn(MENU_ROW, "min-h-10 py-2.5")}
        onClick={() => {
          if (demo) stopDemoMode();
          else startDemo();
          setActivePanel(null);
        }}
      >
        <MonitorPlay aria-hidden="true" className="size-4 text-ink-3" />
        {demo ? t("about.demoStop") : t("about.demoButton")}
      </button>
    </div>
  );
}
